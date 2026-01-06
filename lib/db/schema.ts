import {
  boolean,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core"

export const folders = pgTable("folders", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  icon: varchar("icon", { length: 64 }),
  color: varchar("color", { length: 32 }),
  position: integer("position").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const feeds = pgTable(
  "feeds",
  {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    url: text("url").notNull().unique(),
    siteUrl: text("site_url"),
    description: text("description"),
    faviconUrl: text("favicon_url"),
    feedType: varchar("feed_type", { length: 32 }).notNull().default("rss"),
    folderId: integer("folder_id").references(() => folders.id, {
      onDelete: "set null",
    }),
    lastFetchedAt: timestamp("last_fetched_at"),
    errorCount: integer("error_count").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [index("feeds_folder_id_idx").on(table.folderId)]
)

export const articles = pgTable(
  "articles",
  {
    id: serial("id").primaryKey(),
    feedId: integer("feed_id")
      .notNull()
      .references(() => feeds.id, { onDelete: "cascade" }),
    guid: text("guid").notNull(),
    title: varchar("title", { length: 512 }).notNull(),
    url: text("url").notNull(),
    author: varchar("author", { length: 255 }),
    summary: text("summary"),
    content: text("content"),
    imageUrl: text("image_url"),
    publishedAt: timestamp("published_at"),
    isRead: boolean("is_read").notNull().default(false),
    isStarred: boolean("is_starred").notNull().default(false),
    isReadLater: boolean("is_read_later").notNull().default(false),
    isShort: boolean("is_short").notNull().default(false),
    readAt: timestamp("read_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("articles_feed_id_idx").on(table.feedId),
    index("articles_guid_idx").on(table.guid),
    index("articles_is_read_idx").on(table.isRead),
    index("articles_is_starred_idx").on(table.isStarred),
    index("articles_is_read_later_idx").on(table.isReadLater),
    index("articles_published_at_idx").on(table.publishedAt),
    index("articles_is_short_idx").on(table.isShort),
  ]
)

export const userPrefs = pgTable("user_prefs", {
  id: serial("id").primaryKey(),
  theme: varchar("theme", { length: 32 }).notNull().default("dark"),
  defaultView: varchar("default_view", { length: 32 }).notNull().default("inbox"),
  readingView: varchar("reading_view", { length: 32 }).notNull().default("panel"),
  hideShorts: boolean("hide_shorts").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export type Folder = typeof folders.$inferSelect
export type NewFolder = typeof folders.$inferInsert

export type Feed = typeof feeds.$inferSelect
export type NewFeed = typeof feeds.$inferInsert

export type Article = typeof articles.$inferSelect
export type NewArticle = typeof articles.$inferInsert

export type UserPrefs = typeof userPrefs.$inferSelect
export type NewUserPrefs = typeof userPrefs.$inferInsert
