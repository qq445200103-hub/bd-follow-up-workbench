UPDATE products
SET status = 'paused', updated_at = CURRENT_TIMESTAMP::text
WHERE merchant_name = '闪鲜猩球';
