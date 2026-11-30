import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
} from "react";
import { ToastContainer } from "../components/ui/toasts/ToastContainer";

interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "warning" | "info";
  duration: number;
}

const ToastContext = createContext<
  | (((message: string, duration?: number) => void) & {
      success: (message: string, duration?: number) => void;
      error: (message: string, duration?: number) => void;
      warning: (message: string, duration?: number) => void;
      info: (message: string, duration?: number) => void;
      addToast: (
        message: string,
        type?: Toast["type"],
        duration?: number,
      ) => void;
      removeToast: (id: string) => void;
    })
  | null
>(null);

export const ToastProvider = ({
  children,
  autoDismissTime = 1000,
}: {
  children: React.ReactNode;
  autoDismissTime?: number;
}) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback(
    (
      message: string,
      type: Toast["type"] = "info",
      duration = autoDismissTime,
    ) => {
      const id = Date.now() + Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, message, type, duration }]);
    },
    [autoDismissTime],
  );

  const toast = useMemo(
    () =>
      Object.assign(
        (message: string, duration?: number) =>
          addToast(message, "info", duration),
        {
          success: (message: string, duration?: number) =>
            addToast(message, "success", duration),
          error: (message: string, duration?: number) =>
            addToast(message, "error", duration),
          warning: (message: string, duration?: number) =>
            addToast(message, "warning", duration),
          info: (message: string, duration?: number) =>
            addToast(message, "info", duration),
          addToast,
          removeToast,
        },
      ),
    [addToast, removeToast],
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};
