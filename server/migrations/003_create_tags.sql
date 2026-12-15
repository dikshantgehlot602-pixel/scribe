CREATE TABLE IF NOT EXISTS tags (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE
);

ALTER TABLE tags ADD COLUMN IF NOT EXISTS name VARCHAR(255);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'tags'::regclass
      AND contype = 'u'
  ) THEN
    IF NOT EXISTS (
      SELECT name
      FROM tags
      WHERE name IS NOT NULL
      GROUP BY name
      HAVING COUNT(*) > 1
    ) THEN
      ALTER TABLE tags ADD CONSTRAINT tags_name_key UNIQUE (name);
    END IF;
  END IF;
END
$$;
