CREATE INDEX `bank_accounts_user_created_idx` ON `bank_accounts` (`user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `categories_user_name_idx` ON `categories` (`user_id`,`name`);--> statement-breakpoint
CREATE INDEX `transactions_user_date_idx` ON `transactions` (`user_id`,`transaction_date`);--> statement-breakpoint
CREATE INDEX `transactions_user_amount_idx` ON `transactions` (`user_id`,`amount_in_default_currency`);