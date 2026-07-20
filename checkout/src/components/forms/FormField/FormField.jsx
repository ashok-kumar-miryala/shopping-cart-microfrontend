import React, { memo } from 'react';
import styles from './FormField.module.css';

/**
 * FormField
 *
 * Reusable labelled input / select / textarea.
 *
 * Props:
 *   label       — visible label text
 *   name        — input name + htmlFor link
 *   type        — input type (default: "text")
 *   value       — controlled value
 *   onChange    — change handler (e) => void
 *   onBlur      — blur handler (optional, for on-blur validation)
 *   error       — validation error string (shows in red below input)
 *   required    — adds * to label
 *   placeholder
 *   disabled
 *   autoComplete
 *   maxLength
 *   children    — if provided, renders instead of <input> (for select etc.)
 */
const FormField = memo(function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  required: isRequired,
  placeholder,
  disabled,
  autoComplete,
  maxLength,
  hint,
  children,
}) {
  const inputId = `field-${name}`;
  const errorId = `error-${name}`;
  const hasError = Boolean(error);

  return (
    <div className={styles.wrapper}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
        {isRequired && <span className={styles.required} aria-hidden="true"> *</span>}
      </label>

      {children ? (
        React.cloneElement(children, {
          id: inputId,
          name,
          'aria-describedby': hasError ? errorId : undefined,
          'aria-invalid': hasError,
          className: `${styles.input} ${children.props.className ?? ''} ${hasError ? styles.inputError : ''}`,
        })
      ) : (
        <input
          id={inputId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          maxLength={maxLength}
          aria-describedby={hasError ? errorId : undefined}
          aria-invalid={hasError}
          aria-required={isRequired}
          className={`${styles.input} ${hasError ? styles.inputError : ''}`}
        />
      )}

      {hint && !hasError && <p className={styles.hint}>{hint}</p>}
      {hasError && (
        <p id={errorId} className={styles.errorMsg} role="alert">
          {error}
        </p>
      )}
    </div>
  );
});

export default FormField;
