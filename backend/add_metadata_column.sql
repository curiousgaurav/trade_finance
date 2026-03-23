-- Add missing entry_metadata column to ledger_entries table
ALTER TABLE ledger_entries ADD COLUMN entry_metadata JSON;

-- Verify the column was added
\d ledger_entries
