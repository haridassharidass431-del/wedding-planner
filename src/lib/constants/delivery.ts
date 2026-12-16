/**
 * Future Delivery Partner Portal Extension Contract (Deferred for Phase 2+).
 * Per HAVENTRA architecture guidelines, the full delivery application is NOT
 * enabled in the initial release, but roles and interfaces remain cleanly extensible.
 */
export type FutureDeliveryStatus =
  | "unassigned"
  | "assigned"
  | "picked_up"
  | "in_transit"
  | "delivered";

export interface FutureDeliveryModuleConfig {
  enabled: boolean;
  routePrefix: "/delivery";
  plannedFeatures: readonly string[];
}

export const FUTURE_DELIVERY_MODULE: FutureDeliveryModuleConfig = {
  enabled: false,
  routePrefix: "/delivery",
  plannedFeatures: [
    "delivery_partner_registration",
    "task_assignment",
    "pickup_dropoff_tracking",
    "delivery_status_updates",
    "delivery_earnings_ledger",
  ],
} as const;
