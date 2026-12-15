import { createContext, useContext } from 'react';

export const AppContext = createContext(null);

/** Access shared app state: route, garage, compare list, demo data, toast. */
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppContext.Provider');
  return ctx;
}
