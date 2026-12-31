CREATE TABLE "course_interactive_completions" (
	"user_id" text NOT NULL,
	"lesson_id" integer NOT NULL,
	"answers" jsonb NOT NULL,
	"grading" jsonb NOT NULL,
	"score_correct" integer NOT NULL,
	"score_total" integer NOT NULL,
	"coins_awarded" integer DEFAULT 0 NOT NULL,
	"client_token" text NOT NULL,
	"completed_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "course_interactive_completions_user_id_lesson_id_pk" PRIMARY KEY("user_id","lesson_id"),
	CONSTRAINT "uq_course_interactive_completions_token" UNIQUE("user_id","client_token"),
	CONSTRAINT "chk_course_interactive_completions_scores" CHECK ("course_interactive_completions"."score_correct" >= 0 AND "course_interactive_completions"."score_total" > 0 AND "course_interactive_completions"."score_correct" <= "course_interactive_completions"."score_total" AND "course_interactive_completions"."coins_awarded" >= 0)
);
--> statement-breakpoint
CREATE TABLE "course_interactive_payloads" (
	"lesson_id" integer PRIMARY KEY NOT NULL,
	"payload" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "course_interactive_completions" ADD CONSTRAINT "course_interactive_completions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "course_interactive_completions" ADD CONSTRAINT "course_interactive_completions_lesson_id_course_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."course_lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_interactive_payloads" ADD CONSTRAINT "course_interactive_payloads_lesson_id_course_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."course_lessons"("id") ON DELETE cascade ON UPDATE no action;