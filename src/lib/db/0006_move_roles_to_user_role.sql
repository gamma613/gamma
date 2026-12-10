CREATE TABLE IF NOT EXISTS `user_role` (
	`user_id` text NOT NULL,
	`role` text NOT NULL,
	PRIMARY KEY(`user_id`, `role`),
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `user_role_role_idx` ON `user_role` (`role`);
--> statement-breakpoint
INSERT OR IGNORE INTO `user_role` (`user_id`, `role`)
SELECT `id`, `role` FROM `user` WHERE `role` = 'admin';
--> statement-breakpoint
ALTER TABLE `user` DROP COLUMN `role`;
