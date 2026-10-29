import { useEffect } from "react";
import useSound from "use-sound";

import styles from "./Toasts.module.css";

export const ToastContainer = ({
  toasts,
  removeToast,
}: {
  toasts: { id: string; message: string; type: string; duration?: number }[];
  removeToast: (id: string) => void;
}) => {
  return (
    <div className={styles["toast-container"]} aria-live="polite">
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </div>
  );
};

const ToastItem = ({
  toast,
  onClose,
}: {
  toast: { message: string; type: string; duration?: number };
  onClose: () => void;
}) => {
  const { message, type, duration } = toast;
  const [success] = useSound("/sounds/success.mp3", {
    volume: 0.25,
  });
  const [error] = useSound("/sounds/error.mp3", {
    volume: 0.25,
  });

  useEffect(() => {
    if (type === "success") success();
    if (type === "error") error();
  }, [type, success, error]);

  useEffect(() => {
    if (!duration) return;

    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const icons = {
    success: "✓",
    error: "✕",
    warning: "⚠",
    info: "ℹ",
  };

  return (
    <div className={`${styles.toast} ${styles[`toast-${type}`]}`}>
      <span className={styles["toast-icon"]}>
        {icons[type as keyof typeof icons] || icons.info}
      </span>
      <span className={styles["toast-message"]}>{message}</span>
      <button
        className={styles["toast-close-btn"]}
        onClick={onClose}
        aria-label="Close notification"
      >
        &times;
      </button>
    </div>
  );
};
