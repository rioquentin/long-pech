/**
 * Visit statistics with Umami (deploy/docker-compose.yml, `stats` profile):
 * no cookies, no stored IP address, so no consent needed (audience measurement
 * exempted by the CNIL). Off when the two variables are not set.
 */
export const UMAMI_URL = process.env.NEXT_PUBLIC_UMAMI_URL?.replace(/\/$/, "")
export const UMAMI_WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID

export const analyticsEnabled = Boolean(UMAMI_URL && UMAMI_WEBSITE_ID)
