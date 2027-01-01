import { START_STEPS, readSteps, saveSteps } from './start';

export type WelcomeAnswer = 'choose' | 'chosen' | 'guide' | 'journey' | 'builds' | 'spawns' | 'items';

const KEY = 'bimuverse-welcome';

/** Whether the questions are still to be answered or skipped, also by those who knew the site before it had them. */
export function isWelcomePending(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'done';
  } catch {
    return false; // the answer could not be remembered, and the questions would come back every time
  }
}

export function finishWelcome(): void {
  try {
    localStorage.setItem(KEY, 'done');
  } catch {
    // storage is unavailable
  }
}

/** For someone who has a starter already. */
export function tickStarter(): void {
  const done = readSteps();
  saveSteps(START_STEPS.filter((step) => step === 'pick' || done.includes(step)));
}
