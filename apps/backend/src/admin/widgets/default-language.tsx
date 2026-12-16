import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { useEffect } from "react"

/**
 * The admin picks its language from the browser's `lng` cookie or local
 * storage, and falls back to English (Medusa has no setting for the default).
 * On a browser's first visit to the login page, this switches it to French,
 * once: a user who then chooses another language in their profile keeps it.
 */
const MARKER = "long-pech:default-language-applied"
const LANGUAGE = "fr"

const DefaultLanguage = () => {
  useEffect(() => {
    if (window.localStorage.getItem(MARKER)) {
      return
    }
    window.localStorage.setItem(MARKER, "1")
    window.localStorage.setItem("lng", LANGUAGE)
    document.cookie = `lng=${LANGUAGE}; path=/; max-age=31536000; samesite=lax`
    window.location.reload()
  }, [])

  return null
}

export const config = defineWidgetConfig({
  zone: "login.before",
})

export default DefaultLanguage
