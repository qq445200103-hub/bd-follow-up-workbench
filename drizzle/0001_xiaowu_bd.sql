CREATE TABLE IF NOT EXISTS products (
  id text PRIMARY KEY, merchant_name text NOT NULL, brand text NOT NULL, product_name text NOT NULL, category text NOT NULL,
  sale_price integer, commission_rate integer NOT NULL DEFAULT 0 CHECK (commission_rate BETWEEN 0 AND 10000),
  negotiable_commission boolean NOT NULL DEFAULT false, stock integer CHECK (stock IS NULL OR stock >= 0), ship_from text,
  shipping_provider text, selling_points text, recommended_creator_types text, product_url text, status text NOT NULL DEFAULT 'active',
  created_at text NOT NULL, updated_at text NOT NULL
);
CREATE TABLE IF NOT EXISTS creators (
  id text PRIMARY KEY, name text NOT NULL, douyin_id text UNIQUE, profile_url text, category text,
  followers integer CHECK (followers IS NULL OR followers >= 0), views_30d integer CHECK (views_30d IS NULL OR views_30d >= 0),
  gmv_30d_min integer, gmv_30d_max integer, video_product_count integer, live_product_count integer, showcase_product_count integer,
  primary_sales_channel text NOT NULL DEFAULT 'unknown', contact_info text, agency text,
  recommended_product_id text REFERENCES products(id) ON DELETE SET NULL, ai_fit_score integer CHECK (ai_fit_score IS NULL OR ai_fit_score BETWEEN 0 AND 100),
  grade text NOT NULL DEFAULT 'unrated' CHECK (grade IN ('A','B','C','unrated')),
  status text NOT NULL DEFAULT 'target' CHECK (status IN ('target','pending_contact','contacted','replied','interested','sample_sent','scheduled','published','converted','long_term','paused','rejected')),
  last_contact_at text, next_followup_at text, notes text, created_at text NOT NULL, updated_at text NOT NULL
);
CREATE TABLE IF NOT EXISTS interactions (
  id text PRIMARY KEY, creator_id text NOT NULL REFERENCES creators(id) ON DELETE CASCADE, channel text NOT NULL,
  direction text NOT NULL CHECK (direction IN ('outbound','inbound')), content text NOT NULL, contacted_at text NOT NULL,
  result text, next_action text, created_at text NOT NULL
);
CREATE TABLE IF NOT EXISTS tasks (
  id text PRIMARY KEY, creator_id text REFERENCES creators(id) ON DELETE CASCADE, title text NOT NULL, body text, due_date text,
  completed boolean NOT NULL DEFAULT false, completed_at text, created_at text NOT NULL, source text NOT NULL DEFAULT 'manual', owner text
);
CREATE INDEX IF NOT EXISTS idx_creators_status ON creators(status);
CREATE INDEX IF NOT EXISTS idx_creators_followup ON creators(next_followup_at);
CREATE INDEX IF NOT EXISTS idx_interactions_creator_time ON interactions(creator_id, contacted_at DESC);
CREATE INDEX IF NOT EXISTS idx_tasks_due ON tasks(completed, due_date);
