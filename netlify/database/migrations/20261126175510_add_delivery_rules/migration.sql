CREATE TABLE "store_delivery_rules" (
	"city_id" integer PRIMARY KEY,
	"cutoff_minute" integer NOT NULL,
	"order_days" jsonb NOT NULL,
	"delivery_days" jsonb NOT NULL,
	"closed_dates" jsonb DEFAULT '[]' NOT NULL,
	"products" jsonb NOT NULL,
	CONSTRAINT "store_delivery_rules_cutoff" CHECK ("cutoff_minute" BETWEEN 1 AND 1440)
);
