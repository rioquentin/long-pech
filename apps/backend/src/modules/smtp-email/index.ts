import { ModuleProvider, Modules } from "@medusajs/framework/utils"

import SmtpEmailService from "./service"

/** Notification provider for the "email" channel, over SMTP. */
export default ModuleProvider(Modules.NOTIFICATION, {
  services: [SmtpEmailService],
})
