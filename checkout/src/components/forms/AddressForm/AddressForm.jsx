import React, { useCallback } from 'react';
import FormField from '../FormField/FormField.jsx';
import FormRow from '../FormRow/FormRow.jsx';
import styles from './AddressForm.module.css';

const COUNTRIES = [
  { code: 'US', name: 'United States' },
  { code: 'CA', name: 'Canada' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'AU', name: 'Australia' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'IN', name: 'India' },
  { code: 'JP', name: 'Japan' },
  { code: 'SG', name: 'Singapore' },
  { code: 'AE', name: 'UAE' },
];

/**
 * AddressForm
 *
 * Renders a complete postal address form.  Used for both shipping and billing.
 *
 * Props:
 *   prefix       — field name prefix ('', 'billing') — '' = shipping, 'billing' = billing
 *   values       — address field values (from Redux shippingInfo)
 *   errors       — validation errors object
 *   onChange     — (field, value) => void
 *   showContact  — whether to show firstName/lastName/email/phone (default: true)
 */
const AddressForm = ({ prefix = '', values = {}, errors = {}, onChange, showContact = true }) => {
  const f = (name) => (prefix ? `${prefix}${name.charAt(0).toUpperCase()}${name.slice(1)}` : name);

  const handle = useCallback(
    (e) => onChange(e.target.name, e.target.value),
    [onChange]
  );

  const field = (name, label, opts = {}) => (
    <FormField
      label={label}
      name={f(name)}
      value={values[f(name)] ?? ''}
      onChange={handle}
      error={errors[f(name)]}
      required={opts.required !== false}
      placeholder={opts.placeholder}
      autoComplete={opts.autoComplete}
      type={opts.type}
      maxLength={opts.maxLength}
    />
  );

  return (
    <div className={styles.form}>
      {showContact && (
        <>
          <FormRow>
            {field('firstName', 'First Name', { autoComplete: 'given-name' })}
            {field('lastName', 'Last Name', { autoComplete: 'family-name' })}
          </FormRow>
          <FormRow>
            {field('email', 'Email Address', { type: 'email', autoComplete: 'email' })}
            {field('phone', 'Phone Number', {
              type: 'tel',
              autoComplete: 'tel',
              required: false,
              placeholder: '+1 (555) 000-0000',
            })}
          </FormRow>
        </>
      )}

      {field('address', 'Street Address', {
        autoComplete: 'street-address',
        placeholder: '123 Main St, Apt 4B',
      })}

      <FormRow cols={3}>
        {field('city', 'City', { autoComplete: 'address-level2' })}
        {field('state', 'State / Province', { autoComplete: 'address-level1' })}
        {field('zipCode', 'ZIP / Postal Code', {
          autoComplete: 'postal-code',
          maxLength: 10,
        })}
      </FormRow>

      <FormField
        label="Country"
        name={f('country')}
        value={values[f('country')] ?? 'US'}
        onChange={handle}
        error={errors[f('country')]}
        required
      >
        <select>
          {COUNTRIES.map(({ code, name }) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>
      </FormField>
    </div>
  );
};

export default AddressForm;
