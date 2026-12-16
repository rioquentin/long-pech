"use client"

import { setAddresses } from "@lib/data/cart"
import compareAddresses from "@lib/util/compare-addresses"
import { HttpTypes } from "@medusajs/types"
import Input from "@modules/common/components/input"
import { useSearchParams } from "next/navigation"
import { useActionState, useState } from "react"

import AddressFields, {
  AddressLines,
  type AddressValues,
} from "../address-fields"
import ErrorMessage from "../error-message"
import CheckoutStep from "../step"
import { SubmitButton } from "../submit-button"

/** Step 1: e-mail, delivery address and, if different, billing address. */
const Addresses = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart
  customer: HttpTypes.StoreCustomer | null
}) => {
  const searchParams = useSearchParams()
  const isOpen = searchParams.get("step") === "address"
  const done = !!cart.shipping_address?.address_1 && !!cart.email

  const [sameAsBilling, setSameAsBilling] = useState(
    cart.shipping_address && cart.billing_address
      ? compareAddresses(cart.shipping_address, cart.billing_address)
      : true
  )
  const savedAddresses = (customer?.addresses ?? []).filter(
    (address) => address.country_code === "fr"
  )
  const [shippingAddress, setShippingAddress] = useState<
    AddressValues | null | undefined
  >(cart.shipping_address)
  const [message, formAction] = useActionState(setAddresses, null)

  return (
    <CheckoutStep
      step="address"
      number={1}
      title="Vos coordonnées"
      state={isOpen ? "open" : done ? "done" : "todo"}
      summary={
        cart.shipping_address && (
          <div className="grid gap-5 sm:grid-cols-3">
            <p data-testid="shipping-address-summary">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2">
                Livraison
              </span>
              <AddressLines address={cart.shipping_address} />
            </p>
            <p data-testid="shipping-contact-summary">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2">
                Contact
              </span>
              <span className="block text-encre">{cart.email}</span>
              <span className="block">{cart.shipping_address.phone}</span>
            </p>
            <p data-testid="billing-address-summary">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2">
                Facturation
              </span>
              {sameAsBilling || !cart.billing_address ? (
                "Même adresse que la livraison."
              ) : (
                <AddressLines address={cart.billing_address} />
              )}
            </p>
          </div>
        )
      }
    >
      <form action={formAction} className="flex flex-col gap-8">
        <Input
          label="E-mail"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={cart.email || customer?.email || ""}
          required
          data-testid="shipping-email-input"
        />
        <p className="-mt-5 font-text text-[13px] leading-relaxed text-encre-2">
          Pour la confirmation et le suivi de la commande. Si vous n&apos;allez
          pas jusqu&apos;au paiement, nous vous enverrons un seul rappel avec le
          lien de votre panier.
        </p>

        <fieldset className="flex flex-col gap-5">
          <legend className="mb-5 font-display text-[1.25rem] text-encre">
            Adresse de livraison
          </legend>
          {savedAddresses.length > 0 && (
            <label className="flex flex-col gap-2 font-text">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2">
                Vos adresses enregistrées
              </span>
              <select
                className="h-12 w-full border border-pierre bg-craie px-4 text-[15px] text-encre outline-none focus:border-encre"
                defaultValue=""
                onChange={(event) =>
                  setShippingAddress(
                    savedAddresses.find((a) => a.id === event.target.value)
                  )
                }
                data-testid="saved-address-select"
              >
                <option value="" disabled>
                  Choisir une adresse
                </option>
                {savedAddresses.map((address) => (
                  <option key={address.id} value={address.id}>
                    {address.first_name} {address.last_name},{" "}
                    {address.address_1}, {address.postal_code} {address.city}
                  </option>
                ))}
              </select>
            </label>
          )}
          <AddressFields
            key={JSON.stringify(shippingAddress ?? null)}
            prefix="shipping_address"
            address={shippingAddress}
          />
          <p className="font-text text-[13px] text-encre-2">
            Livraison en France continentale (Corse non desservie). Le retrait
            au domaine se choisit à l&apos;étape suivante.
          </p>
        </fieldset>

        <label className="flex cursor-pointer items-center gap-3 font-text text-[15px] text-encre">
          <input
            type="checkbox"
            name="same_as_billing"
            checked={sameAsBilling}
            onChange={() => setSameAsBilling(!sameAsBilling)}
            className="size-5 accent-encre"
            data-testid="billing-address-checkbox"
          />
          <span>Facturer à la même adresse</span>
        </label>

        {!sameAsBilling && (
          <fieldset className="flex flex-col gap-5">
            <legend className="mb-5 font-display text-[1.25rem] text-encre">
              Adresse de facturation
            </legend>
            <AddressFields
              prefix="billing_address"
              address={cart.billing_address}
            />
          </fieldset>
        )}

        <div>
          <SubmitButton data-testid="submit-address-button">
            Continuer vers la livraison
          </SubmitButton>
          <ErrorMessage error={message} data-testid="address-error-message" />
        </div>
      </form>
    </CheckoutStep>
  )
}

export default Addresses
