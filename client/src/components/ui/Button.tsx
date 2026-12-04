import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-full transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D76B36] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8E8] disabled:opacity-55 disabled:pointer-events-none cursor-pointer active:scale-[0.98]';

  const variants: Record<string, string> = {
    primary:
      'bg-gradient-to-r from-[#E67B3E] to-[#D76B36] text-[#FFF8E8] hover:from-[#D76B36] hover:to-[#C25A27] shadow-paprika hover:shadow-lg border border-[#C25A27]/30',
    secondary:
      'bg-[#F0DFC2] text-[#563729] hover:bg-[#E5CEAA] border border-[#563729]/15 shadow-warm-sm',
    outline:
      'bg-transparent text-[#563729] border border-[#563729]/25 hover:border-[#D76B36] hover:text-[#D76B36] hover:bg-[#D76B36]/5',
    ghost:
      'bg-transparent text-[#563729] hover:bg-[#F0DFC2]/70 hover:text-[#D76B36]',
    danger:
      'bg-[#B8412C] text-[#FFF8E8] hover:bg-[#9E3522] shadow-warm-sm',
  };

  const sizes: Record<string, string> = {
    sm: 'text-xs px-3 py-2',
    md: 'text-sm px-4 py-2.5',
    lg: 'text-base px-6 py-3.5',
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : leftIcon}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </button>
  );
};
