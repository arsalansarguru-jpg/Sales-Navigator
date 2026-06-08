import { useState, useEffect, useCallback } from 'react';
import { INITIAL_PROSPECTS } from './data';
import { isFirebaseConfigured } from './lib/firebase';
import { getLeads, seedLeads, syncLeads } from './services/firestore';

async function fetchLeadsFromFirestore() {
  let leads = await getLeads();
  if (leads.length === 0) {
    await seedLeads(INITIAL_PROSPECTS);
    leads = await getLeads();
  }
  return leads;
}

export function usePersistedProspects() {
  const [prospects, setProspectsState] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadLeads = useCallback(async () => {
    if (!isFirebaseConfigured) {
      setProspectsState(INITIAL_PROSPECTS);
      setError('Firebase is not configured. Copy .env.example to .env and add your project credentials.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const leads = await fetchLeadsFromFirestore();
      setProspectsState(leads);
    } catch (err) {
      setError(err.message || 'Failed to load leads from Firestore.');
      setProspectsState(INITIAL_PROSPECTS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      if (!isFirebaseConfigured) {
        if (!cancelled) {
          setProspectsState(INITIAL_PROSPECTS);
          setError('Firebase is not configured. Copy .env.example to .env and add your project credentials.');
          setLoading(false);
        }
        return;
      }

      try {
        const leads = await fetchLeadsFromFirestore();
        if (!cancelled) {
          setProspectsState(leads);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load leads from Firestore.');
          setProspectsState(INITIAL_PROSPECTS);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    init();
    return () => { cancelled = true; };
  }, []);

  const setProspects = useCallback((updater) => {
    setProspectsState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;

      if (isFirebaseConfigured) {
        syncLeads(prev, next).catch(err => {
          setError(err.message || 'Failed to save leads to Firestore.');
        });
      }

      return next;
    });
  }, []);

  const resetProspects = useCallback(async () => {
    if (!isFirebaseConfigured) {
      setProspectsState(INITIAL_PROSPECTS);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await seedLeads(INITIAL_PROSPECTS);
      const leads = await getLeads();
      setProspectsState(leads);
    } catch (err) {
      setError(err.message || 'Failed to reset leads in Firestore.');
    } finally {
      setLoading(false);
    }
  }, []);

  return { prospects, setProspects, resetProspects, loading, error, refreshLeads: loadLeads };
}
