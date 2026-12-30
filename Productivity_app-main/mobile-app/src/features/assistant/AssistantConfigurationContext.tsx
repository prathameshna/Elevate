import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_ASSISTANT } from './presets';
import type { AssistantConfiguration } from './types';

const STORAGE_KEY = 'elevate.assistant.configuration.v1';
type AssistantConfigurationContextValue = {
  configuration: AssistantConfiguration;
  loaded: boolean;
  storageError: string | null;
  saveConfiguration: (next: AssistantConfiguration) => Promise<boolean>;
};
const Context = createContext<AssistantConfigurationContextValue | null>(null);

export function AssistantConfigurationProvider({ children }: { children: React.ReactNode }) {
  const [configuration, setConfiguration] = useState(DEFAULT_ASSISTANT);
  const [loaded, setLoaded] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((value) => {
        if (!active || !value) return;
        try {
          const stored = JSON.parse(value) as Partial<AssistantConfiguration>;
          if (stored.version === 1 && typeof stored.name === 'string') {
            setConfiguration({ ...DEFAULT_ASSISTANT, ...stored });
          }
        } catch {
          setStorageError('Saved assistant appearance could not be read. Default appearance is active.');
        }
      })
      .catch(() => setStorageError('Assistant appearance could not be loaded.'))
      .finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, []);

  const saveConfiguration = useCallback(async (next: AssistantConfiguration) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setConfiguration(next);
      setStorageError(null);
      return true;
    } catch {
      setStorageError('Could not save this appearance. Check device storage and try again.');
      return false;
    }
  }, []);

  const value = useMemo(() => ({ configuration, loaded, storageError, saveConfiguration }), [configuration, loaded, storageError, saveConfiguration]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAssistantConfiguration() {
  const value = useContext(Context);
  if (!value) throw new Error('useAssistantConfiguration must be used inside AssistantConfigurationProvider');
  return value;
}
