/**
 * The domain's contact details and visit offer, from the archived showcase
 * site (tag vitrine-v1, content/fr/settings.json and offers.json). Opening
 * hours of the cellar are still to be given by the domain.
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
  /** Geocoded address (IGN), for the route link. */
  coordinates: { lat: 43.894592, lon: 1.752598 },
}

export const VISIT_OFFERS = [
  {
    title: "Dégustation au caveau",
    text: "Sandra ou un membre de l'équipe vous présente la gamme, du blanc perlé au rouge élevé en fût.",
    note: "Appelez avant de venir : les horaires du caveau seront bientôt en ligne.",
  },
  {
    title: "Retrait au domaine",
    text: "Commandez en ligne, puis venez chercher vos bouteilles à la propriété.",
    note: "Le retrait sera proposé au moment de la commande.",
  },
]
