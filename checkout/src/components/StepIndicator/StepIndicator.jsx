import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectCurrentStep,
  selectCompletedSteps,
  goToStep,
  CHECKOUT_STEPS,
  CHECKOUT_STEP_LABELS,
} from '../../store/index.js';
import styles from './StepIndicator.module.css';

const STEPS = [
  { key: CHECKOUT_STEPS.SHIPPING, icon: '📦' },
  { key: CHECKOUT_STEPS.PAYMENT,  icon: '💳' },
  { key: CHECKOUT_STEPS.REVIEW,   icon: '✅' },
];

/**
 * StepIndicator
 *
 * Horizontal progress bar showing Shipping → Payment → Review.
 * Completed steps are clickable (jump navigation).
 */
const StepIndicator = () => {
  const dispatch = useDispatch();
  const current = useSelector(selectCurrentStep);
  const completed = useSelector(selectCompletedSteps);

  return (
    <nav className={styles.nav} aria-label="Checkout progress">
      {STEPS.map((step, idx) => {
        const isCompleted = completed.includes(step.key);
        const isCurrent = step.key === current;
        const isClickable = isCompleted || step.key < current;

        return (
          <React.Fragment key={step.key}>
            <button
              type="button"
              className={`${styles.step} ${isCurrent ? styles.current : ''} ${isCompleted ? styles.completed : ''}`}
              onClick={isClickable ? () => dispatch(goToStep(step.key)) : undefined}
              disabled={!isClickable && !isCurrent}
              aria-current={isCurrent ? 'step' : undefined}
              aria-label={`Step ${step.key}: ${CHECKOUT_STEP_LABELS[step.key]}${isCompleted ? ' (completed)' : ''}`}
            >
              <span className={styles.circle}>
                {isCompleted ? <span className={styles.check}>✓</span> : (
                  <span className={styles.num}>{step.key}</span>
                )}
              </span>
              <span className={styles.label}>{CHECKOUT_STEP_LABELS[step.key]}</span>
            </button>

            {idx < STEPS.length - 1 && (
              <div
                className={`${styles.connector} ${isCompleted ? styles.connectorDone : ''}`}
                aria-hidden="true"
              />
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default StepIndicator;
