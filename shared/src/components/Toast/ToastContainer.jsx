import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { removeToast } from '../../store/toastSlice.js';
import styles from './ToastContainer.module.css';

const ICON_MAP = {
  success: '✅',
  error: '❌',
  info: 'ℹ️',
  warning: '⚠️',
};

const ToastItem = ({ id, message, type, duration }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(removeToast(id));
    }, duration);

    return () => clearTimeout(timer);
  }, [id, duration, dispatch]);

  return (
    <div className={`${styles.toast} ${styles[type]}`}>
      <span className={styles.icon} role="img" aria-label={type}>
        {ICON_MAP[type] || '🔔'}
      </span>
      <span className={styles.message}>{message}</span>
      <button
        type="button"
        className={styles.closeBtn}
        onClick={() => dispatch(removeToast(id))}
        aria-label="Close"
      >
        ×
      </button>
    </div>
  );
};

export const ToastContainer = () => {
  const toasts = useSelector((state) => state.toast?.toasts || []);

  return (
    <div className={styles.container}>
      {toasts.map((toast) => (
        <ToastItem key={toast.id} {...toast} />
      ))}
    </div>
  );
};

export default ToastContainer;
