import { toast as sonnerToast } from "sonner";

export type ToastVariant = "success" | "error" | "warning" | "info";

export type ToastInput = {
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
};

export function toast({
  title,
  description,
  variant = "info",
  duration = 4000,
}: ToastInput) {
  const options = { description, duration };

  switch (variant) {
    case "success":
      return sonnerToast.success(title, options);
    case "error":
      return sonnerToast.error(title, options);
    case "warning":
      return sonnerToast.warning(title, options);
    default:
      return sonnerToast.info(title, options);
  }
}

export const dismissToast = sonnerToast.dismiss;
