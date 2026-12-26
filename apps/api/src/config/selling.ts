export const SELL_BY = ["unit", "weight"] as const
export type SellBy = (typeof SELL_BY)[number]