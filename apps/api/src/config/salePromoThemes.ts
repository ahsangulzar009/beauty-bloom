
export const SALE_PROMO_KINDS=[
  "winter_sale", "mega_sale", "promo_sale"
] as const

export type SalePromoKind = (typeof SALE_PROMO_KINDS)[number]