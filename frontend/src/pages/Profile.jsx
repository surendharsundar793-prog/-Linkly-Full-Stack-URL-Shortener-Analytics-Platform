import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LockKeyhole, Palette, Trash2, UserRound } from 'lucide-react';
import { NameField, EmailField, PasswordField, Feedback, SubmitButton } from '../components/AccountFields';
import Layout from '../components/Layout';
import { ThemeOptions } from '../components/ThemeControls';
import useSubmission from '../hooks/useSubmission';
import api from '../services/api';
import { clearSession, saveSession } from '../services/session';
import '../styles/account.css';
import '../styles/profile.css';

function DeleteAccount({ disabled }) {
  const dialog = useRef(null);
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState('');
  const { submit, pending, feedback, clear } = useSubmission();
  const remove = submit(async () => {
    if (confirm !== 'DELETE') return;
    await api.delete('/users/profile');
    clearSession();
    navigate('/register', { replace: true });
  });

  return (
    <section className="settings-card settings-remove">
      <div>
        <h2><Trash2 />Delete account</h2>
        <p>This permanently deletes your account, short links and click history.</p>
      </div>
      <button type="button" className="delete-open" disabled={disabled || pending} onClick={() => {
        clear();
        setConfirm('');
        dialog.current.showModal();
      }}>Delete account</button>
      <dialog ref={dialog} aria-labelledby="confirm-delete" onCancel={event => { if (pending) event.preventDefault(); }}>
        <form onSubmit={remove}>
          <h2 id="confirm-delete">Delete your account?</h2>
          <p>All your short links will stop working. This cannot be undone.</p>
          <label className="account-field">Type DELETE to confirm
            <input autoComplete="off" value={confirm} onChange={event => setConfirm(event.target.value)} disabled={pending} />
          </label>
          <Feedback value={feedback} />
          <div className="settings-buttons">
            <button type="button" disabled={pending} onClick={() => dialog.current.close()}>Cancel</button>
            <SubmitButton pending={pending} disabled={confirm !== 'DELETE'} danger>Delete permanently</SubmitButton>
          </div>
        </form>
      </dialog>
    </section>
  );
}

export default function Profile() {
  const details = useSubmission();
  const password = useSubmission();
  const busy = details.pending || password.pending;
  const name = localStorage.getItem('userName') || '';
  const email = localStorage.getItem('userEmail') || '';

  const updateDetails = details.submit(async (fields, form) => {
    const { data } = await api.put('/users/profile', { name: fields.name.trim(), email: fields.email.trim() });
    saveSession(data);
    form.elements.namedItem('name').value = data.name;
    form.elements.namedItem('email').value = data.email;
    return { success: 'Profile saved.' };
  });

  const updatePassword = password.submit(async ({ currentPassword, newPassword, confirmPassword }, form) => {
    if (!newPassword.trim()) return { error: 'Enter a password with at least 6 characters.' };
    if (newPassword !== confirmPassword) return { error: 'Passwords do not match.' };
    const { data } = await api.put('/users/profile', { password: newPassword, currentPassword });
    saveSession(data);
    form.reset();
    return { success: 'Password changed.' };
  });

  return (
    <Layout>
      <div className="settings-page">
        <h1>Account settings</h1>
        <section className="settings-card">
          <h2><UserRound />Profile details</h2>
          <form onSubmit={updateDetails} onInput={details.clear}>
            <fieldset disabled={busy}>
              <div className="settings-fields">
                <NameField defaultValue={name} />
                <EmailField defaultValue={email} />
              </div>
              <div className="settings-buttons">
                <Feedback value={details.feedback} />
                <SubmitButton pending={details.pending}>Save changes</SubmitButton>
              </div>
            </fieldset>
          </form>
        </section>
        <section className="settings-card settings-theme">
          <div><h2><Palette />Appearance</h2><p>System follows your device’s color theme.</p></div>
          <ThemeOptions />
        </section>
        <section className="settings-card">
          <h2><LockKeyhole />Change password</h2>
          <form onSubmit={updatePassword} onInput={password.clear}>
            <fieldset disabled={busy}>
              <div className="settings-fields">
                <PasswordField name="currentPassword" label="Current password" current />
                <PasswordField name="newPassword" label="New password" />
                <PasswordField name="confirmPassword" label="Confirm password" />
              </div>
              <div className="settings-buttons">
                <Feedback value={password.feedback} />
                <SubmitButton pending={password.pending}>Update password</SubmitButton>
              </div>
            </fieldset>
          </form>
        </section>
        <DeleteAccount disabled={busy} />
      </div>
    </Layout>
  );
}
