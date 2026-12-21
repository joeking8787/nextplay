import { useEffect } from 'react';

export function useNightBody(): void {
  useEffect(() => {
    document.body.style.background = 'var(--night-bg)';
    return () => {
      document.body.style.background = '';
    };
  }, []);
}
