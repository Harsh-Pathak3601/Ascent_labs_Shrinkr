import React from 'react';
import { AppNavbar } from '../components/navbar/AppNavbar';
import { AmbientBackground } from '../components/ui/AmbientBackground';

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="relative min-h-screen flex flex-col bg-[#FFF8E8] text-[#563729]">
      <AmbientBackground />
      <AppNavbar />
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
};
