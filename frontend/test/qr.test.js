import assert from 'node:assert/strict';
import test from 'node:test';
import { downloadQr } from '../src/services/qr.js';

const url = 'https://go.example.org/Dev-Ops_26';
const preview = { markup: '<svg xmlns="http://www.w3.org/2000/svg"><path fill="#101b33" /></svg>' };

function browser(t) {
  const files = [];
  const canvas = { getContext: () => null };
  globalThis.XMLSerializer = class {
    serializeToString(element) { return element.markup; }
  };
  globalThis.Image = class {
    naturalWidth = 1024;
    naturalHeight = 1024;
    async decode() {}
  };
  globalThis.document = {
    createElement(tag) {
      if (tag === 'canvas') return canvas;
      assert.equal(tag, 'a');
      return { click() { files.push({ name: this.download, data: this.href }); } };
    },
  };
  t.after(() => {
    delete globalThis.XMLSerializer;
    delete globalThis.Image;
    delete globalThis.document;
  });
  return { files, canvas };
}

test('SVG downloads preserve the exact preview and case-sensitive alias', async t => {
  const { files } = browser(t);
  await downloadQr(preview, url, 'svg');
  assert.equal(files.length, 1);
  assert.equal(files[0].name, 'linkly-Dev-Ops_26.svg');
  assert.equal(await (await fetch(files[0].data)).text(), preview.markup);
});

test('PNG uses the full preview resolution and the automatic short code', async t => {
  const { files, canvas } = browser(t);
  let source;
  canvas.getContext = () => ({ drawImage(image) { source = image.src; } });
  canvas.toDataURL = type => 'data:' + type + ';base64,AA==';
  await downloadQr(preview, 'https://go.example.org/a1B2c3', 'png');
  assert.equal(await (await fetch(source)).text(), preview.markup);
  assert.deepEqual([canvas.width, canvas.height], [1024, 1024]);
  assert.deepEqual(files, [{ name: 'linkly-a1B2c3.png', data: 'data:image/png;base64,AA==' }]);
});

test('a failed PNG export leaves SVG available without saving a broken file', async t => {
  const { files } = browser(t);
  await assert.rejects(downloadQr(preview, url, 'png'), /Canvas unavailable/);
  assert.equal(files.length, 0);
  await downloadQr(preview, url, 'svg');
  assert.equal(files.length, 1);
});
