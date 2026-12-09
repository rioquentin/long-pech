import type {
  CalculatedShippingOptionPrice,
  CalculateShippingOptionPriceContext,
  CreateFulfillmentResult,
  FulfillmentOption,
  ValidateFulfillmentDataContext,
} from "@medusajs/framework/types"
import {
  AbstractFulfillmentProviderService,
  MedusaError,
} from "@medusajs/framework/utils"

import { bottleEquivalent, isCorsicanPostalCode, shippingPrice } from "./rates"

const NO_CORSICA = "Le domaine ne livre pas la Corse."

/**
 * Home delivery by a wine carrier. The price depends on the number of bottles
 * (see `rates.ts`); shipments are booked by the domain, so creating a
 * fulfillment sends nothing anywhere.
 */
class WineCarrierService extends AbstractFulfillmentProviderService {
  static identifier = "wine-carrier"

  async getFulfillmentOptions(): Promise<FulfillmentOption[]> {
    return [{ id: "wine-carrier-home" }]
  }

  async canCalculate(): Promise<boolean> {
    return true
  }

  async validateOption(): Promise<boolean> {
    return true
  }

  async validateFulfillmentData(
    _optionData: Record<string, unknown>,
    data: Record<string, unknown>,
    context: ValidateFulfillmentDataContext,
  ): Promise<Record<string, unknown>> {
    if (isCorsicanPostalCode(context.shipping_address?.postal_code)) {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, NO_CORSICA)
    }
    return data
  }

  async calculatePrice(
    _optionData: Record<string, unknown>,
    _data: Record<string, unknown>,
    context: CalculateShippingOptionPriceContext,
  ): Promise<CalculatedShippingOptionPrice> {
    if (isCorsicanPostalCode(context.shipping_address?.postal_code)) {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, NO_CORSICA)
    }
    // Half bottles share a place; a magnum takes two.
    const bottles = Math.ceil(
      (context.items ?? []).reduce(
        (sum, item) =>
          sum + Number(item.quantity) * bottleEquivalent(item.variant_title),
        0,
      ),
    )
    return {
      calculated_amount: shippingPrice(bottles),
      is_calculated_price_tax_inclusive: true,
    }
  }

  async createFulfillment(): Promise<CreateFulfillmentResult> {
    return { data: {}, labels: [] }
  }

  async cancelFulfillment(): Promise<Record<string, unknown>> {
    return {}
  }

  async createReturnFulfillment(): Promise<CreateFulfillmentResult> {
    return { data: {}, labels: [] }
  }
}

export default WineCarrierService
