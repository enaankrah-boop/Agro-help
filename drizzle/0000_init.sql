CREATE TABLE "check_ins" (
	"id" serial PRIMARY KEY NOT NULL,
	"farmer_id" uuid NOT NULL,
	"enterprise_id" text NOT NULL,
	"progress" text,
	"useful" text,
	"notes" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"farmer_id" uuid NOT NULL,
	"type" text NOT NULL,
	"enterprise_id" text,
	"payload" jsonb,
	"catalogue_version" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "farmers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lang" text DEFAULT 'en' NOT NULL,
	"location_text" text,
	"zone" text,
	"land" text,
	"water" text,
	"budget" text,
	"goal" text,
	"current_crops" text,
	"provenance" jsonb,
	"detailed" boolean DEFAULT false NOT NULL,
	"consent_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "plans" (
	"id" serial PRIMARY KEY NOT NULL,
	"farmer_id" uuid NOT NULL,
	"enterprise_id" text NOT NULL,
	"confidence" text,
	"steps" jsonb,
	"saved_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "check_ins" ADD CONSTRAINT "check_ins_farmer_id_farmers_id_fk" FOREIGN KEY ("farmer_id") REFERENCES "public"."farmers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_farmer_id_farmers_id_fk" FOREIGN KEY ("farmer_id") REFERENCES "public"."farmers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plans" ADD CONSTRAINT "plans_farmer_id_farmers_id_fk" FOREIGN KEY ("farmer_id") REFERENCES "public"."farmers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "check_ins_farmer_enterprise_uq" ON "check_ins" USING btree ("farmer_id","enterprise_id");--> statement-breakpoint
CREATE INDEX "events_type_created_idx" ON "events" USING btree ("type","created_at");--> statement-breakpoint
CREATE INDEX "events_farmer_idx" ON "events" USING btree ("farmer_id");--> statement-breakpoint
CREATE UNIQUE INDEX "plans_farmer_enterprise_uq" ON "plans" USING btree ("farmer_id","enterprise_id");