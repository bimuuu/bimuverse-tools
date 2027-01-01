/** Tells when another open tab saved something, or cleared everything. Without it the older tab would save over the newer one. */
export function listenToOtherTabs(onSave: () => void): () => void {
  const onStorage = ({ key }: StorageEvent) => {
    if (key === null || key.startsWith('bimuverse-')) onSave();
  };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}
