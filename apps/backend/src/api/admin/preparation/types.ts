import type { CartonCount } from "../../../modules/wine-carrier/rates"

/** Where an order stands in the domain's preparation. */
export type PreparationStage = "to_prepare" | "awaiting_pickup" | "done"

/** Payment of an order, as the domain needs to read it. */
export type PreparationPayment = "paid" | "authorized" | "not_paid"

export type AdminPreparationOrder = {
  id: string
  display_id: number
  created_at: string
  stage: PreparationStage
  /** Home delivery by the carrier, or pickup at the domain. */
  method: "home" | "pickup"
  method_name: string
  customer: {
    name: string
    email: string
    phone: string | null
  }
  /** Delivery address (home delivery only). */
  address: {
    company: string | null
    address_1: string | null
    address_2: string | null
    postal_code: string | null
    city: string | null
  } | null
  items: {
    id: string
    product_title: string
    variant_title: string | null
    quantity: number
  }[]
  /** Carton places (a magnum counts for two). */
  bottles: number
  /** Cheapest cartons to pack the order in, largest first. */
  cartons: CartonCount[]
  total: number
  currency_code: string
  payment: PreparationPayment
  shipped_at: string | null
  delivered_at: string | null
  tracking_number: string | null
}

export type AdminPreparationListResponse = {
  orders: AdminPreparationOrder[]
}

export type AdminPreparationActionResponse = {
  order_id: string
}
