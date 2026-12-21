-- CreateTable
CREATE TABLE `users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(50) NOT NULL,
    `username` VARCHAR(50) NULL,
    `password_hash` VARCHAR(255) NULL,
    `pname` VARCHAR(50) NOT NULL DEFAULT '',
    `fname` VARCHAR(100) NOT NULL DEFAULT '',
    `lname` VARCHAR(100) NOT NULL DEFAULT '',
    `licenseno` VARCHAR(50) NOT NULL DEFAULT '',
    `active` ENUM('Y', 'N') NOT NULL DEFAULT 'Y',
    `cid` VARCHAR(13) NULL,
    `role` ENUM('admin', 'user') NOT NULL DEFAULT 'user',
    `last_login_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_code_key`(`code`),
    UNIQUE INDEX `users_username_key`(`username`),
    UNIQUE INDEX `users_cid_key`(`cid`),
    INDEX `idx_users_active_role`(`active`, `role`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sync_logs` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `triggered_by` INTEGER NULL,
    `total_fetched` INTEGER NOT NULL DEFAULT 0,
    `total_upserted` INTEGER NOT NULL DEFAULT 0,
    `status` ENUM('SUCCESS', 'FAILED') NOT NULL,
    `error_message` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `sync_logs` ADD CONSTRAINT `sync_logs_triggered_by_fkey` FOREIGN KEY (`triggered_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
