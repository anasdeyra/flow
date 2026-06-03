CREATE TABLE `user_ai_config` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`provider` text NOT NULL,
	`encrypted_key` text,
	`lm_studio_url` text,
	`model` text,
	`updated_at` integer,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_ai_config_user_id_unique` ON `user_ai_config` (`user_id`);--> statement-breakpoint
ALTER TABLE `users` ADD `role` text;