import React from 'react';

const Textarea = React.forwardRef(({
  error,
  className = '',
  ...props
}, ref) => {
  return (
    <textarea
      ref={ref}
      className={`
        w-full px-3 py-2 border rounded-md shadow-sm
        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
        disabled:bg-gray-100 disabled:cursor-not-allowed
        resize-vertical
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

Textarea.displayName = 'Textarea';

export default Textarea;
