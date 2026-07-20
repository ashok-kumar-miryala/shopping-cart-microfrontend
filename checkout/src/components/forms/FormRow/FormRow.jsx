import React from 'react';
import styles from './FormRow.module.css';

/**
 * FormRow
 *
 * Lays out 2–3 FormFields side by side on desktop, stacked on mobile.
 *
 * Props:
 *   cols — number of equal columns (default: 2)
 */
const FormRow = ({ children, cols = 2 }) => (
  <div
    className={styles.row}
    style={{ '--cols': cols }}
  >
    {children}
  </div>
);

export default FormRow;
