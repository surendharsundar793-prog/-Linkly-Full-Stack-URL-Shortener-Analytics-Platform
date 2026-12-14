import { useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, LoaderCircle } from 'lucide-react';

export function PasswordField({ name, label, current = false, action }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="account-field">
      <div><label htmlFor={name}>{label}</label>{action}</div>
      <div className="password-input">
        <input id={name} name={name} type={visible ? 'text' : 'password'} required
          autoComplete={current ? 'current-password' : 'new-password'}
          minLength={current ? undefined : 6}
          placeholder={current ? 'Enter your password' : name === 'confirmPassword' ? 'Repeat your password' : 'At least 6 characters'} />
        <button type="button" aria-label={(visible ? 'Hide ' : 'Show ') + label.toLowerCase()}
          onClick={() => setVisible(!visible)}>
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

export function EmailField({ defaultValue }) {
  return (
    <label className="account-field">Email address
      <input type="email" name="email" autoComplete="email" required placeholder="you@example.com"
        defaultValue={defaultValue} maxLength={255} />
    </label>
  );
}

export function NameField({ defaultValue }) {
  return (
    <label className="account-field">Full name
      <input name="name" autoComplete="name" placeholder="Your name" required pattern=".*\S.*"
        defaultValue={defaultValue} maxLength={255} />
    </label>
  );
}

export function Feedback({ value }) {
  if (!value) return null;
  const Icon = value.error ? AlertCircle : CheckCircle2;
  return (
    <p className="account-feedback" role={value.error ? 'alert' : 'status'}>
      <Icon aria-hidden="true" size={18} />{value.error || value.success}
    </p>
  );
}

export function SubmitButton({ pending, children, danger = false, disabled }) {
  return (
    <button type="submit" className={danger ? 'account-submit account-danger' : 'account-submit'}
      disabled={pending || disabled}>
      {pending && <LoaderCircle size={18} aria-hidden="true" />}
      {pending ? 'Please wait…' : children}
    </button>
  );
}
