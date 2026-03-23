-- Grant permissions to username role for document management
-- Run this as a superuser (postgres) or the table owner

-- Check table owner
SELECT tablename, tableowner FROM pg_tables WHERE schemaname = 'public' AND tablename IN ('documents', 'ledger_entries', 'users', 'organizations');

-- Grant permissions to username
GRANT USAGE ON SCHEMA public TO username;
GRANT SELECT, INSERT, UPDATE, DELETE ON documents TO username;
GRANT SELECT, INSERT, UPDATE, DELETE ON ledger_entries TO username;
GRANT SELECT, INSERT, UPDATE ON users TO username;
GRANT SELECT, INSERT, UPDATE ON organizations TO username;

-- Grant sequence permissions for auto-incrementing IDs
GRANT USAGE, SELECT ON SEQUENCE documents_id_seq TO username;
GRANT USAGE, SELECT ON SEQUENCE ledger_entries_id_seq TO username;
GRANT USAGE, SELECT ON SEQUENCE users_id_seq TO username;
GRANT USAGE, SELECT ON SEQUENCE organizations_id_seq TO username;

-- Verify permissions  
SELECT grantee, privilege_type 
FROM information_schema.role_table_grants 
WHERE table_name IN ('documents', 'ledger_entries')
AND grantee = 'username';
