ALTER TABLE `track_comment` RENAME TO `media_comment`;--> statement-breakpoint
ALTER TABLE `track_favourite` RENAME TO `media_favourite`;--> statement-breakpoint
ALTER TABLE `track_stat` RENAME TO `media_stat`;--> statement-breakpoint
ALTER TABLE `media_comment` RENAME COLUMN "track_slug" TO "media_slug";--> statement-breakpoint
ALTER TABLE `media_favourite` RENAME COLUMN "item_slug" TO "media_slug";--> statement-breakpoint
ALTER TABLE `media_stat` RENAME COLUMN "track_slug" TO "media_slug";--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_media_comment` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`media_slug` text NOT NULL,
	`body` text NOT NULL,
	`timestamp_seconds` integer,
	`status` text DEFAULT 'approved' NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_media_comment`("id", "user_id", "media_slug", "body", "timestamp_seconds", "status", "created_at", "updated_at") SELECT "id", "user_id", "media_slug", "body", "timestamp_seconds", "status", "created_at", "updated_at" FROM `media_comment`;--> statement-breakpoint
DROP TABLE `media_comment`;--> statement-breakpoint
ALTER TABLE `__new_media_comment` RENAME TO `media_comment`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `idx_comment_user` ON `media_comment` (`user_id`);--> statement-breakpoint
CREATE INDEX `idx_comment_media_status` ON `media_comment` (`media_slug`,`status`,`timestamp_seconds`);--> statement-breakpoint
CREATE TABLE `__new_media_favourite` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`media_slug` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_media_favourite`("id", "user_id", "media_slug", "created_at") SELECT "id", "user_id", "media_slug", "created_at" FROM `media_favourite`;--> statement-breakpoint
DROP TABLE `media_favourite`;--> statement-breakpoint
ALTER TABLE `__new_media_favourite` RENAME TO `media_favourite`;--> statement-breakpoint
CREATE INDEX `idx_favourite_media` ON `media_favourite` (`media_slug`);--> statement-breakpoint
CREATE INDEX `idx_favourite_user` ON `media_favourite` (`user_id`);