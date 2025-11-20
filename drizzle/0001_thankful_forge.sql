CREATE TABLE `store_settings` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`bank_name` text,
	`account_number` text,
	`account_name` text,
	`phone` text,
	`email` text,
	`updated_at` text NOT NULL
);
