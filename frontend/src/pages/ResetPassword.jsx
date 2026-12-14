import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { PasswordField, Feedback, SubmitButton } from '../components/AccountFields';
import useSubmission from '../hooks/useSubmission';
import api from '../services/api';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get('token')?.trim();
  const { pending, feedback, clear, submit } = useSubmission();
  const reset = submit(async ({ newPassword, confirmPassword }) => {
    if (!newPassword.trim()) return { error: 'Enter a password with at least 6 characters.' };
    if (newPassword !== confirmPassword) return { error: 'Passwords do not match.' };
    await api.post('/auth/reset-password', { token, newPassword });
    navigate('/login', { replace: true, state: { notice: 'Password reset. Log in with your new password.' } });
  });

  return (
    <AuthLayout title="Set a new password" subtitle="Choose a password for your Linkly account." back>
      {token ? (
        <form onSubmit={reset} onInput={clear}>
          <fieldset disabled={pending}>
            <PasswordField name="newPassword" label="New password" />
            <PasswordField name="confirmPassword" label="Confirm password" />
            <Feedback value={feedback} />
            <SubmitButton pending={pending}>Reset password</SubmitButton>
          </fieldset>
        </form>
      ) : <Feedback value={{ error: 'This reset link is incomplete.' }} />}
      {(!token || feedback?.error) && <Link className="auth-back" to="/forgot-password">Request another link</Link>}
    </AuthLayout>
  );
}
