/** One wine of the domain's cellar: a cuvée in one vintage and format. */
export type AdminCaveWine = {
  variant_id: string
  /** "2022 · 75 cl" */
  title: string
  /** Bottles at the domain; null when the stock is not tracked. */
  stocked: number | null
  /** Bottles reserved by orders still to prepare. */
  reserved: number
  /** Price of one bottle, euros VAT included; null without a price. */
  price: number | null
}

export type AdminCaveCuvee = {
  product_id: string
  title: string
  on_sale: boolean
  wines: AdminCaveWine[]
}

export type AdminCaveRange = {
  title: string
  cuvees: AdminCaveCuvee[]
}

export type AdminCaveResponse = {
  ranges: AdminCaveRange[]
}

export type AdminCaveStockResponse = {
  variant_id: string
  previous: number
  stocked_quantity: number
}
