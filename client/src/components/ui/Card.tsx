import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  tone?: 'buttercream' | 'wheat' | 'cream';
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  tone = 'wheat',
  hoverable = false,
}) => {
  const tones: Record<string, string> = {
    buttercream: 'bg-[#FFFDF8]/95 border-[#563729]/12',
    wheat: 'bg-wheat-card border-[#563729]/14',
    cream: 'bg-[#FFFBF2]/95 border-[#563729]/12',
  };

  return (
    <div
      className={`rounded-3xl border shadow-[0_8px_30px_-12px_rgba(86,55,41,0.12)] ring-1 ring-inset ring-white/60 ${tones[tone]} ${
        hoverable
          ? 'transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-14px_rgba(215,107,54,0.2)] hover:border-[#D76B36]/45'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};
