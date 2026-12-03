/**
 * Age check shown before the shop. Most pages are statically generated, so the
 * server cannot read the visitor's answer: it lives in browser cookies, and a
 * tiny script in <head> marks <html> with `data-age` before the first paint.
 * The gate's markup is always sent and CSS shows or hides it from that mark.
 */

/** Set once the visitor confirms they are of legal drinking age. */
export const AGE_CONFIRMED_COOKIE = "lp_age_ok"
/** Set for the browser session when the visitor says they are under age. */
export const AGE_REFUSED_COOKIE = "lp_age_refused"
/** How long the confirmation is remembered: 12 months, below the CNIL's 13. */
export const AGE_CONFIRMED_MAX_AGE = 60 * 60 * 24 * 365

export type AgeStatus = "ok" | "refused"

/** Runs in <head>, before the page paints: reads the cookies, marks <html>. */
export const AGE_STATUS_SCRIPT = `(function(){var c=document.cookie,d=document.documentElement;if(/(?:^|; )${AGE_CONFIRMED_COOKIE}=1/.test(c))d.dataset.age="ok";else if(/(?:^|; )${AGE_REFUSED_COOKIE}=1/.test(c))d.dataset.age="refused"})()`
