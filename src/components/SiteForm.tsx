import type { ChangeEventHandler, HTMLInputTypeAttribute } from 'react';

type FieldProps = {
  id: string;
  name?: string;
  label: string;
  value: string;
  onChange: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  type?: HTMLInputTypeAttribute;
  required?: boolean;
  multiline?: boolean;
  fullWidth?: boolean;
  error?: string;
  placeholder?: string;
  min?: number;
  maxLength?: number;
  step?: number;
  autoComplete?: string;
};

export function SiteField({
  id, name = id, label, value, onChange, type = 'text', required, multiline,
  fullWidth, error, placeholder, min, maxLength, step, autoComplete,
}: FieldProps) {
  const props = {
    id, name, value, onChange, required, placeholder, maxLength, autoComplete,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${id}-error` : undefined,
  };

  return (
    <div className={fullWidth ? 'llx-field llx-field-wide' : 'llx-field'}>
      <label htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}</label>
      {multiline ? <textarea {...props} rows={4} /> : <input {...props} type={type} min={min} step={step} />}
      {error && <p className="llx-field-error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}

export function SiteFormStatus({ status, message }: { status: 'idle' | 'success' | 'error'; message: string }) {
  if (status === 'idle' || !message) return null;

  return (
    <p className={`llx-form-status llx-form-status-${status}`} role={status === 'error' ? 'alert' : 'status'}>
      {message}
    </p>
  );
}
