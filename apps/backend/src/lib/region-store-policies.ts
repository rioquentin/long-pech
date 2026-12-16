import { shippingPrice } from "../modules/wine-carrier/rates";

/**
 * Store policy values kept in each region's `metadata`. The storefront renders
 * the shipping/returns pages and structured data from these keys, and merchants
 * can change them in Settings → Regions → Metadata.
 */
export type RegionStorePolicies = {
  return_window_days: number;
  free_returns: boolean;
  shipping_rate: number;
  handling_days_min: number;
  handling_days_max: number;
  transit_days_min: number;
  transit_days_max: number;
};

/**
 * The domain's policies, as the shop states them: 14 days to withdraw (CGV),
 * return costs paid by the customer, one bottle shipped for the smallest
 * carton's price, prepared in 1 to 2 working days and carried in 2 to 4
 * ("3 à 6 jours ouvrés"). Keep in step with the storefront's `DELIVERY_DAYS`
 * (src/lib/util/shipping.ts) and the CGV.
 */
export const DEFAULT_REGION_STORE_POLICIES: RegionStorePolicies = {
  return_window_days: 14,
  free_returns: false,
  shipping_rate: shippingPrice(1),
  handling_days_min: 1,
  handling_days_max: 2,
  transit_days_min: 2,
  transit_days_max: 4,
};
