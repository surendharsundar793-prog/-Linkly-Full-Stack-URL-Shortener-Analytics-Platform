import AuthLayout from '../components/AuthLayout';
import { EmailField, Feedback, SubmitButton } from '../components/AccountFields';
import useSubmission from '../hooks/useSubmission';
import api from '../services/api';

export default function ForgotPassword() {
  const { pending, feedback, clear, submit } = useSubmission();
  const sendLink = submit(async ({ email }) => {
    await api.post('/auth/forgot-password', { email: email.trim() });
    return { success: 'If your email is registered, check your inbox and spam folder. The link expires in 5 minutes.' };
  });

  return (
    <AuthLayout title="Forgot your password?" subtitle="Enter your account email to request a reset link." back>
      <form onSubmit={sendLink} onInput={clear}>
        <fieldset disabled={pending}>
          <EmailField />
          <Feedback value={feedback} />
          <SubmitButton pending={pending}>{feedback?.success ? 'Send again' : 'Send reset link'}</SubmitButton>
        </fieldset>
      </form>
    </AuthLayout>
  );
}
