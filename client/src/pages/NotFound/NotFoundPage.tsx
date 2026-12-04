import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  BrokenChainIllustration,
  PaperPlaneDoodle,
  WarmWaveBackdrop,
} from '../../components/illustrations/Illustrations';
import { Button } from '../../components/ui/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center text-center px-4 py-16 bg-warm-dots overflow-hidden">
      <WarmWaveBackdrop className="absolute bottom-0 left-0 w-full h-44 z-0" />
      <div className="relative z-10 flex flex-col items-center">
        <PaperPlaneDoodle className="w-24 h-12 mb-2" />
        <p className="font-display text-7xl sm:text-8xl font-bold text-[#563729] leading-none">
          404
        </p>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#563729] mt-3">
          Oops! Page not found!
        </h1>
        <p className="text-sm sm:text-base text-[#7D5B4B] max-w-md mt-2.5">
          The link you&apos;re looking for might have been moved, deleted or never existed.
        </p>
        <BrokenChainIllustration className="w-64 h-44 my-4" />
        <Link to="/">
          <Button size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
            Go Home
          </Button>
        </Link>
      </div>
    </div>
  );
};
