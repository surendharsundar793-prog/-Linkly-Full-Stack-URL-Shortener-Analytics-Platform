import {
  siDevdotto, siDocker, siFigma, siGithub, siGitlab, siGoogle, siGoogledocs, siGoogledrive,
  siMdnwebdocs, siMedium, siNotion, siNpm, siReact, siReddit, siSpring, siStackoverflow,
  siVercel, siWikipedia, siYoutube,
} from 'simple-icons';

// Never send a saved destination to a favicon service or visit it just to render a row.
const sites = new Map([
  ['github.com', siGithub], ['gitlab.com', siGitlab], ['youtube.com', siYoutube],
  ['youtu.be', siYoutube], ['figma.com', siFigma], ['google.com', siGoogle],
  ['docs.google.com', siGoogledocs], ['drive.google.com', siGoogledrive],
  ['stackoverflow.com', siStackoverflow], ['developer.mozilla.org', siMdnwebdocs],
  ['npmjs.com', siNpm], ['dev.to', siDevdotto], ['medium.com', siMedium],
  ['wikipedia.org', siWikipedia], ['en.wikipedia.org', siWikipedia], ['reddit.com', siReddit],
  ['spring.io', siSpring], ['react.dev', siReact], ['docker.com', siDocker],
  ['notion.so', siNotion], ['vercel.com', siVercel],
]);

export default function SiteIcon({ hostname }) {
  const domain = hostname.replace(/^www\./, '');
  const icon = sites.get(domain);

  return (
    <span className="site-icon" aria-hidden="true">
      {icon ? (
        <svg width="23" height="23" viewBox="0 0 24 24" fill={'#' + icon.hex}>
          <path d={icon.path} />
        </svg>
      ) : domain.charAt(0).toUpperCase()}
    </span>
  );
}
