CREATE TABLE `user_media_stat` (
	`user_id` text NOT NULL,
	`media_slug` text NOT NULL,
	`listen_seconds` integer DEFAULT 0 NOT NULL,
	`download_count` integer DEFAULT 0 NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	PRIMARY KEY(`user_id`, `media_slug`),
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_user_media_stat_media` ON `user_media_stat` (`media_slug`);