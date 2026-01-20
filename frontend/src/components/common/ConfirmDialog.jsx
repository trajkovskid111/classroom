import React from 'react';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import Button from '../ui/Button';

const ConfirmDialog = ({
  open,
  onOpenChange,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmVariant = 'primary',
  onConfirm,
  loading = false,
}) => {
  const handleConfirm = (e) => {
    e.stopPropagation();
    onConfirm?.();
  };

  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay 
          className="fixed inset-0 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" 
          onClick={(e) => e.stopPropagation()}
        />
        <AlertDialog.Content 
          className="fixed left-[50%] top-[50%] z-50 max-w-md w-full translate-x-[-50%] translate-y-[-50%] bg-white rounded-lg shadow-xl p-6 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]"
          onClick={(e) => e.stopPropagation()}
        >
          <AlertDialog.Title className="text-lg font-semibold text-gray-900 mb-2">
            {title}
          </AlertDialog.Title>
          <AlertDialog.Description className="text-gray-600 mb-6">
            {message}
          </AlertDialog.Description>
          <div className="flex justify-end gap-3">
            <AlertDialog.Cancel asChild>
              <Button 
                variant="outline" 
                disabled={loading}
                onClick={(e) => e.stopPropagation()}
              >
                {cancelText}
              </Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button 
                variant={confirmVariant === 'danger' ? 'danger' : 'primary'}
                onClick={handleConfirm}
                isLoading={loading}
              >
                {confirmText}
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
};

export default ConfirmDialog;