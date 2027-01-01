CREATE EXTENSION IF NOT EXISTS pg_trgm;
--> statement-breakpoint
CREATE TABLE "hotel" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"address" text NOT NULL,
	"location" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "hotel_name_trgm_idx" ON "hotel" USING gin ("name" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "hotel_location_trgm_idx" ON "hotel" USING gin ("location" gin_trgm_ops);