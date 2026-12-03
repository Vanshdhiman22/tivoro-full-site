CREATE TABLE `internship_applications` (
	`id` text PRIMARY KEY NOT NULL,
	`submission_id` text NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text NOT NULL,
	`college` text NOT NULL,
	`education` text NOT NULL,
	`work_mode` text NOT NULL,
	`focus` text NOT NULL,
	`portfolio` text NOT NULL,
	`note` text NOT NULL,
	`status` text NOT NULL,
	`created_at` text NOT NULL,
	`payload_hash` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `internship_submission_unique` ON `internship_applications` (`submission_id`);--> statement-breakpoint
CREATE INDEX `internship_created_index` ON `internship_applications` (`created_at`);--> statement-breakpoint
CREATE INDEX `internship_status_index` ON `internship_applications` (`status`);