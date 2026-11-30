export const MIGRATIONS: readonly (readonly string[])[] = [
  [
    "CREATE TABLE `card_states` (\n\t`card_id` text PRIMARY KEY NOT NULL,\n\t`due` integer NOT NULL,\n\t`stability` real NOT NULL,\n\t`difficulty` real NOT NULL,\n\t`state` integer NOT NULL,\n\t`reps` integer NOT NULL,\n\t`lapses` integer NOT NULL,\n\t`scheduled_days` integer NOT NULL,\n\t`last_review` integer,\n\t`is_active` integer DEFAULT 0 NOT NULL,\n\t`importance` integer DEFAULT 2 NOT NULL,\n\t`retained_until` integer,\n\tFOREIGN KEY (`card_id`) REFERENCES `cards`(`id`) ON UPDATE no action ON DELETE no action\n);",
    "CREATE INDEX `idx_states_active_due` ON `card_states` (`is_active`,`due`,`card_id`,`importance`,`stability`,`last_review`);",
    "CREATE INDEX `idx_states_active_retained` ON `card_states` (`is_active`,`retained_until`);",
    "CREATE TABLE `cards` (\n\t`id` text PRIMARY KEY NOT NULL,\n\t`collection_id` text NOT NULL,\n\t`front` text NOT NULL,\n\t`back` text NOT NULL,\n\t`tags` text NOT NULL,\n\t`importance` integer NOT NULL,\n\t`status` text NOT NULL,\n\t`created_at` integer NOT NULL,\n\t`updated_at` integer NOT NULL,\n\t`deleted_at` integer\n);",
    "CREATE INDEX `idx_cards_collection` ON `cards` (`collection_id`);",
    "CREATE TABLE `outbox` (\n\t`seq` integer PRIMARY KEY AUTOINCREMENT NOT NULL,\n\t`id` text NOT NULL,\n\t`entity` text NOT NULL,\n\t`entity_id` text NOT NULL,\n\t`op` text NOT NULL,\n\t`payload` text NOT NULL,\n\t`created_at` integer NOT NULL\n);",
    "CREATE UNIQUE INDEX `outbox_id_unique` ON `outbox` (`id`);",
    "CREATE TABLE `review_logs` (\n\t`id` text PRIMARY KEY NOT NULL,\n\t`card_id` text NOT NULL,\n\t`at` integer NOT NULL,\n\t`rating` integer NOT NULL,\n\t`retention` real,\n\t`kind` text DEFAULT 'review' NOT NULL\n);",
    "CREATE INDEX `idx_review_logs_card` ON `review_logs` (`card_id`,`at`);"
  ],
  [
    "CREATE TABLE `collections` (\n\t`id` text PRIMARY KEY NOT NULL,\n\t`name` text NOT NULL,\n\t`icon` text NOT NULL,\n\t`tone` text NOT NULL,\n\t`exam_day` text,\n\t`created_at` integer NOT NULL,\n\t`updated_at` integer NOT NULL,\n\t`deleted_at` integer\n);"
  ],
  [
    "DROP INDEX `idx_states_active_due`;",
    "ALTER TABLE `card_states` ADD `collection_id` text;",
    "UPDATE `card_states` SET `collection_id` = (SELECT `collection_id` FROM `cards` WHERE `cards`.`id` = `card_states`.`card_id`);",
    "CREATE INDEX `idx_states_collection` ON `card_states` (`is_active`,`collection_id`,`retained_until`);",
    "CREATE INDEX `idx_states_active_due` ON `card_states` (`is_active`,`due`,`card_id`,`importance`,`collection_id`,`stability`,`last_review`);"
  ],
  [
    "DROP INDEX `idx_cards_collection`;",
    "CREATE INDEX `idx_cards_collection` ON `cards` (`collection_id`,`deleted_at`,`created_at`);"
  ],
  [
    "CREATE TABLE `settings` (\n\t`id` text PRIMARY KEY NOT NULL,\n\t`daily_minutes` integer NOT NULL,\n\t`off_weekdays` text NOT NULL,\n\t`goal_text` text NOT NULL,\n\t`updated_at` integer NOT NULL\n);"
  ],
  [
    "ALTER TABLE `settings` ADD `new_cards_per_day` integer DEFAULT 5 NOT NULL;",
    "ALTER TABLE `settings` ADD `theme` text DEFAULT 'auto' NOT NULL;"
  ],
  [
    "ALTER TABLE `settings` ADD `avatar_seed` text DEFAULT '' NOT NULL;",
    "ALTER TABLE `settings` ADD `glass_nav` integer DEFAULT 0 NOT NULL;"
  ],
  [
    "SELECT 1;"
  ],
  [
    "ALTER TABLE `cards` ADD `front_doc` text;",
    "ALTER TABLE `cards` ADD `back_doc` text;",
    "ALTER TABLE `cards` ADD `kind` text DEFAULT 'basic' NOT NULL;",
    "ALTER TABLE `cards` ADD `direction` text DEFAULT 'forward' NOT NULL;",
    "ALTER TABLE `cards` ADD `pair_id` text;"
  ],
  [
    "CREATE INDEX `idx_cards_pair` ON `cards` (`pair_id`);"
  ],
  [
    "CREATE TABLE `media` (\n\t`id` text PRIMARY KEY NOT NULL,\n\t`kind` text NOT NULL,\n\t`mime` text NOT NULL,\n\t`local_path` text NOT NULL,\n\t`byte_size` integer NOT NULL,\n\t`uploaded_at` integer,\n\t`created_at` integer NOT NULL\n);"
  ],
  [
    "CREATE TABLE `study_days` (\n\t`day` text PRIMARY KEY NOT NULL,\n\t`planned_ids` text NOT NULL,\n\t`created_at` integer NOT NULL\n);"
  ]
];
