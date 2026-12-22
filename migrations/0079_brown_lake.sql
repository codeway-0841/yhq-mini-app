CREATE TABLE "course_entitlements" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"course_id" integer NOT NULL,
	"source" text NOT NULL,
	"order_id" text,
	"granted_at" timestamp DEFAULT now() NOT NULL,
	"expires_at" timestamp,
	CONSTRAINT "uq_course_entitlements_user_course" UNIQUE("user_id","course_id"),
	CONSTRAINT "chk_course_entitlements_source" CHECK ("course_entitlements"."source" IN ('click','payme','stars','google_play','promo','admin'))
);
--> statement-breakpoint
CREATE TABLE "course_lesson_progress" (
	"user_id" text NOT NULL,
	"lesson_id" integer NOT NULL,
	"watched_sec" integer DEFAULT 0 NOT NULL,
	"completed_at" timestamp,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "course_lesson_progress_user_id_lesson_id_pk" PRIMARY KEY("user_id","lesson_id"),
	CONSTRAINT "chk_course_lesson_progress_watched_nonneg" CHECK ("course_lesson_progress"."watched_sec" >= 0)
);
--> statement-breakpoint
CREATE TABLE "course_lessons" (
	"id" serial PRIMARY KEY NOT NULL,
	"module_id" integer NOT NULL,
	"title_uz" text NOT NULL,
	"title_ru" text NOT NULL,
	"lesson_type" text NOT NULL,
	"is_free_preview" boolean DEFAULT false NOT NULL,
	"duration_sec" integer DEFAULT 0 NOT NULL,
	"video_provider" text,
	"video_provider_id" text,
	"interactive_ref" text,
	"quiz_topic_id" integer,
	"live_room_id" integer,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "chk_course_lessons_type" CHECK ("course_lessons"."lesson_type" IN ('video','interactive','quiz','live_replay')),
	CONSTRAINT "chk_course_lessons_duration_nonneg" CHECK ("course_lessons"."duration_sec" >= 0),
	CONSTRAINT "chk_course_lessons_video_provider" CHECK ("course_lessons"."video_provider" IS NULL OR "course_lessons"."video_provider" IN ('bunny','cloudflare','r2'))
);
--> statement-breakpoint
CREATE TABLE "course_modules" (
	"id" serial PRIMARY KEY NOT NULL,
	"course_id" integer NOT NULL,
	"title_uz" text NOT NULL,
	"title_ru" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "courses" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"subject_id" text,
	"title_uz" text NOT NULL,
	"title_ru" text NOT NULL,
	"subtitle_uz" text DEFAULT '' NOT NULL,
	"subtitle_ru" text DEFAULT '' NOT NULL,
	"cover_url" text,
	"instructor_name" text DEFAULT '' NOT NULL,
	"access_mode" text DEFAULT 'free' NOT NULL,
	"price_uzs" integer DEFAULT 0 NOT NULL,
	"price_stars" integer DEFAULT 0 NOT NULL,
	"google_play_product_id" text,
	"status" text DEFAULT 'draft' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "uq_courses_slug" UNIQUE("slug"),
	CONSTRAINT "chk_courses_access_mode" CHECK ("courses"."access_mode" IN ('free','pro','paid','pro_or_paid')),
	CONSTRAINT "chk_courses_status" CHECK ("courses"."status" IN ('draft','published')),
	CONSTRAINT "chk_courses_price_uzs_nonneg" CHECK ("courses"."price_uzs" >= 0),
	CONSTRAINT "chk_courses_price_stars_nonneg" CHECK ("courses"."price_stars" >= 0)
);
--> statement-breakpoint
ALTER TABLE "course_entitlements" ADD CONSTRAINT "course_entitlements_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "course_entitlements" ADD CONSTRAINT "course_entitlements_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_lesson_progress" ADD CONSTRAINT "course_lesson_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "course_lesson_progress" ADD CONSTRAINT "course_lesson_progress_lesson_id_course_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."course_lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_lessons" ADD CONSTRAINT "course_lessons_module_id_course_modules_id_fk" FOREIGN KEY ("module_id") REFERENCES "public"."course_modules"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_lessons" ADD CONSTRAINT "course_lessons_live_room_id_live_rooms_id_fk" FOREIGN KEY ("live_room_id") REFERENCES "public"."live_rooms"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_modules" ADD CONSTRAINT "course_modules_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_course_entitlements_user" ON "course_entitlements" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_course_lesson_progress_user" ON "course_lesson_progress" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_course_lessons_module_sort" ON "course_lessons" USING btree ("module_id","sort_order");--> statement-breakpoint
CREATE INDEX "idx_course_modules_course_sort" ON "course_modules" USING btree ("course_id","sort_order");--> statement-breakpoint
CREATE INDEX "idx_courses_status_sort" ON "courses" USING btree ("status","sort_order");--> statement-breakpoint
CREATE INDEX "idx_courses_subject" ON "courses" USING btree ("subject_id");