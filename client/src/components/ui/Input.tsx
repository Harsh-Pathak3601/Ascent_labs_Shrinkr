import React, { useId } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  leftIcon,
  rightElement,
  className = '',
  id,
  ...props
}) => {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-semibold text-[#563729]"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="absolute left-3.5 text-[#7D5B4B] pointer-events-none flex items-center">
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          className={`w-full rounded-xl bg-[#FFFBF2] border text-[#563729] placeholder:text-[#9E7D6D] text-sm py-2.5 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#D76B36]/35 focus:border-[#D76B36] ${
            leftIcon ? 'pl-10' : 'pl-3.5'
          } ${rightElement ? 'pr-11' : 'pr-3.5'} ${
            error ? 'border-[#B8412C]' : 'border-[#563729]/20 hover:border-[#563729]/35'
          } ${className}`}
          {...props}
        />
        {rightElement && (
          <span className="absolute right-2.5 flex items-center">
            {rightElement}
          </span>
        )}
      </div>
      {error && <p className="text-xs font-medium text-[#B8412C]">{error}</p>}
      {!error && helperText && <p className="text-xs text-[#7D5B4B]">{helperText}</p>}
    </div>
  );
};
