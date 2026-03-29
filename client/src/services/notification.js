import { toast } from 'react-toastify';

// Toast configuration
export const toastConfig = {
  position: 'top-right',
  autoClose: 3000,
  hideProgressBar: true,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  theme: 'colored',
};

// Success notification
export const showSuccess = (message) => {
  return toast.success(message, toastConfig);
};

// Error notification
export const showError = (message) => {
  return toast.error(message, toastConfig);
};

// Warning notification
export const showWarning = (message) => {
  return toast.warning(message, toastConfig);
};

// Info notification
export const showInfo = (message) => {
  return toast.info(message, toastConfig);
};

// Loading notification
export const showLoading = (message) => {
  return toast.loading(message, toastConfig);
};

// Close all notifications
export const closeAllToast = () => {
  toast.dismiss();
};

// Form error helper
export const showFormErrors = (errors) => {
  if (Array.isArray(errors) && errors.length > 0) {
    errors.forEach((error) => {
      showError(error.message || 'Validation error');
    });
  } else {
    showError(errors || 'An error occurred');
  }
};

export default {
  showSuccess,
  showError,
  showWarning,
  showInfo,
  showLoading,
  closeAllToast,
  showFormErrors,
  toastConfig,
};
