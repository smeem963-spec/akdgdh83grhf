CREATE TABLE "store_registration_demos" (
	"visitor_id" uuid PRIMARY KEY,
	"started_at" timestamp with time zone NOT NULL,
	"issued_at" timestamp with time zone NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"resends" integer DEFAULT 0 NOT NULL,
	"session_expires_at" timestamp with time zone
);
