CREATE TABLE market_pool (
    pair_id int PRIMARY KEY,
    market_1_pool decimal(18,3) NOT NULL,
    market_2_pool decimal(18,3) NOT NULL,
    updated_at timestamp
);

CREATE TABLE market_prob (
    pair_id int PRIMARY KEY,
    m1_n1 int,
    m1_n2 int,
    m2_n1 int,
    m2_n2 int,
    updated_at timestamp
);

