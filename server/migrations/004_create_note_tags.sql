CREATE TABLE IF NOT EXISTS note_tags (
  note_id INTEGER NOT NULL,
  tag_id INTEGER NOT NULL,
  PRIMARY KEY (note_id, tag_id)
);

ALTER TABLE note_tags ADD COLUMN IF NOT EXISTS note_id INTEGER;
ALTER TABLE note_tags ADD COLUMN IF NOT EXISTS tag_id INTEGER;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'note_tags'::regclass
      AND contype = 'f'
      AND conkey = ARRAY[
        (SELECT attnum FROM pg_attribute WHERE attrelid = 'note_tags'::regclass AND attname = 'note_id')
      ]
  ) THEN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'notes') THEN
      ALTER TABLE note_tags
        ADD CONSTRAINT note_tags_note_id_fkey
        FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE;
    END IF;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'note_tags'::regclass
      AND contype = 'f'
      AND conkey = ARRAY[
        (SELECT attnum FROM pg_attribute WHERE attrelid = 'note_tags'::regclass AND attname = 'tag_id')
      ]
  ) THEN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'tags') THEN
      ALTER TABLE note_tags
        ADD CONSTRAINT note_tags_tag_id_fkey
        FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE;
    END IF;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'note_tags'::regclass
      AND contype = 'p'
  ) THEN
    IF NOT EXISTS (
      SELECT note_id, tag_id
      FROM note_tags
      WHERE note_id IS NOT NULL AND tag_id IS NOT NULL
      GROUP BY note_id, tag_id
      HAVING COUNT(*) > 1
    ) THEN
      ALTER TABLE note_tags
        ADD CONSTRAINT note_tags_pkey PRIMARY KEY (note_id, tag_id);
    END IF;
  END IF;
END
$$;
