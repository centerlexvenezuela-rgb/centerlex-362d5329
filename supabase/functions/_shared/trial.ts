export const TRIAL_DAYS = 15;

export function trialEndsAt(now = Date.now()): string {
  return new Date(now + TRIAL_DAYS * 86400000).toISOString();
}