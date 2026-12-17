-- ============================================================================
-- E-Commerce Sales Analysis Dashboard — SQLite Analysis Queries
-- Business Rules:
--   1. Revenue, Profit, Valid Orders, and AOV exclude 'Cancelled' and 'Returned' orders.
--   2. Order counts always use COUNT(DISTINCT order_id).
--   3. Currency values are in Indian Rupees (INR).
-- ============================================================================

-- 1. Executive KPI Summary (Total Revenue, Profit, Valid Orders, AOV, Customers, Margin)
SELECT
    ROUND(SUM(CASE WHEN order_status NOT IN ('Cancelled', 'Returned') THEN revenue ELSE 0 END), 2) AS total_revenue,
    ROUND(SUM(CASE WHEN order_status NOT IN ('Cancelled', 'Returned') THEN profit ELSE 0 END), 2) AS total_profit,
    COUNT(DISTINCT CASE WHEN order_status NOT IN ('Cancelled', 'Returned') THEN order_id END) AS valid_orders,
    ROUND(
        SUM(CASE WHEN order_status NOT IN ('Cancelled', 'Returned') THEN revenue ELSE 0 END) * 1.0 /
        NULLIF(COUNT(DISTINCT CASE WHEN order_status NOT IN ('Cancelled', 'Returned') THEN order_id END), 0),
        2
    ) AS average_order_value,
    COUNT(DISTINCT CASE WHEN order_status NOT IN ('Cancelled', 'Returned') THEN customer_id END) AS active_customers,
    ROUND(
        SUM(CASE WHEN order_status NOT IN ('Cancelled', 'Returned') THEN profit ELSE 0 END) * 100.0 /
        NULLIF(SUM(CASE WHEN order_status NOT IN ('Cancelled', 'Returned') THEN revenue ELSE 0 END), 0),
        2
    ) AS profit_margin_pct
FROM transactions;

-- 2. Monthly Revenue Trends & Order Volume
SELECT
    strftime('%Y-%m', order_date) AS year_month,
    CAST(strftime('%Y', order_date) AS INTEGER) AS year,
    CAST(strftime('%m', order_date) AS INTEGER) AS month,
    COUNT(DISTINCT order_id) AS valid_orders,
    COUNT(DISTINCT customer_id) AS active_customers,
    SUM(quantity) AS units_sold,
    ROUND(SUM(revenue), 2) AS monthly_revenue,
    ROUND(SUM(profit), 2) AS monthly_profit,
    ROUND(SUM(revenue) * 1.0 / COUNT(DISTINCT order_id), 2) AS monthly_aov,
    ROUND(SUM(profit) * 100.0 / NULLIF(SUM(revenue), 0), 2) AS margin_pct
FROM transactions
WHERE order_status NOT IN ('Cancelled', 'Returned')
GROUP BY strftime('%Y-%m', order_date)
ORDER BY year_month;

-- 3. Month-over-Month (MoM) Revenue Growth
WITH monthly_sales AS (
    SELECT
        strftime('%Y-%m', order_date) AS year_month,
        ROUND(SUM(revenue), 2) AS revenue,
        ROUND(SUM(profit), 2) AS profit,
        COUNT(DISTINCT order_id) AS orders
    FROM transactions
    WHERE order_status NOT IN ('Cancelled', 'Returned')
    GROUP BY strftime('%Y-%m', order_date)
)
SELECT
    year_month,
    revenue,
    LAG(revenue) OVER (ORDER BY year_month) AS prev_month_revenue,
    ROUND(revenue - LAG(revenue) OVER (ORDER BY year_month), 2) AS mom_revenue_change,
    ROUND(
        (revenue - LAG(revenue) OVER (ORDER BY year_month)) * 100.0 /
        NULLIF(LAG(revenue) OVER (ORDER BY year_month), 0),
        2
    ) AS mom_growth_pct,
    orders
FROM monthly_sales
ORDER BY year_month;

-- 4. Year-over-Year (YoY) Growth (Annual & Monthly Same-Period Comparison)
WITH yearly_sales AS (
    SELECT
        strftime('%Y', order_date) AS sales_year,
        ROUND(SUM(revenue), 2) AS annual_revenue,
        ROUND(SUM(profit), 2) AS annual_profit,
        COUNT(DISTINCT order_id) AS annual_orders,
        COUNT(DISTINCT customer_id) AS annual_customers,
        ROUND(SUM(revenue) * 1.0 / COUNT(DISTINCT order_id), 2) AS annual_aov
    FROM transactions
    WHERE order_status NOT IN ('Cancelled', 'Returned')
    GROUP BY strftime('%Y', order_date)
)
SELECT
    sales_year,
    annual_revenue,
    annual_profit,
    annual_orders,
    annual_customers,
    annual_aov,
    LAG(annual_revenue) OVER (ORDER BY sales_year) AS prev_year_revenue,
    ROUND(
        (annual_revenue - LAG(annual_revenue) OVER (ORDER BY sales_year)) * 100.0 /
        NULLIF(LAG(annual_revenue) OVER (ORDER BY sales_year), 0),
        2
    ) AS yoy_revenue_growth_pct,
    ROUND(
        (annual_profit - LAG(annual_profit) OVER (ORDER BY sales_year)) * 100.0 /
        NULLIF(LAG(annual_profit) OVER (ORDER BY sales_year), 0),
        2
    ) AS yoy_profit_growth_pct
FROM yearly_sales
ORDER BY sales_year;

-- 4b. Monthly YoY Comparison (2024 vs 2025 by Month)
WITH monthly_by_year AS (
    SELECT
        CAST(strftime('%m', order_date) AS INTEGER) AS month_num,
        SUM(CASE WHEN strftime('%Y', order_date) = '2024' THEN revenue ELSE 0 END) AS rev_2024,
        SUM(CASE WHEN strftime('%Y', order_date) = '2025' THEN revenue ELSE 0 END) AS rev_2025
    FROM transactions
    WHERE order_status NOT IN ('Cancelled', 'Returned')
    GROUP BY CAST(strftime('%m', order_date) AS INTEGER)
)
SELECT
    month_num,
    ROUND(rev_2024, 2) AS revenue_2024,
    ROUND(rev_2025, 2) AS revenue_2025,
    ROUND((rev_2025 - rev_2024) * 100.0 / NULLIF(rev_2024, 0), 2) AS yoy_growth_pct
FROM monthly_by_year
ORDER BY month_num;

-- 5. Top 10 Best-Selling Products by Revenue
SELECT
    product_name,
    category,
    subcategory,
    COUNT(DISTINCT order_id) AS orders_count,
    SUM(quantity) AS units_sold,
    ROUND(SUM(revenue), 2) AS total_revenue,
    ROUND(SUM(profit), 2) AS total_profit,
    ROUND(SUM(profit) * 100.0 / NULLIF(SUM(revenue), 0), 2) AS margin_pct,
    ROUND(AVG(discount) * 100.0, 2) AS avg_discount_pct
FROM transactions
WHERE order_status NOT IN ('Cancelled', 'Returned')
GROUP BY product_name, category, subcategory
ORDER BY total_revenue DESC
LIMIT 10;

-- 6. Regional Sales Analysis (Region & Top States)
SELECT
    region,
    COUNT(DISTINCT order_id) AS valid_orders,
    COUNT(DISTINCT customer_id) AS unique_customers,
    SUM(quantity) AS units_sold,
    ROUND(SUM(revenue), 2) AS total_revenue,
    ROUND(SUM(profit), 2) AS total_profit,
    ROUND(SUM(revenue) * 100.0 / SUM(SUM(revenue)) OVER (), 2) AS revenue_share_pct,
    ROUND(SUM(revenue) * 1.0 / COUNT(DISTINCT order_id), 2) AS aov,
    ROUND(SUM(profit) * 100.0 / NULLIF(SUM(revenue), 0), 2) AS margin_pct
FROM transactions
WHERE order_status NOT IN ('Cancelled', 'Returned')
GROUP BY region
ORDER BY total_revenue DESC;

-- 6b. State-level Breakdown
SELECT
    region,
    state,
    COUNT(DISTINCT order_id) AS valid_orders,
    ROUND(SUM(revenue), 2) AS total_revenue,
    ROUND(SUM(profit), 2) AS total_profit,
    ROUND(SUM(revenue) * 1.0 / COUNT(DISTINCT order_id), 2) AS aov
FROM transactions
WHERE order_status NOT IN ('Cancelled', 'Returned')
GROUP BY region, state
ORDER BY total_revenue DESC;

-- 7. Category-wise Profitability & Revenue Share
SELECT
    category,
    COUNT(DISTINCT order_id) AS valid_orders,
    SUM(quantity) AS units_sold,
    ROUND(SUM(revenue), 2) AS total_revenue,
    ROUND(SUM(cost), 2) AS total_cost,
    ROUND(SUM(profit), 2) AS total_profit,
    ROUND(SUM(profit) * 100.0 / NULLIF(SUM(revenue), 0), 2) AS profit_margin_pct,
    ROUND(SUM(revenue) * 100.0 / SUM(SUM(revenue)) OVER (), 2) AS revenue_share_pct,
    ROUND(AVG(discount) * 100.0, 2) AS avg_discount_pct
FROM transactions
WHERE order_status NOT IN ('Cancelled', 'Returned')
GROUP BY category
ORDER BY total_revenue DESC;

-- 8. Average Order Value (AOV) by Year, Region, and Payment Method
SELECT
    payment_method,
    COUNT(DISTINCT order_id) AS valid_orders,
    ROUND(SUM(revenue), 2) AS total_revenue,
    ROUND(SUM(revenue) * 1.0 / COUNT(DISTINCT order_id), 2) AS aov,
    ROUND(COUNT(DISTINCT order_id) * 100.0 / SUM(COUNT(DISTINCT order_id)) OVER (), 2) AS order_share_pct
FROM transactions
WHERE order_status NOT IN ('Cancelled', 'Returned')
GROUP BY payment_method
ORDER BY valid_orders DESC;

-- 9. Customer Purchase Behavior (Frequency Segments & Repeat Purchase Analysis)
WITH customer_metrics AS (
    SELECT
        customer_id,
        COUNT(DISTINCT order_id) AS order_count,
        SUM(quantity) AS total_units,
        ROUND(SUM(revenue), 2) AS lifetime_revenue,
        ROUND(SUM(profit), 2) AS lifetime_profit,
        MIN(order_date) AS first_order_date,
        MAX(order_date) AS last_order_date
    FROM transactions
    WHERE order_status NOT IN ('Cancelled', 'Returned')
    GROUP BY customer_id
)
SELECT
    CASE
        WHEN order_count = 1 THEN '1 Order (One-Time)'
        WHEN order_count BETWEEN 2 AND 3 THEN '2-3 Orders (Repeat)'
        WHEN order_count BETWEEN 4 AND 6 THEN '4-6 Orders (Loyal)'
        ELSE '7+ Orders (VIP)'
    END AS customer_segment,
    COUNT(*) AS customer_count,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS customer_share_pct,
    ROUND(SUM(lifetime_revenue), 2) AS segment_revenue,
    ROUND(SUM(lifetime_revenue) * 100.0 / SUM(SUM(lifetime_revenue)) OVER (), 2) AS revenue_share_pct,
    ROUND(AVG(lifetime_revenue), 2) AS avg_clv
FROM customer_metrics
GROUP BY customer_segment
ORDER BY avg_clv DESC;

-- 10. Cancellation and Return Rates (Overall, by Payment Method, and by Category)
WITH order_level AS (
    SELECT DISTINCT
        order_id,
        payment_method,
        region,
        order_status
    FROM transactions
)
SELECT
    COUNT(*) AS total_placed_orders,
    SUM(CASE WHEN order_status = 'Delivered' THEN 1 ELSE 0 END) AS delivered_orders,
    SUM(CASE WHEN order_status = 'Shipped' THEN 1 ELSE 0 END) AS shipped_orders,
    SUM(CASE WHEN order_status = 'Processing' THEN 1 ELSE 0 END) AS processing_orders,
    SUM(CASE WHEN order_status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled_orders,
    SUM(CASE WHEN order_status = 'Returned' THEN 1 ELSE 0 END) AS returned_orders,
    ROUND(SUM(CASE WHEN order_status = 'Cancelled' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS cancellation_rate_pct,
    ROUND(SUM(CASE WHEN order_status = 'Returned' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS return_rate_pct
FROM order_level;

-- 10b. Cancellation & Return Rates by Payment Method
WITH order_level AS (
    SELECT DISTINCT
        order_id,
        payment_method,
        order_status
    FROM transactions
)
SELECT
    payment_method,
    COUNT(*) AS total_orders,
    SUM(CASE WHEN order_status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled,
    SUM(CASE WHEN order_status = 'Returned' THEN 1 ELSE 0 END) AS returned,
    ROUND(SUM(CASE WHEN order_status = 'Cancelled' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS cancellation_rate_pct,
    ROUND(SUM(CASE WHEN order_status = 'Returned' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS return_rate_pct
FROM order_level
GROUP BY payment_method
ORDER BY cancellation_rate_pct DESC;
