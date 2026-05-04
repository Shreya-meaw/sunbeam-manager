
-- Set search_path on update_updated_at_column
ALTER FUNCTION public.update_updated_at_column() SET search_path = public;

-- Restrict EXECUTE on SECURITY DEFINER functions to internal use only.
-- These functions are only intended to be called by RLS policies and triggers,
-- not directly via the public API.
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
