import { HttpTypes } from "@medusajs/types"
import Input from "@modules/common/components/input"

type AddressPrefix = "shipping_address" | "billing_address"

/** Starting values of the fields: a cart address or a saved one. */
export type AddressValues = Partial<
  Record<
    | "first_name"
    | "last_name"
    | "address_1"
    | "address_2"
    | "company"
    | "postal_code"
    | "city"
    | "phone",
    string | null
  >
>

/**
 * The fields of a postal address in France. The country is not asked: the
 * shop only delivers in France, so it is sent as `fr`.
 */
const AddressFields = ({
  prefix,
  address,
}: {
  prefix: AddressPrefix
  /** Values to start from: the cart's address or a saved one. */
  address?: AddressValues | null
}) => {
  const id = (field: string) => `${prefix}-${field}`
  const name = (field: string) => `${prefix}.${field}`
  const testId = prefix === "shipping_address" ? "shipping" : "billing"

  return (
    <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
      <Input
        label="Prénom"
        id={id("first_name")}
        name={name("first_name")}
        autoComplete={`${testId} given-name`}
        defaultValue={address?.first_name ?? ""}
        required
        data-testid={`${testId}-first-name-input`}
      />
      <Input
        label="Nom"
        id={id("last_name")}
        name={name("last_name")}
        autoComplete={`${testId} family-name`}
        defaultValue={address?.last_name ?? ""}
        required
        data-testid={`${testId}-last-name-input`}
      />
      <div className="sm:col-span-2">
        <Input
          label="Adresse"
          id={id("address_1")}
          name={name("address_1")}
          autoComplete={`${testId} address-line1`}
          defaultValue={address?.address_1 ?? ""}
          required
          data-testid={`${testId}-address-input`}
        />
      </div>
      <Input
        label="Complément (bâtiment, étage…)"
        id={id("address_2")}
        name={name("address_2")}
        autoComplete={`${testId} address-line2`}
        defaultValue={address?.address_2 ?? ""}
        data-testid={`${testId}-address-2-input`}
      />
      <Input
        label="Société"
        id={id("company")}
        name={name("company")}
        autoComplete={`${testId} organization`}
        defaultValue={address?.company ?? ""}
        data-testid={`${testId}-company-input`}
      />
      <Input
        label="Code postal"
        id={id("postal_code")}
        name={name("postal_code")}
        autoComplete={`${testId} postal-code`}
        inputMode="numeric"
        pattern="[0-9]{5}"
        title="Cinq chiffres, par exemple 81310."
        defaultValue={address?.postal_code ?? ""}
        required
        data-testid={`${testId}-postal-code-input`}
      />
      <Input
        label="Ville"
        id={id("city")}
        name={name("city")}
        autoComplete={`${testId} address-level2`}
        defaultValue={address?.city ?? ""}
        required
        data-testid={`${testId}-city-input`}
      />
      <Input
        label="Téléphone"
        id={id("phone")}
        name={name("phone")}
        type="tel"
        autoComplete={`${testId} tel`}
        defaultValue={address?.phone ?? ""}
        required={prefix === "shipping_address"}
        data-testid={`${testId}-phone-input`}
      />
      <input type="hidden" name={name("country_code")} value="fr" />
    </div>
  )
}

/** An address in a few lines, for the step summaries. */
export const AddressLines = ({
  address,
}: {
  address: HttpTypes.StoreCartAddress
}) => (
  <>
    <span className="block text-encre">
      {address.first_name} {address.last_name}
    </span>
    {address.company && <span className="block">{address.company}</span>}
    <span className="block">
      {address.address_1}
      {address.address_2 ? `, ${address.address_2}` : ""}
    </span>
    <span className="block">
      {address.postal_code} {address.city}
    </span>
  </>
)

export default AddressFields
