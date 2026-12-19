import { CropOption } from '../types';

interface CropIconProps {
  cropId: CropOption['id'];
  className?: string;
}

export function CropIcon({ cropId, className = 'w-6 h-6' }: CropIconProps) {
  switch (cropId) {
    case 'maize':
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 2c-2.5 3-3.5 7-3.5 11.5 0 3 1.5 5.5 3.5 6.5 2-1 3.5-3.5 3.5-6.5C15.5 9 14.5 5 12 2z" />
          <path d="M8.5 13C5.5 13 4 15.5 4 19c2.5 0 4.5-1 5.5-2.5" />
          <path d="M15.5 13c3 0 4.5 2.5 4.5 6-2.5 0-4.5-1-5.5-2.5" />
          <path d="M12 20v2" />
        </svg>
      );
    case 'tomatoes':
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="14" r="7" />
          <path d="M12 7V4" />
          <path d="M12 7c-1.5-1.5-3.5-1.5-4.5-.5" />
          <path d="M12 7c1.5-1.5 3.5-1.5 4.5-.5" />
        </svg>
      );
    case 'poultry':
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 14c0-3.5 3-6 7-6 2 0 3.5-1 4.5-3 1 1 1.5 2.5 1.5 4 0 4.5-3.5 8-8 8-3 0-5-1.5-5-3z" />
          <path d="M18 8l2.5 1L18 10.5" />
          <path d="M10 17v4" />
          <path d="M14 16.5V21" />
        </svg>
      );
    case 'groundnuts':
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9.5 4.5a3.8 3.8 0 0 1 5 5.6c-.8.8-1 1.4-1 1.9s.2 1.1 1 1.9a3.8 3.8 0 1 1-5 5.6c-1.5-1.3-2.5-3.3-2.5-7.5s1-6.2 2.5-7.5z" />
          <path d="M14.5 9.5a3.8 3.8 0 0 1 0 5" />
        </svg>
      );
    case 'cassava':
    default:
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 21V9" />
          <path d="M12 9L6 5" />
          <path d="M12 9l6-4" />
          <path d="M12 10L4 12" />
          <path d="M12 10l8 2" />
          <path d="M12 9V3" />
        </svg>
      );
  }
}

export function cropBadgeTone(confidence: 'High' | 'Medium' | 'Low'): string {
  if (confidence === 'High') {
    return 'bg-light-primary-container text-light-on-primary-container';
  }
  if (confidence === 'Medium') {
    return 'bg-light-secondary-container text-light-on-secondary-container';
  }
  return 'bg-light-surface-container text-light-on-surface-variant';
}
