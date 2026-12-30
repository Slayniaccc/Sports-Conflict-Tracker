UPDATE app_user SET email = lower(trim(email));
ALTER TABLE app_user ADD CONSTRAINT app_user_email_tidy CHECK (email = lower(trim(email)))