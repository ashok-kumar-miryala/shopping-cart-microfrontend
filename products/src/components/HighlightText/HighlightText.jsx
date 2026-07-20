import React from 'react';
import styles from './HighlightText.module.css';

/**
 * Splits `text` by `query` and wraps each matching segment in a <mark>.
 * Matching is case-insensitive.  When query is empty the text is returned as-is.
 */
const HighlightText = ({ text = '', query = '' }) => {
  if (!query.trim()) return <span>{text}</span>;

  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escapedQuery})`, 'gi');
  const parts = String(text).split(regex);

  return (
    <span>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className={styles.highlight}>
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
};

export default HighlightText;
