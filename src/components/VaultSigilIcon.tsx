import type { VaultSigilId } from '../utils/vaultGuestbook';

interface VaultSigilIconProps {
  sigil: VaultSigilId;
  className?: string;
}

export function VaultSigilIcon({ sigil, className = 'h-4 w-4' }: VaultSigilIconProps) {
  switch (sigil) {
    case 'key':
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
          <circle cx="6.5" cy="10" r="3.2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M9.7 10H17.5M14.5 10v2.6M16.8 10v1.9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'lantern':
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
          <path d="M7.5 4.5h5M8 4.5c0-1.1.9-2 2-2s2 .9 2 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M6.5 7.2 7.5 5.5h5l1 1.7v7.3l-1 1.5h-5l-1-1.5V7.2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M10 9.4c.9.9 1.1 2 0 3.1-1.1-1.1-.9-2.2 0-3.1Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
        </svg>
      );
    case 'goblin':
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
          <path d="M5.5 9 2.5 7l2.6 4.8M14.5 9l3-2-2.6 4.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="10" cy="11" r="4.8" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 10.2h.01M12 10.2h.01M8 13.2c1.1.8 2.9.8 4 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'quill':
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
          <path d="M16.2 3.8C11.4 4.2 6.8 7.5 5.2 12.6L4 16l3.4-1.2c5.1-1.6 8.4-6.2 8.8-11Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M4 16c2.5-2.6 5.2-5.3 8.8-8.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
          <circle cx="10" cy="10" r="6.8" stroke="currentColor" strokeWidth="1.5" />
          <path d="M12.6 7.4 11 11l-3.6 1.6L9 9l3.6-1.6Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
          <path d="M4.5 4.2h9.2a1.8 1.8 0 0 1 1.8 1.8v9.8H6.2a1.7 1.7 0 0 1-1.7-1.7V4.2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M4.5 13.8a1.7 1.7 0 0 1 1.7-1.7h9.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'dice':
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
          <rect x="3.8" y="3.8" width="12.4" height="12.4" rx="2.2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M7.2 7.2h.01M12.8 7.2h.01M10 10h.01M7.2 12.8h.01M12.8 12.8h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'flame':
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
          <path d="M10.2 3c1.6 2.8 4.4 4.7 4.4 8.2a4.6 4.6 0 1 1-9.2 0c0-2 1-3.6 2.3-4.9-.1 1.4.6 2.2 1.3 2.5-.1-2.2.3-4 1.2-5.8Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case 'gear':
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
          <circle cx="10" cy="10" r="2.7" stroke="currentColor" strokeWidth="1.5" />
          <path d="M10 3.2v1.6M10 15.2v1.6M3.2 10h1.6M15.2 10h1.6M5.2 5.2l1.2 1.2M13.6 13.6l1.2 1.2M14.8 5.2l-1.2 1.2M6.4 13.6l-1.2 1.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="10" cy="10" r="5.3" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.65" />
        </svg>
      );
    case 'owl':
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
          <path d="M5.5 6.2 4.5 4l2.7 1.3a6.5 6.5 0 0 1 5.6 0L15.5 4l-1 2.2a6 6 0 0 1 1.2 3.7c0 3.6-2.5 6.4-5.7 6.4s-5.7-2.8-5.7-6.4a6 6 0 0 1 1.2-3.7Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="8" cy="9.7" r="1.2" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="12" cy="9.7" r="1.2" stroke="currentColor" strokeWidth="1.3" />
          <path d="M9.4 11.4 10 12.6l.6-1.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}
