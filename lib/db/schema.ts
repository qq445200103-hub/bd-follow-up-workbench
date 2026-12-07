import { boolean, integer, pgTable, primaryKey, text } from "drizzle-orm/pg-core"

const now = () => new Date().toISOString()

export const products = pgTable("products", {
  id: text("id").primaryKey(), merchantName: text("merchant_name").notNull(), brand: text("brand").notNull(),
  productName: text("product_name").notNull(), category: text("category").notNull(), salePrice: integer("sale_price"),
  commissionRate: integer("commission_rate").notNull().default(0), negotiableCommission: boolean("negotiable_commission").notNull().default(false),
  stock: integer("stock"), shipFrom: text("ship_from"), shippingProvider: text("shipping_provider"), sellingPoints: text("selling_points"),
  recommendedCreatorTypes: text("recommended_creator_types"), productUrl: text("product_url"), status: text("status").notNull().default("active"),
  createdAt: text("created_at").notNull().$defaultFn(now), updatedAt: text("updated_at").notNull().$defaultFn(now),
})

export const creators = pgTable("creators", {
  id: text("id").primaryKey(), name: text("name").notNull(), douyinId: text("douyin_id").unique(), profileUrl: text("profile_url"),
  category: text("category"), followers: integer("followers"), views30d: integer("views_30d"), gmv30dMin: integer("gmv_30d_min"),
  gmv30dMax: integer("gmv_30d_max"), videoProductCount: integer("video_product_count"), liveProductCount: integer("live_product_count"),
  showcaseProductCount: integer("showcase_product_count"), primarySalesChannel: text("primary_sales_channel").notNull().default("unknown"),
  contactInfo: text("contact_info"), agency: text("agency"), aiFitScore: integer("ai_fit_score"),
  grade: text("grade").notNull().default("unrated"), gradeReason: text("grade_reason"), status: text("status").notNull().default("target"), lastContactAt: text("last_contact_at"),
  nextFollowupAt: text("next_followup_at"), notes: text("notes"), createdAt: text("created_at").notNull().$defaultFn(now),
  updatedAt: text("updated_at").notNull().$defaultFn(now),
})

export const creatorProductMatches = pgTable("creator_product_matches", {
  creatorId: text("creator_id").notNull().references(() => creators.id, { onDelete: "cascade" }),
  productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  fitScore: integer("fit_score"), priority: integer("priority").notNull().default(0), reason: text("reason"),
  status: text("status").notNull().default("suggested"), createdAt: text("created_at").notNull().$defaultFn(now),
  updatedAt: text("updated_at").notNull().$defaultFn(now),
}, (table) => [primaryKey({ columns: [table.creatorId, table.productId] })])

export const interactions = pgTable("interactions", {
  id: text("id").primaryKey(), creatorId: text("creator_id").notNull(), channel: text("channel").notNull(),
  direction: text("direction").notNull(), content: text("content").notNull(), contactedAt: text("contacted_at").notNull(),
  result: text("result"), nextAction: text("next_action"), createdAt: text("created_at").notNull().$defaultFn(now),
})

export const tasks = pgTable("tasks", {
  id: text("id").primaryKey(), creatorId: text("creator_id"), title: text("title").notNull(), body: text("body"),
  dueDate: text("due_date"), completed: boolean("completed").notNull().default(false), completedAt: text("completed_at"),
  createdAt: text("created_at").notNull().$defaultFn(now), source: text("source").notNull().default("manual"), owner: text("owner"),
})

export type Product = typeof products.$inferSelect
export type Creator = typeof creators.$inferSelect
export type CreatorProductMatch = typeof creatorProductMatches.$inferSelect
export type Interaction = typeof interactions.$inferSelect
export type Task = typeof tasks.$inferSelect
