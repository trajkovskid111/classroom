import React from 'react';
import * as ToastPrimitive from '@radix-ui/react-toast';
import Toast from './Toast';

const ToastContainer = ({ toasts, removeToast }) => {
  return (
    <ToastPrimitive.Provider swipeDirection="right">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          open={true}
          onOpenChange={(open) => !open && removeToast(toast.id)}
        />
      ))}
      <ToastPrimitive.Viewport className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-full max-w-md p-4" />
    </ToastPrimitive.Provider>
  );
};

export default ToastContainer;
