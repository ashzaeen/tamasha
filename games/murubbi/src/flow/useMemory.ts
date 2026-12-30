import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { EMPTY_MEMORY, parseMemory, type Memory } from './memory';

const KEY = 'tamasha.murubbi.v1';
let cache: Memory | null = null;

/** The game's memory on this phone, loaded once and written through on every change. */
export function useMemory() {
  const [memory, setMemory] = useState<Memory>(cache ?? EMPTY_MEMORY);
  const [loaded, setLoaded] = useState(cache !== null);
  useEffect(() => {
    if (cache) return;
    let live = true;
    AsyncStorage.getItem(KEY)
      .catch(() => null)
      .then((raw) => {
        cache = parseMemory(raw);
        if (live) {
          setMemory(cache);
          setLoaded(true);
        }
      });
    return () => {
      live = false;
    };
  }, []);
  const update = useCallback((fn: (m: Memory) => Memory) => {
    setMemory((m) => {
      const next = fn(m);
      cache = next;
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);
  return { memory, loaded, update };
}
