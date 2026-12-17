-- E-Commerce Sales Analysis Database Schema (SQLite)

DROP TABLE IF EXISTS transactions;

CREATE TABLE transactions (
    transaction_id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT NOT NULL,
    order_date TEXT NOT NULL,          -- ISO-8601 YYYY-MM-DD
    customer_id TEXT NOT NULL,
    product_name TEXT NOT NULL,
    category TEXT NOT NULL,
    subcategory TEXT NOT NULL,
    state TEXT NOT NULL,
    city TEXT NOT NULL,
    region TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price REAL NOT NULL CHECK (unit_price >= 0),
    discount REAL NOT NULL CHECK (discount >= 0 AND discount <= 1),
    revenue REAL NOT NULL,
    cost REAL NOT NULL,
    profit REAL NOT NULL,
    payment_method TEXT NOT NULL,
    order_status TEXT NOT NULL CHECK (
        order_status IN ('Delivered', 'Shipped', 'Processing', 'Cancelled', 'Returned')
    )
);

CREATE INDEX idx_transactions_order_id ON transactions(order_id);
CREATE INDEX idx_transactions_order_date ON transactions(order_date);
CREATE INDEX idx_transactions_customer_id ON transactions(customer_id);
CREATE INDEX idx_transactions_category ON transactions(category);
CREATE INDEX idx_transactions_region ON transactions(region);
CREATE INDEX idx_transactions_status ON transactions(order_status);
