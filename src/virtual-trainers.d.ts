/** Trainer teams of one mode, cut from data/trainers.json by vite.config.ts. */
declare module 'virtual:trainers/*' {
  const trainers: import('./types').TrainerEntry[];
  export default trainers;
}
