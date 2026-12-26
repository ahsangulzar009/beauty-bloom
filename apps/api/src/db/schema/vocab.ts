



export const ORDER_STATUSES = [
  "pending", "confirmed", "packing", "packed", "delivering", "delivered", "completed", "cancelled", "returned"
] as const

export const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded", "cod_collected"] as const
export const PAYMENT_METHODS = ["stripe", "cod"] as const
export const REFUND_STATUSES = ["pending", "issued", "failed"] as const
export const REFUND_REASONS = ["cancelled", "returned", "manual"] as const
export const QC_STATUSES = ["unneeded", "pending", "restocked"] as const
export const CANCELLED_STAGES = ["", "before_confirmation", "after_confirmation"] as const;

export const TRANSACTION_KINDS = ["payment", "refund"] as const;
export const TRANSACTION_METHODS = ["stripe", "cod", "manual"] as const;
export const TRANSACTION_STATUSES = ["collected", "submitted", "received", "refunded"] as const;

export const RETURN_STATUSES = ["pending", "approved", "rejected"] as const;
export const STRIPE_EVENT_STATUSES = ["pending", "processed", "failed"] as const;
export const STOCK_ALERT_TRIGGERS = ["schedule", "order", "manual"] as const;

export const PURCHASE_STATUSES = ["requisition", "approved", "rejected", "purchased", "received", "cancelled"] as const;
export const PURCHASE_SOURCES = ["local", "wholesale-market", "farm-direct", "import", "other"] as const;
export const PURCHASE_SUPPLIER_KINDS = ["supplier", "seller", "named"] as const;
export const SUPPLIER_PAYMENT_SYSTEMS = ["cash", "bank-transfer", "check", "credit", "online", "other"] as const;

/* Catalogue */
export const APPROVAL_STATUSES = ["pending", "approved", "rejected"] as const;
export const APPROVAL_EVENTS = ["submitted", "pending", "approved", "rejected"] as const;
export const DISCOUNT_TYPES = ["percentage", "fixedAmount"] as const;

/* People */
export const GENDERS = ["", "female", "male", "non_binary", "prefer_not"] as const;
export const AUTH_PROVIDERS = ["local", "google", "facebook", "github", "x", "linkedin"] as const;
export const NOTIFICATION_AUDIENCES = ["customer", "admin"] as const;

export const NOTIFICATION_TYPES = [
  "order_placed",
  "order_confirmed",
  "order_packed",
  "order_shipped",
  "order_delivered",
  "order_completed",
  "order_cancelled",
  "order_returned",
  "order_refunded",
  "payment_success",
  "payment_failed",
  "account_update",
  "general",
  "offer",
  "deal",
  "announcement",
  "promotion",
  "alert",
  "admin_message",
  "abandoned_cart",
] as const;;

export const NOTIFICATION_PRIORITIES = ["low", "normal", "high", "urgent"] as const;
export const NOTIFICATION_TARGETS = ["all", "specific", "role-based"] as const;
export const SUBSCRIPTION_SOURCES = ["homepage_modal", "footer", "popup", "other"] as const;
export const SUBSCRIPTION_STATUSES = ["active", "unsubscribed"] as const;
export const CONTACT_SOURCES = ["contact", "faq"] as const
export const SELLER_LEDGER_KNDS = ["dispatch", "adjustment"] as const
export const WITHDRAWAL_METHODS = ["bank_transfer", "stripe", "cash", "stripe"] as const
export const WITHDRAWAL_STATUSES = ["pending", "approved", "rejected", "paid"] as const
export const APPS = ["web", "admin"] as const

export const HERO_IMAGE_STYLES = ["photo", "cutout", "packshot"] as const;
export const HERO_IMAGE_FOCUS = ["top", "center", "left", "right"] as const;
export const HERO_VARIANTS = ["split", "split-reverse", "ingredients", "stats"] as const;
export const HERO_BANNER_TYPES = ["advertisement", "promotional", "seasonal", "offer"] as const;
export const HOME_PROMO_SLOTS = ["editors-shortlist", "after-category"] as const;
export const HOME_PROMO_VARIANTS = ["photo-overlay", "caption-card", "framed", "plain"] as const;
export const PAGE_TYPES = ["home", "product", "blog", "category", "about", "contact"] as const;
export const LEGAL_SLUGS = ["privacy", "terms", "cookies", "shipping", "returns"] as const;
export const JOB_APPLICATION_STATUSES = ["Pending", "Reviewed", "Shortlisted", "Rejected"] as const;
export const SOCIAL_PLATFORMS = [
  "facebook",
  "instagram",
  "twitter",
  "linkedin",
  "youtube",
  "tiktok",
  "pinterest",
  "whatsapp",
  "telegram",
  "other",
] as const;
export const ICON_CATEGORIES = ["logo", "favicon", "social", "footer", "header", "other"] as const;

/* Workspace and operations */
export const FILE_ASSET_TYPES = ["folder", "image", "document", "video", "other"] as const;
export const EMAIL_LOG_STATUSES = ["queued","sent","failed","skipped"] as const;
