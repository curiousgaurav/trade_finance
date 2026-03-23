-- Milestone 4 Database Initialization Script
-- Run this script in PostgreSQL

-- 1. Create RiskScores table
CREATE TABLE IF NOT EXISTS risk_scores (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    score NUMERIC(5,2) NOT NULL,
    rationale TEXT,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_risk_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Note: AuditLogs table should already exist according to previous milestones. 
-- In case it doesn't, here is the creation statement:
CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    admin_id INT REFERENCES users(id),
    action TEXT,
    target_type VARCHAR(100),
    target_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create Indexes
CREATE INDEX IF NOT EXISTS idx_risk_scores_user_id ON risk_scores(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(created_at);

-- 3. Analytics Views
-- Trade volume by org/month
CREATE OR REPLACE VIEW v_trade_volume_by_org AS
SELECT 
    o.id AS org_id,
    o.name AS org_name,
    DATE_TRUNC('month', t.created_at) AS month_date,
    SUM(t.amount) AS total_volume,
    COUNT(t.id) AS transaction_count
FROM organizations o
JOIN users u ON u.organization_id = o.id
JOIN trade_transactions t ON (t.buyer_id = u.id OR t.seller_id = u.id)
WHERE t.status = 'completed'
GROUP BY o.id, o.name, DATE_TRUNC('month', t.created_at);

-- 4. Materialized Views for Dashboard Metrics
-- Basic dashboard metrics updated materialization
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_daily_dashboard_metrics AS
SELECT 
    DATE_TRUNC('day', created_at) AS day_date,
    COUNT(*) AS total_transactions,
    SUM(amount) AS total_amount,
    COUNT(CASE WHEN status = 'completed' THEN 1 END) AS completed_transactions
FROM trade_transactions
GROUP BY DATE_TRUNC('day', created_at);

-- To refresh this materialized view later, you can run: 
-- REFRESH MATERIALIZED VIEW mv_daily_dashboard_metrics;

-- Index for the materialized view
CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_daily_dashboard_metrics_day ON mv_daily_dashboard_metrics(day_date);

-- 5. Insert Sample Risk Data
-- Assuming you have users with ID 1, 2, 3 in your database. 
-- If you don't, these inserts might fail due to the foreign key constraint.
DO $$
BEGIN
   IF EXISTS (SELECT 1 FROM users WHERE id IN (1, 2, 3)) THEN
      INSERT INTO risk_scores (user_id, score, rationale, last_updated) VALUES 
          ((SELECT id FROM users LIMIT 1 OFFSET 0), 85.00, 'Consistent transaction history and verifications.', CURRENT_TIMESTAMP),
          ((SELECT id FROM users LIMIT 1 OFFSET 1), 60.50, 'Moderate risk due to recent missing documents.', CURRENT_TIMESTAMP),
          ((SELECT id FROM users LIMIT 1 OFFSET 2), 30.00, 'High risk identified from external WTO datasets.', CURRENT_TIMESTAMP);
   END IF;
END $$;

-- 6. Grant Permissions (Run this if your application connects via a different database user like 'username')
GRANT ALL PRIVILEGES ON TABLE risk_scores TO username;
GRANT ALL PRIVILEGES ON TABLE audit_logs TO username;
GRANT ALL PRIVILEGES ON SEQUENCE risk_scores_id_seq TO username;
GRANT ALL PRIVILEGES ON SEQUENCE audit_logs_id_seq TO username;
GRANT SELECT ON v_trade_volume_by_org TO username;
GRANT SELECT ON mv_daily_dashboard_metrics TO username;
