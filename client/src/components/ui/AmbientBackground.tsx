import React from 'react';
import { motion } from 'framer-motion';

export const AmbientBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Subtle tactile dot grid */}
      <div
        className="absolute inset-0 opacity-45"
        style={{
          backgroundImage: 'radial-gradient(rgba(86, 55, 41, 0.08) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Top-left warm Wheat-Amber aurora */}
      <motion.div
        animate={{
          x: [0, 48, -24, 0],
          y: [0, 32, -18, 0],
          scale: [1, 1.08, 0.95, 1],
        }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-36 -left-28 w-[480px] h-[480px] rounded-full bg-[#F2CA8E]/45 blur-3xl"
      />

      {/* Mid-right Paprika warm glow */}
      <motion.div
        animate={{
          x: [0, -42, 24, 0],
          y: [0, -34, 22, 0],
          scale: [1, 1.1, 0.94, 1],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/4 -right-32 w-[440px] h-[440px] rounded-full bg-[#D76B36]/16 blur-3xl"
      />

      {/* Bottom-left soft Peach-Wheat glow */}
      <motion.div
        animate={{
          x: [0, 30, -28, 0],
          y: [0, -24, 18, 0],
          scale: [1, 1.06, 0.96, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-36 left-1/4 w-[520px] h-[520px] rounded-full bg-[#EFCFA0]/50 blur-3xl"
      />

      {/* Slowly rotating dashed orbital rings (top-right) */}
      <motion.svg
        viewBox="0 0 400 400"
        fill="none"
        animate={{ rotate: 360 }}
        transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
        className="absolute -top-24 -right-24 w-[420px] h-[420px] opacity-[0.14]"
      >
        <circle
          cx="200"
          cy="200"
          r="150"
          stroke="#563729"
          strokeWidth="1.5"
          strokeDasharray="6 10"
        />
        <circle
          cx="200"
          cy="200"
          r="105"
          stroke="#D76B36"
          strokeWidth="1.5"
          strokeDasharray="4 8"
        />
        <circle cx="350" cy="200" r="4.5" fill="#D76B36" />
        <circle cx="95" cy="200" r="3.5" fill="#563729" />
      </motion.svg>

      {/* Slowly counter-rotating orbital ring (bottom-left) */}
      <motion.svg
        viewBox="0 0 360 360"
        fill="none"
        animate={{ rotate: -360 }}
        transition={{ duration: 110, repeat: Infinity, ease: 'linear' }}
        className="absolute -bottom-28 -left-24 w-[380px] h-[380px] opacity-[0.12]"
      >
        <circle
          cx="180"
          cy="180"
          r="140"
          stroke="#563729"
          strokeWidth="1.5"
          strokeDasharray="8 12"
        />
        <circle cx="180" cy="40" r="4" fill="#D76B36" />
      </motion.svg>

      {/* Floating Paprika & Cocoa micro-sparkles */}
      <motion.div
        animate={{ y: [0, -18, 0], opacity: [0.35, 0.75, 0.35] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[22%] left-[12%] w-2 h-2 rounded-full bg-[#D76B36]"
      />
      <motion.div
        animate={{ y: [0, 16, 0], opacity: [0.25, 0.65, 0.25] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
        className="absolute top-[58%] right-[14%] w-2.5 h-2.5 rounded-full bg-[#D76B36]/80"
      />
      <motion.div
        animate={{ y: [0, -14, 0], opacity: [0.2, 0.55, 0.2] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
        className="absolute bottom-[18%] left-[18%] w-2 h-2 rounded-full bg-[#563729]/60"
      />
    </div>
  );
};
