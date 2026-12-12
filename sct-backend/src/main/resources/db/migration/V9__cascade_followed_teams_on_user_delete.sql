
ALTER TABLE user_followed_team
    DROP CONSTRAINT user_followed_team_user_id_fkey,
    ADD CONSTRAINT user_followed_team_user_id_fkey
        FOREIGN KEY (user_id) REFERENCES app_user(id) ON DELETE CASCADE;