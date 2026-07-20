import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import CategoryFilter from '../CategoryFilter/CategoryFilter.jsx';
import PriceRangeFilter from '../PriceRangeFilter/PriceRangeFilter.jsx';
import RatingFilter from '../RatingFilter/RatingFilter.jsx';
import AvailabilityFilter from '../AvailabilityFilter/AvailabilityFilter.jsx';
import { selectActiveFilterCount } from '../../../store/index.js';
import styles from './FilterPanel.module.css';

/**
 * FilterPanel
 *
 * Collapsible sidebar panel that composes all filter sub-components.
 *
 * Props:
 *   defaultOpen — controls initial open/closed state (default: true)
 *   className   — extra CSS class for layout integration
 */
const FilterPanel = ({ defaultOpen = true, className = '' }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const activeCount = useSelector(selectActiveFilterCount);

  return (
    <aside className={`${styles.panel} ${className}`}>
      {/* Header */}
      <button
        type="button"
        className={styles.header}
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        aria-controls="filter-panel-body"
      >
        <span className={styles.title}>
          Filters
          {activeCount > 0 && (
            <span className={styles.badge}>{activeCount}</span>
          )}
        </span>
        <span
          className={`${styles.chevron} ${isOpen ? styles.chevronUp : ''}`}
          aria-hidden="true"
        >
          ›
        </span>
      </button>

      {/* Collapsible body */}
      {isOpen && (
        <div id="filter-panel-body" className={styles.body}>
          <Section>
            <CategoryFilter />
          </Section>

          <Section>
            <PriceRangeFilter />
          </Section>

          <Section>
            <RatingFilter />
          </Section>

          <Section noBorder>
            <AvailabilityFilter />
          </Section>
        </div>
      )}
    </aside>
  );
};

// ── Layout helper ─────────────────────────────────────────────────────────────

const Section = ({ children, noBorder = false }) => (
  <div className={`${styles.section} ${noBorder ? styles.sectionLast : ''}`}>
    {children}
  </div>
);

export default FilterPanel;
