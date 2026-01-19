import React from 'react';
import * as Label from '@radix-ui/react-label';

const FormField = ({
  label,
  error,
  children,
  required = false,
  htmlFor
}) => {
  return (
    <div className="mb-4">
      {label && (
        <Label.Root
          htmlFor={htmlFor}
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </Label.Root>
      )}
      <div className="mb-1">
        {children}
      </div>
      {error && (
        <p className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};

export default FormField;