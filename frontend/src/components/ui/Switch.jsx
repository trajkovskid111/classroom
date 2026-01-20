import React from 'react';
import * as SwitchPrimitive from '@radix-ui/react-switch';

const Switch = React.forwardRef(({ 
  className = '',
  ...props 
}, ref) => {
  return (
    <SwitchPrimitive.Root
      ref={ref}
      className={`
        relative inline-flex h-6 w-11 items-center rounded-full
        transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
        data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-200
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className}
      `}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className="
          block h-5 w-5 rounded-full bg-white shadow-lg
          transition-transform
          data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0.5
        "
      />
    </SwitchPrimitive.Root>
  );
});

Switch.displayName = 'Switch';

export default Switch;
