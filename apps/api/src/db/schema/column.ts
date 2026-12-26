import { type SQL, sql } from "drizzle-orm";;
import { AnyPgColumn, char, customType, integer, numeric, timestamp, uuid } from "drizzle-orm/pg-core";


export const id = () => uuid().primaryKey().default(sql`uuidv7()`)
export const legacyId = () => char({ length: 24 }).unique()
export const at = () => timestamp({ withTimezone: true })
export const createdAt = () => at().notNull().defaultNow()
export const timestamps = () => ({
  createdAt: createdAt(),
  updatedAt: at().notNull().defaultNow().$onUpdate(() => new Date())
})
export const money = () => numeric({ precision: 12, scale: 2, mode: "number" })
export const units = () => numeric({ precision: 14, scale: 4, mode: "number" })
export const percent = () => numeric({ precision: 5, scale: 2, mode: "number" })
export const score = () => numeric({ precision: 3, scale: 2, mode: "number" })
export const sortOrder = () => integer("sort_order").notNull().default(0)
export const citext = customType<{ data: string }>({
  dataType: () => "citext"
})
export const tsvector = customType<{ data: string }>({
  dataType: () => "tsvector"
})
export const oneOf = (column: AnyPgColumn, values: readonly string[]) => {
  const list = values.map((v) => `'${v.replaceAll("'", "''")}'`).join(", ")
  return sql`${column} in (${sql.raw(list)})`;
}
export function between(column: AnyPgColumn, low: number, high: number): SQL {
  return sql`${column} between ${sql.raw(String(low))} and ${sql.raw(String(high))}`;
}
export function atLeast(column: AnyPgColumn, low: number): SQL {
  return sql`${column} >= ${sql.raw(String(low))}`;
}