import { useEffect, useRef, useState } from "react";

/**
 * Like useState, but reads its initial value from a loader function and
 * writes every change back out through a saver function (localStorage by
 * default via the storage.ts abstraction the caller provides).
 */
export function usePersistedState<T>(
  load: () => T,
  save: (value: T) => void
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [value, setValue] = useState<T>(load);
  const isFirstRender = useRef(true);

  useEffect(() => {
    // Avoid an unnecessary write on mount since `load()` already reflects
    // what's in storage.
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    save(value);
  }, [value]);

  return [value, setValue];
}
