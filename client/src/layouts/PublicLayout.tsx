import React from 'react';
import { PublicNavbar } from '../components/navbar/PublicNavbar';
import { Footer } from '../components/navbar/Footer';
import { AmbientBackground } from '../components/ui/AmbientBackground';

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="relative min-h-screen flex flex-col bg-buttercream-gradient text-[#563729]">
      <AmbientBackground />
      <PublicNavbar />
      <main className="relative z-10 flex-1">{children}</main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
};
