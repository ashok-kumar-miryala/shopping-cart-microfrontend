import React, { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import HighlightText from '../HighlightText/HighlightText.jsx';
import styles from './ProductCard.module.css';

/**
 * ProductCard
 *
 * Props:
 *   product  — product object from the store
 *   query    — current search query used for text highlighting (optional)
 *   onAddToCart — callback(product) — passed in from parent so this component
 *                 stays presentation-layer; the parent owns cart dispatch
 */
const ProductCard = ({ product, query = '', onAddToCart }) => {
  const handleAdd = useCallback(
    (e) => {
      e.preventDefault();
      onAddToCart?.(product);
    },
    [product, onAddToCart]
  );

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <article className={styles.card}>
      {/* Badge */}
      {discount > 0 && (
        <span className={styles.badge}>-{discount}%</span>
      )}
      {product.featured && !discount && (
        <span className={`${styles.badge} ${styles.badgeFeatured}`}>Featured</span>
      )}

      {/* Image */}
      <div className={styles.imageWrap}>
        <img
          src={product.image}
          alt={product.name}
          className={styles.image}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = 'https://via.placeholder.com/280x200?text=Product';
          }}
        />
      </div>

      {/* Body */}
      <div className={styles.body}>
        <span className={styles.category}>{product.category}</span>

        <h3 className={styles.name}>
          <HighlightText text={product.name} query={query} />
        </h3>

        {product.brand && (
          <p className={styles.brand}>{product.brand}</p>
        )}

        {/* Rating */}
        <div className={styles.ratingRow}>
          <span className={styles.stars} aria-label={`${product.rating} out of 5 stars`}>
            {renderStars(product.rating)}
          </span>
          <span className={styles.reviewCount}>({product.reviewCount ?? 0})</span>
        </div>

        {/* Price */}
        <div className={styles.priceRow}>
          <span className={styles.price}>${Number(product.price).toFixed(2)}</span>
          {product.originalPrice && (
            <span className={styles.originalPrice}>
              ${Number(product.originalPrice).toFixed(2)}
            </span>
          )}
        </div>

        {/* Stock */}
        <p className={product.inStock ? styles.inStock : styles.outOfStock}>
          {product.inStock ? `In stock (${product.stock})` : 'Out of stock'}
        </p>
      </div>

      {/* Footer */}
      <div className={styles.footer}>
        <button
          className={styles.addBtn}
          onClick={handleAdd}
          disabled={!product.inStock}
          aria-label={`Add ${product.name} to cart`}
        >
          {product.inStock ? 'Add to Cart' : 'Unavailable'}
        </button>
      </div>
    </article>
  );
};

// ── helpers ──────────────────────────────────────────────────────────────────

function renderStars(rating = 0) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return (
    <>
      {'★'.repeat(full)}
      {half ? '½' : ''}
      {'☆'.repeat(empty)}
    </>
  );
}

export default React.memo(ProductCard);
