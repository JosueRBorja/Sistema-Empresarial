BEGIN;
DO $roles$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'awstore_sql_read') THEN
        CREATE ROLE awstore_sql_read NOLOGIN;
    END IF;
END
$roles$;
GRANT USAGE ON SCHEMA public TO awstore_sql_read;
GRANT SELECT ON public.vw_inventory_center_status,
    public.vw_pending_evaluation, public.vw_device_current TO awstore_sql_read;
COMMIT;
