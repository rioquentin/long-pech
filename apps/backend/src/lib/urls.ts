/** Public addresses of the shop, for the links in the e-mails. */
export const storefrontUrl = () =>
  process.env.STOREFRONT_URL || "http://localhost:8000"

export const adminUrl = () =>
  `${process.env.MEDUSA_BACKEND_URL || "http://localhost:9000"}/app`
