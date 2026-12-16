import { z } from "@medusajs/framework/zod"

const bottles = z.coerce
  .number({ message: "Indiquez un nombre de bouteilles." })
  .int("Un nombre entier de bouteilles.")
  .min(0, "Un nombre positif.")
  .max(100000, "Nombre trop grand.")

export const AdminChangeWineStock = z.object({
  mode: z.enum(["remove", "add", "set"]),
  quantity: bottles,
})

export type AdminChangeWineStockType = z.infer<typeof AdminChangeWineStock>

export const AdminSetWinePrice = z.object({
  price: z.coerce
    .number({ message: "Indiquez un prix." })
    .positive("Le prix doit être supérieur à zéro.")
    .max(10000, "Prix trop élevé.")
    .refine(
      // Tolerates float noise: 10.2 * 100 is 1019.9999…
      (price) => Math.abs(Math.round(price * 100) - price * 100) < 1e-6,
      "Au centime près : deux chiffres après la virgule au plus.",
    ),
})

export type AdminSetWinePriceType = z.infer<typeof AdminSetWinePrice>

export const AdminSetCuveeOnSale = z.object({
  on_sale: z.boolean(),
})

export type AdminSetCuveeOnSaleType = z.infer<typeof AdminSetCuveeOnSale>
