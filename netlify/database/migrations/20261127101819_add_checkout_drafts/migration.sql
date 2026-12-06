CREATE TABLE "store_checkout_drafts" (
	"session_id" uuid PRIMARY KEY,
	"details" jsonb NOT NULL
);
