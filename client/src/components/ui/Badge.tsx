import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'active' | 'expired' | 'paprika' | 'neutral';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  className = '',
}) => {
  const variants: Record<string, string> = {
    active: 'bg-[#E5F0E3] text-[#2F5D34] border-[#2F5D34]/20',
    expired: 'bg-[#F7E1D3] text-[#9E3522] border-[#9E3522]/20',
    paprika: 'bg-[#D76B36]/15 text-[#B54F1E] border-[#D76B36]/30',
    neutral: 'bg-[#F0DFC2] text-[#563729] border-[#563729]/15',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
