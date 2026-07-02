CREATE TABLE "notes" (
	"id" serial PRIMARY KEY NOT NULL,
	"content" text NOT NULL,
	"vector" vector(3072) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now()
);
