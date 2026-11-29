import { DOMAIN_CONTACT } from "@lib/domain"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/** How to reach the domain about an order. */
const Help = () => {
  const [phone] = DOMAIN_CONTACT.phones
  return (
    <div className="mt-10 border-t border-pierre pt-6 font-text">
      <h2 className="font-display text-[1.35rem]">Une question ?</h2>
      <p className="mt-2 text-[15px] text-encre-2">
        Appelez le domaine au{" "}
        <a
          href={`tel:${phone.tel}`}
          className="text-encre underline decoration-pierre underline-offset-4 hover:text-brique"
        >
          {phone.display}
        </a>{" "}
        ou écrivez à{" "}
        <a
          href={`mailto:${DOMAIN_CONTACT.email}`}
          className="text-encre underline decoration-pierre underline-offset-4 hover:text-brique"
        >
          {DOMAIN_CONTACT.email}
        </a>
        . Pour un retour, voir le{" "}
        <LocalizedClientLink
          href="/cgv#retractation"
          className="text-encre underline decoration-pierre underline-offset-4 hover:text-brique"
        >
          droit de rétractation
        </LocalizedClientLink>
        .
      </p>
    </div>
  )
}

export default Help
