import React from 'react';

const Input = React.forwardRef(({
  type = 'text',
  error,
  className = '',
  ...props
}, ref) => {
  return (
    <input
      ref={ref}
      type={type}
      className={`
        w-full px-3 py-2 border rounded-md shadow-sm
        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
        disabled:bg-gray-100 disabled:cursor-not-allowed
        ${error
          ? 'border-red-500 focus:ring-red-500'
          : 'border-gray-300'
        }
        ${className}
      `}
      {...props}
    />
  );
});

Input.displayName = 'Input';

export default Input;