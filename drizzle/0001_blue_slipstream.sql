ALTER TABLE "articles" ADD COLUMN "is_short" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "feeds" ADD COLUMN "feed_type" varchar(32) DEFAULT 'rss' NOT NULL;--> statement-breakpoint
ALTER TABLE "user_prefs" ADD COLUMN "hide_shorts" boolean DEFAULT true NOT NULL;--> statement-breakpoint
CREATE INDEX "articles_is_short_idx" ON "articles" USING btree ("is_short");