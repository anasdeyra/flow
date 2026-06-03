CREATE TABLE `issue_git_links` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`linear_issue_id` text NOT NULL,
	`gitlab_project_id` integer NOT NULL,
	`gitlab_mr_iid` integer NOT NULL,
	`branch_name` text NOT NULL,
	`created_at` integer,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
ALTER TABLE `user_ai_config` ADD `enabled` integer DEFAULT false NOT NULL;