import React, { useState } from 'react';
import styles from './FormSection.module.css';

/**
 * FormSection
 *
 * Visually groups a set of form fields under a titled card.
 * Optional collapsible behaviour for billing "same as shipping" toggle.
 *
 * Props:
 *   title        — section heading
 *   subtitle     — optional lighter sub-heading
 *   collapsible  — show collapse toggle (default: false)
 *   defaultOpen  — initial open state when collapsible (default: true)
 */
const FormSection = ({ title, subtitle, children, collapsible = false, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className={styles.section}>
      <div
        className={`${styles.header} ${collapsible ? styles.headerClickable : ''}`}
        onClick={collapsible ? () => setOpen((v) => !v) : undefined}
        aria-expanded={collapsible ? open : undefined}
      >
        <div>
          <h3 className={styles.title}>{title}</h3>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {collapsible && (
          <span className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`} aria-hidden="true">
            ›
          </span>
        )}
      </div>

      {(!collapsible || open) && (
        <div className={styles.body}>{children}</div>
      )}
    </section>
  );
};

export default FormSection;
