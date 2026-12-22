/**
 * The public website (homepage and account-access screens) uses the light theme; every signed-in
 * panel keeps the dark one. See `html.theme-light` in styles.css.
 */
export const LIGHT_THEME_CLASS = "theme-light";

/** Matches the pathname of a public page. Also used, as text, by the script in the page head. */
export const PUBLIC_PATH_PATTERN =
  /^\/(?:(?:login|signup|forgot-password|reset-password|verify-email|create-admin)\/?|invite\/.*)?$/;

export const isPublicPath = (pathname: string) => PUBLIC_PATH_PATTERN.test(pathname);
