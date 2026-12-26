import { EMPLOYEE_ROLES, ROLES } from "@/config/roles.js";
import { sql } from "drizzle-orm";
import { AnyPgColumn, boolean, char, check, index, integer, jsonb, pgTable, primaryKey, text, timestamp, unique, uniqueIndex, uuid, varchar } from "drizzle-orm/pg-core";
import { AUTH_PROVIDERS, GENDERS } from "./vocab.js";
import { at, citext, createdAt, id, legacyId, oneOf, timestamps } from "./column.js";
import e from "cors";


export const users = pgTable(
  "users",
  {
    id: id(),
    legacyId: legacyId(),
    name: text().notNull().default(""),
    firstName: text().notNull().default(""),
    lastName: text().notNull().default(""),
    email: citext().notNull().unique(),
    phone: text().notNull().default(""),
    dateOfBirth: timestamp({ withTimezone: true }),
    gender: text().notNull().default(""),
    bio: varchar({ length: 500 }).notNull().default(""),
    password: text().notNull(),
    avatar: text().notNull().default(""),
    role: text().notNull().default(""),
    employeeRole: text(),
    isOAuthUser: boolean().notNull().default(false),
    authProvider: text().notNull().default("local"),
    authUid: text(),
    hasSetPassword: boolean().notNull().default(true),
    resetPasswordToken: text(),
    resetPasswordExpire: at(),
    resetPasswordAttempts: integer().notNull().default(0),

    emailVerified: boolean().notNull().default(false),
    emailVerifiedAt: at(),
    emailVerifyToken: text(),
    emailVerifyExpire: at(),
    emailVerifyAttempts: integer().notNull().default(0),
    emailVerifySentAt: at(),
    cartUpdatedAt: at(),
    ...timestamps()
  },
  (t) => [
    index().on(t.role),
    index().on(t.createdAt.desc()),
    index().on(t.cartUpdatedAt),
    check("users_email_lowercase", sql`${t.email} = lower(${t.email})`),
    check("users_role_check", oneOf(t.role, ROLES)),
    check("users_employee_role_check", oneOf(t.employeeRole, EMPLOYEE_ROLES)),
    check("users_gender_check", oneOf(t.gender, GENDERS)),
    check("users_auth_provider_check", oneOf(t.authProvider, AUTH_PROVIDERS)),
  ]
)

export const userAddresses = pgTable(
  "user_addresses",
  {
    id: id(),
    legacyId: legacyId(),
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    firstName: text().notNull(),
    lastName: text().notNull(),
    phoneNumber: text().notNull().default(""),
    emailAddress: text(),
    country: text().notNull(),
    city: text().notNull(),
    state: text().notNull(),
    zipCode: text().notNull(),
    apartment: text(),
    deliveryTime: text(),
    shipmentTime: text(),
    addressType: text(),
    isDefault: boolean().notNull().default(false),
    createdAt: createdAt()
  },
  (t) => [
    index().on(t.userId),
    uniqueIndex("user_addresses_one_default_idx").on(t.userId).where(sql`${t.isDefault}`)
  ]
)

export const cartItems = pgTable(
  "cart_items",
  {
    id: id(),
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    productId: uuid().notNull().references((): AnyPgColumn => products.id, { onDelete: "cascade" }),
    colorId: uuid().references((): AnyPgColumn => colors.id, { onDelete: "set null" }),
    sizeId: uuid().references((): AnyPgColumn => sizes.id, { onDelete: "set null" }),
    quantity: integer().notNull(),
    weightGrams: integer().notNull().default(0),
    size: text().notNull().default(""),
    createdAt: createdAt()
  },
  (t) => [
    unique("cart_items_line_unique").on(t.userId, t.productId, t.weightGrams, t.size)
  ]
)

export const wishListItems = pgTable(
  "wishlist_items",
  {
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    productId: uuid().notNull().references((): AnyPgColumn => products.id, { onDelete: "cascade" }),
    createdAt: createdAt()
  },
  (t) => [primaryKey({ columns: [t.userId, t.productId] })]
)

export interface LoginSession {
  device?: string
  ip?: string
  lastActive: string
  isCurrentSession: boolean
}
export const accountSettings = pgTable(
  "account_settings",
  {
    id: id(),
    legacyId: legacyId(),
    userId: uuid().notNull().unique().references(() => users.id, { onDelete: "cascade" }),
    profileBio: text().notNull().default(""),
    profilePhone: text().notNull().default(""),
    profileJobTitle: text().notNull().default(""),
    profileOrganization: text().notNull().default(""),
    profileLocation: text().notNull().default(""),
    twoFactorEnabled: boolean().notNull().default(false),
    loginSessions: jsonb().$type<LoginSession[]>().notNull().default([]),
    allowedIps: text().array().notNull().default(sql`'{}'`),
    emailAlerts: boolean().notNull().default(true),
    securityAlerts: boolean().notNull().default(true),
    marketingEmails: boolean().notNull().default(false),
    ...timestamps()
  }
)