import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { EmailField, PasswordField, Feedback, SubmitButton } from '../components/AccountFields';
import useSubmission from '../hooks/useSubmission';
import api from '../services/api';
import { saveSession } from '../services/session';

export default function Login() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { pending, feedback, clear, submit } = useSubmission();
  const pendingUrl = state?.pendingUrl;

  const login = submit(async ({ email, password }) => {
    const { data } = await api.post('/auth/login', { email: email.trim(), password });
    saveSession(data, { signingIn: true });
    navigate(pendingUrl ? '/createurl' : '/dashboard', { replace: true, state: { pendingUrl } });
  });

  return (
    <AuthLayout title="Welcome back" subtitle={<>New to Linkly? <Link to="/register" state={{ pendingUrl }}>Create an account</Link></>}>
      <form onSubmit={login} onInput={clear}>
        <Feedback value={feedback || (state?.notice && { success: state.notice })} />
        <fieldset disabled={pending}>
          <EmailField />
          <PasswordField name="password" label="Password" current
            action={<Link to="/forgot-password">Forgot password?</Link>} />
          <SubmitButton pending={pending}>Log in</SubmitButton>
        </fieldset>
      </form>
    </AuthLayout>
  );
}
