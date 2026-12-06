CREATE TABLE "store_account_profiles" (
	"user_id" uuid PRIMARY KEY,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "store_wallet_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"amount_halalas" integer NOT NULL,
	"source" text NOT NULL,
	"reference" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "store_wallet_entries_source_reference" UNIQUE("source","reference"),
	CONSTRAINT "store_wallet_entries_amount" CHECK ("amount_halalas" > 0 AND "kind" IN ('topup', 'spend') AND length("source") > 0 AND length("reference") > 0)
);
--> statement-breakpoint
CREATE INDEX "store_wallet_entries_owner_date" ON "store_wallet_entries" ("user_id","created_at","id");