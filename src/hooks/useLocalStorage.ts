import { useCallback, useEffect, useState } from 'react';
import { readStorage, writeStorage } from '../lib/storage';

export function useLocalStorage<T>(
  key: string,
  initialValue: T | (() => T)
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    const fallback =
      typeof initialValue === 'function'
        ? (initialValue as () => T)()
        : initialValue;
    return readStorage<T>(key, fallback);
  });

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const nextValue =
          typeof value === 'function' ? (value as (p: T) => T)(prev) : value;
        writeStorage<T>(key, nextValue);
        return nextValue;
      });
    },
    [key]
  );

  useEffect(() => {
    writeStorage<T>(key, storedValue);
  }, [key, storedValue]);

  return [storedValue, setValue];
}
