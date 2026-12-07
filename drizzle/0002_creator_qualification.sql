ALTER TABLE creators ADD COLUMN IF NOT EXISTS grade_reason text;

CREATE TABLE IF NOT EXISTS creator_product_matches (
  creator_id text NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  product_id text NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  fit_score integer CHECK (fit_score IS NULL OR fit_score BETWEEN 0 AND 100),
  priority integer NOT NULL DEFAULT 0 CHECK (priority >= 0),
  reason text,
  status text NOT NULL DEFAULT 'suggested' CHECK (status IN ('suggested','contacted','interested','testing','converted','rejected')),
  created_at text NOT NULL,
  updated_at text NOT NULL,
  PRIMARY KEY (creator_id, product_id)
);

INSERT INTO creator_product_matches (creator_id, product_id, priority, status, created_at, updated_at)
SELECT id, recommended_product_id, 0, 'suggested', created_at, updated_at
FROM creators
WHERE recommended_product_id IS NOT NULL
ON CONFLICT (creator_id, product_id) DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_creator_product_matches_product ON creator_product_matches(product_id);
CREATE INDEX IF NOT EXISTS idx_creator_product_matches_status ON creator_product_matches(status);
