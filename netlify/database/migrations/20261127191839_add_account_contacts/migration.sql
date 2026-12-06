CREATE TABLE "store_account_contacts" (
	"phone" text PRIMARY KEY,
	"email" text NOT NULL UNIQUE,
	"user_id" uuid UNIQUE,
	CONSTRAINT "store_account_contacts_sa_mobile" CHECK ("phone" ~ '^[+]9665[0-9]{8}$')
);
