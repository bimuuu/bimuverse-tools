import { createContext } from 'react';

/** Opens an item on the Item finder page, from anywhere. */
export const OpenItemContext = createContext<(id: string) => void>(() => undefined);
