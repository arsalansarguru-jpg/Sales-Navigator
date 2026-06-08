import { useState, useEffect } from 'react';
import { INITIAL_PROSPECTS } from './data';

const STORAGE_KEY = 'prysm_prospects';

export function usePersistedProspects() {
  const [prospects, setProspects] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fall through to defaults
    }
    return INITIAL_PROSPECTS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prospects));
  }, [prospects]);

  const resetProspects = () => {
    setProspects(INITIAL_PROSPECTS);
    localStorage.removeItem(STORAGE_KEY);
  };

  return { prospects, setProspects, resetProspects };
}
