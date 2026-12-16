/**
 * The domain's identity and contact details, from the archived showcase site
 * (tag vitrine-v1, content/fr/settings.json). Used by the home page and the
 * footer.
 */
export const DOMAIN_CONTACT = {
  name: "Domaine de Long-Pech",
  street: "582 route de Lapeyrière",
  postalCode: "81310",
  city: "Lisle-sur-Tarn",
  phones: [
    { label: "Fixe", display: "05 63 33 37 22", tel: "+33563333722" },
    { label: "Mobile", display: "06 31 85 66 93", tel: "+33631856693" },
  ],
  email: "longpech81@gmail.com",
  /** Sandra Bastide's account for the domain. */
  instagram: {
    handle: "domaine_de_long_pech",
    url: "https://www.instagram.com/domaine_de_long_pech/",
  },
  /** Geocoded address (IGN), for the route link. */
  coordinates: { lat: 43.894592, lon: 1.752598 },
}

/** The domain's signature, from the archived showcase site. */
export const DOMAIN_TAGLINE =
  "Une vigneronne, une longue colline, tous les gaillacs."

/** Legal operator of the shop (mentions légales). */
export const DOMAIN_COMPANY = "EARL Bastide"
