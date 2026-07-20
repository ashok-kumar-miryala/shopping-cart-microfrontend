import React, { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import FormSection from '../forms/FormSection/FormSection.jsx';
import AddressForm from '../forms/AddressForm/AddressForm.jsx';
import {
  setShippingInfo,
  setValidationErrors,
  nextStep,
  selectShippingInfo,
  selectValidationErrors,
} from '../../store/index.js';
import { validateShipping, validateBilling } from '../../utils/validation.js';
import styles from './ShippingStep.module.css';

/**
 * ShippingStep
 *
 * Step 1 of checkout.  Collects:
 *   - Shipping address (required)
 *   - Billing address (optional, defaults to same as shipping)
 *
 * Validates on "Continue" click and blocks progression if errors exist.
 */
const ShippingStep = () => {
  const dispatch = useDispatch();
  const shippingInfo = useSelector(selectShippingInfo);
  const errors = useSelector(selectValidationErrors);
  const [billingSame, setBillingSame] = useState(
    shippingInfo.billingSameAsShipping !== false
  );

  const handleChange = useCallback(
    (field, value) => {
      dispatch(setShippingInfo({ [field]: value }));
    },
    [dispatch]
  );

  const handleContinue = () => {
    const shippingErrors = validateShipping(shippingInfo);
    const billingErrors = billingSame ? {} : validateBilling(shippingInfo);
    const allErrors = { ...shippingErrors, ...billingErrors };

    if (Object.keys(allErrors).length > 0) {
      dispatch(setValidationErrors(allErrors));
      // Scroll to first error
      setTimeout(() => {
        document.querySelector('[aria-invalid="true"]')?.focus();
      }, 50);
      return;
    }

    dispatch(setShippingInfo({ billingSameAsShipping: billingSame }));
    dispatch(setValidationErrors({}));
    dispatch(nextStep());
  };

  return (
    <div className={styles.step}>
      {/* Shipping address */}
      <FormSection
        title="Shipping Address"
        subtitle="Where should we send your order?"
      >
        <AddressForm
          values={shippingInfo}
          errors={errors}
          onChange={handleChange}
          showContact
        />
      </FormSection>

      {/* Billing address */}
      <FormSection title="Billing Address">
        <label className={styles.sameToggle}>
          <input
            type="checkbox"
            checked={billingSame}
            onChange={(e) => setBillingSame(e.target.checked)}
            className={styles.checkbox}
          />
          <span className={styles.toggleText}>Same as shipping address</span>
        </label>

        {!billingSame && (
          <AddressForm
            prefix="billing"
            values={shippingInfo}
            errors={errors}
            onChange={handleChange}
            showContact={false}
          />
        )}
      </FormSection>

      {/* Navigation */}
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.continueBtn}
          onClick={handleContinue}
        >
          Continue to Payment →
        </button>
      </div>
    </div>
  );
};

export default ShippingStep;
