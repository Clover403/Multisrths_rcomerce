-- Drop transactions table
DROP TABLE IF EXISTS "transactions" CASCADE;

-- Update role 'User' to 'Pelanggan' if exists
UPDATE "roles" SET "name" = 'Pelanggan' WHERE "name" = 'User';

-- Update existing users with 'User' role email
UPDATE "users" SET "name" = 'Pelanggan Demo' WHERE "email" = 'user@multiartha.com';
