import React from 'react';
import { SmallPlantDoodle } from '../illustrations/Illustrations';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
}) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-6 rounded-2xl bg-[#FFFBF2] border border-dashed border-[#563729]/25">
    <SmallPlantDoodle className="w-16 h-16 mb-3" />
    <h3 className="font-display text-lg font-semibold text-[#563729]">{title}</h3>
    <p className="text-sm text-[#7D5B4B] max-w-md mt-1.5">{description}</p>
    {actionLabel && onAction && (
      <Button className="mt-5" onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </div>
);

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  description = 'We could not load this section right now. Please try again.',
  onRetry,
}) => (
  <div className="flex flex-col items-center justify-center text-center py-10 px-6 rounded-2xl bg-[#F7E1D3]/50 border border-[#B8412C]/25">
    <h3 className="font-display text-lg font-semibold text-[#563729]">{title}</h3>
    <p className="text-sm text-[#7D5B4B] max-w-md mt-1.5">{description}</p>
    {onRetry && (
      <Button variant="secondary" className="mt-4" onClick={onRetry}>
        Try again
      </Button>
    )}
  </div>
);
