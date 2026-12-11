export const APP_NAME = 'Home Ease';

// ponytail: placeholder contacts; put your real support inbox and helpline here.
export const SUPPORT_EMAIL = 'support@example.com';
export const SUPPORT_PHONE = '+910000000000';

/** SecureStore key, set once the intro is finished or skipped; the intro never shows again on this device. */
export const ONBOARDED_KEY = 'homeease.onboarded';
/** Set after the first full splash intro; later launches get the short one. */
export const SPLASH_SEEN_KEY = 'homeease.splashSeen';
/** The user's Light / Dark / System choice. */
export const APPEARANCE_KEY = 'homeease.appearance';
/** Completed bookings whose feedback prompt the user closed with "Later" (JSON array of ids). */
export const FEEDBACK_DISMISSED_KEY = 'homeease.feedbackDismissed';
