import React, { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import FormSection from '../forms/FormSection/FormSection.jsx';
import FormField from '../forms/FormField/FormField.jsx';
import FormRow from '../forms/FormRow/FormRow.jsx';
import {
  setPaymentInfo,
  setValidationErrors,
  nextStep,
  prevStep,
  selectPaymentInfo,
  selectValidationErrors,
} from '../../store/index.js';
import { validatePayment } from '../../utils/validation.js';
import styles from './PaymentStep.module.css';

const PAYMENT_METHODS = [
  { value: 'credit_card',    label: '💳 Credit Card',    hint: 'Visa, Mastercard, Amex' },
  { value: 'debit_card',     label: '🏦 Debit Card',     hint: 'All major debit cards' },
  { value: 'paypal',         label: '🅿️ PayPal',         hint: 'Pay securely with PayPal' },
  { value: 'bank_transfer',  label: '🏛️ Bank Transfer',  hint: 'Direct bank payment' },
];

/**
 * PaymentStep
 *
 * Step 2 of checkout.  Collects payment details.
 * Card fields are only shown for credit/debit card payment methods.
 * Validates on "Continue to Review" click.
 */
const PaymentStep = () => {
  const dispatch = useDispatch();
  const paymentInfo = useSelector(selectPaymentInfo);
  const errors = useSelector(selectValidationErrors);

  const handleChange = useCallback(
    (e) => {
      let { name, value } = e.target;

      // Auto-format card number: groups of 4 separated by space
      if (name === 'cardNumber') {
        value = value
          .replace(/\D/g, '')
          .slice(0, 16)
          .replace(/(.{4})/g, '$1 ')
          .trim();
      }

      // Auto-format expiry: MM/YY
      if (name === 'expiryDate') {
        value = value
          .replace(/\D/g, '')
          .slice(0, 4)
          .replace(/^(\d{2})(\d)/, '$1/$2');
      }

      // CVV: digits only
      if (name === 'cvv') {
        value = value.replace(/\D/g, '').slice(0, 4);
      }

      dispatch(setPaymentInfo({ [name]: value }));
    },
    [dispatch]
  );

  const handleContinue = () => {
    const paymentErrors = validatePayment(paymentInfo);
    if (Object.keys(paymentErrors).length > 0) {
      dispatch(setValidationErrors(paymentErrors));
      setTimeout(() => {
        document.querySelector('[aria-invalid="true"]')?.focus();
      }, 50);
      return;
    }
    dispatch(setValidationErrors({}));
    dispatch(nextStep());
  };

  const isCard =
    paymentInfo.method === 'credit_card' || paymentInfo.method === 'debit_card';

  return (
    <div className={styles.step}>
      {/* Payment method selector */}
      <FormSection title="Payment Method">
        <div className={styles.methodGrid}>
          {PAYMENT_METHODS.map(({ value, label, hint }) => (
            <button
              key={value}
              type="button"
              className={`${styles.methodCard} ${paymentInfo.method === value ? styles.methodActive : ''}`}
              onClick={() => dispatch(setPaymentInfo({ method: value }))}
              aria-pressed={paymentInfo.method === value}
            >
              <span className={styles.methodLabel}>{label}</span>
              <span className={styles.methodHint}>{hint}</span>
            </button>
          ))}
        </div>
      </FormSection>

      {/* Card details */}
      {isCard && (
        <FormSection title="Card Details" subtitle="Your information is encrypted and secure 🔒">
          <FormField
            label="Card Number"
            name="cardNumber"
            value={paymentInfo.cardNumber}
            onChange={handleChange}
            error={errors.cardNumber}
            placeholder="1234 5678 9012 3456"
            maxLength={19}
            autoComplete="cc-number"
            required
          />
          <FormField
            label="Cardholder Name"
            name="cardholderName"
            value={paymentInfo.cardholderName}
            onChange={handleChange}
            error={errors.cardholderName}
            placeholder="Name as it appears on card"
            autoComplete="cc-name"
            required
          />
          <FormRow>
            <FormField
              label="Expiry Date"
              name="expiryDate"
              value={paymentInfo.expiryDate}
              onChange={handleChange}
              error={errors.expiryDate}
              placeholder="MM/YY"
              maxLength={5}
              autoComplete="cc-exp"
              required
            />
            <FormField
              label="CVV"
              name="cvv"
              value={paymentInfo.cvv}
              onChange={handleChange}
              error={errors.cvv}
              placeholder="123"
              maxLength={4}
              autoComplete="cc-csc"
              hint="3 digits on back (4 for Amex)"
              required
            />
          </FormRow>

          <div className={styles.securityBadges}>
            <span>🔒 SSL Secured</span>
            <span>✅ PCI DSS Compliant</span>
          </div>
        </FormSection>
      )}

      {/* PayPal placeholder */}
      {paymentInfo.method === 'paypal' && (
        <FormSection title="PayPal">
          <div className={styles.altMethodBox}>
            <span className={styles.altMethodIcon}>🅿️</span>
            <p>You'll be redirected to PayPal to complete your payment securely.</p>
          </div>
        </FormSection>
      )}

      {/* Bank transfer placeholder */}
      {paymentInfo.method === 'bank_transfer' && (
        <FormSection title="Bank Transfer">
          <div className={styles.altMethodBox}>
            <span className={styles.altMethodIcon}>🏛️</span>
            <p>Bank transfer details will be sent to your email after order confirmation.</p>
          </div>
        </FormSection>
      )}

      {/* Navigation */}
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.backBtn}
          onClick={() => dispatch(prevStep())}
        >
          ← Back
        </button>
        <button
          type="button"
          className={styles.continueBtn}
          onClick={handleContinue}
        >
          Continue to Review →
        </button>
      </div>
    </div>
  );
};

export default PaymentStep;
