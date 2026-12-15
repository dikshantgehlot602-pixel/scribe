DO $$
DECLARE
  fk_name text;
BEGIN
  SELECT tc.conname
  INTO fk_name
  FROM pg_constraint tc
  WHERE tc.conrelid = 'notes'::regclass
    AND tc.contype = 'f'
    AND tc.confrelid = 'users'::regclass
    AND pg_get_constraintdef(tc.oid) LIKE '%FOREIGN KEY (user_id) REFERENCES users(id)%'
  LIMIT 1;

  IF fk_name IS NOT NULL
     AND pg_get_constraintdef(
       (SELECT oid FROM pg_constraint WHERE conname = fk_name AND conrelid = 'notes'::regclass)
     ) NOT LIKE '%ON DELETE CASCADE%'
  THEN
    EXECUTE format('ALTER TABLE notes DROP CONSTRAINT %I', fk_name);
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint tc
    WHERE tc.conrelid = 'notes'::regclass
      AND tc.contype = 'f'
      AND tc.confrelid = 'users'::regclass
      AND pg_get_constraintdef(tc.oid) LIKE '%FOREIGN KEY (user_id) REFERENCES users(id)%'
      AND pg_get_constraintdef(tc.oid) LIKE '%ON DELETE CASCADE%'
  ) THEN
    ALTER TABLE notes
      ADD CONSTRAINT notes_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
  END IF;
END
$$;
