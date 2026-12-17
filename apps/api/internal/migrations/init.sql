CREATE TABLE market_pool (
    pair_id int PRIMARY KEY,
    market_1_pool decimal(18,3) NOT NULL,
    market_2_pool decimal(18,3) NOT NULL,
    updated_at timestamp,
)

