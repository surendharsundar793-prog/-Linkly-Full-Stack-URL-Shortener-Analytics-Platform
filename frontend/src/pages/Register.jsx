import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { NameField, EmailField, PasswordField, Feedback, SubmitButton } from '../components/AccountFields';
import useSubmission from '../hooks/useSubmission';
import api from '../services/api';

export default function Register() {
  const navigate = useNavigate();
  const pendingUrl = useLocation().state?.pendingUrl;
  const { pending, feedback, clear, submit } = useSubmission();

  const register = submit(async ({ name, email, age, password, confirmPassword }) => {
    if (!password.trim()) return { error: 'Enter a password with at least 6 characters.' };
    if (password !== confirmPassword) return { error: 'Passwords do not match.' };
    const result = await api.post('/auth/register', {
      name: name.trim(), email: email.trim(), age: Number(age), password,
    });
    if (result.status !== 201) return { error: 'We couldn’t confirm registration. Try logging in.' };
    navigate('/login', { replace: true, state: { pendingUrl, notice: 'Account created. Log in to get started.' } });
  });

  return (
    <AuthLayout title="Create your account" subtitle={<>Already have an account? <Link to="/login" state={{ pendingUrl }}>Log in</Link></>}>
      <form onSubmit={register} onInput={clear}>
        <fieldset disabled={pending}>
          <div className="account-name-row">
            <NameField />
            <label className="account-field">Age
              <input name="age" type="number" min="1" max="120" inputMode="numeric" required />
            </label>
          </div>
          <EmailField />
          <PasswordField name="password" label="Password" />
          <PasswordField name="confirmPassword" label="Confirm password" />
          <Feedback value={feedback} />
          <SubmitButton pending={pending}>Create account</SubmitButton>
        </fieldset>
      </form>
    </AuthLayout>
  );
}
