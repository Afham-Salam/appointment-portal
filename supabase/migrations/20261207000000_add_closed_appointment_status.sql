-- Apply in Supabase before deploying the Closed treatment controls.
-- Support either an enum status column or a text column with status checks.
DO $$
DECLARE
  status_column smallint;
  status_type oid;
  enum_type text;
  status_check record;
BEGIN
  SELECT attnum, atttypid INTO STRICT status_column, status_type
  FROM pg_attribute
  WHERE attrelid = 'public.appointments'::regclass
    AND attname = 'status' AND NOT attisdropped;

  SELECT format('%I.%I', n.nspname, t.typname) INTO enum_type
  FROM pg_type t JOIN pg_namespace n ON n.oid = t.typnamespace
  WHERE t.oid = status_type AND t.typtype = 'e';

  IF enum_type IS NOT NULL THEN
    EXECUTE format('ALTER TYPE %s ADD VALUE IF NOT EXISTS %L', enum_type, 'Closed');
  END IF;

  FOR status_check IN
    SELECT conname, pg_get_expr(conbin, conrelid) AS expression
    FROM pg_constraint
    WHERE conrelid = 'public.appointments'::regclass
      AND contype = 'c' AND conkey = ARRAY[status_column]
      AND conname = 'appointments_status_check'
      AND position('''Closed''' in pg_get_expr(conbin, conrelid)) = 0
  LOOP
    EXECUTE format('ALTER TABLE public.appointments DROP CONSTRAINT %I', status_check.conname);
    EXECUTE format(
      'ALTER TABLE public.appointments ADD CONSTRAINT %I CHECK ((%s) OR status::text = %L)',
      status_check.conname, status_check.expression, 'Closed'
    );
  END LOOP;
END $$;
