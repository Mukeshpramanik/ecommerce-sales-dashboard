"""
Synthetic Indian E-Commerce Dataset Generator (2024 - 2025)
Generates 12,000+ realistic transaction line items across ~9,200 distinct orders,
populates SQLite (data/ecommerce_sales.db), exports CSV, Excel (.xlsx),
PowerBI Excel dataset, and compact JSON for the React + Vite static frontend.
"""

import csv
import json
import os
import random
import sqlite3
from datetime import date, timedelta
from pathlib import Path
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment

SEED = 42
rng = random.Random(SEED)

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
SQL_DIR = BASE_DIR / "sql"
POWERBI_DIR = BASE_DIR / "PowerBI"
SRC_DATA_DIR = BASE_DIR / "src" / "data"

PUBLIC_DATA_DIR = BASE_DIR / "public" / "data"

for d in (DATA_DIR, SQL_DIR, POWERBI_DIR, SRC_DATA_DIR, PUBLIC_DATA_DIR):
    d.mkdir(parents=True, exist_ok=True)

# Catalog: (Product Name, Category, Subcategory, Base Unit Price INR, Cost Ratio, Weight)
PRODUCTS = [
    # Electronics
    ("OnePlus Nord CE 4 5G (128GB)", "Electronics", "Smartphones", 24999, 0.84, 5.5),
    ("Samsung Galaxy M35 5G", "Electronics", "Smartphones", 19999, 0.83, 6.0),
    ("Redmi Note 13 Pro 5G", "Electronics", "Smartphones", 23999, 0.82, 6.2),
    ("Apple iPhone 15 (128GB)", "Electronics", "Smartphones", 69900, 0.88, 2.5),
    ("HP Pavilion 15 Ryzen 5 Laptop", "Electronics", "Laptops", 54990, 0.85, 2.2),
    ("Lenovo IdeaPad Slim 3 i5", "Electronics", "Laptops", 47990, 0.84, 2.4),
    ("boAt Airdopes 141 ANC TWS", "Electronics", "Audio & Headphones", 1499, 0.62, 11.0),
    ("Sony WH-CH720N Wireless ANC", "Electronics", "Audio & Headphones", 9990, 0.76, 3.8),
    ("JBL Flip 6 Bluetooth Speaker", "Electronics", "Audio & Headphones", 8999, 0.75, 4.0),
    ("Noise ColorFit Pro 5 Smartwatch", "Electronics", "Smartwatches", 3499, 0.64, 7.5),
    ("Amazfit GTS 4 Mini Watch", "Electronics", "Smartwatches", 6999, 0.72, 4.2),
    ("Anker 20000mAh PowerCore Bank", "Electronics", "Accessories", 2799, 0.63, 8.0),

    # Fashion
    ("Allen Solly Slim Fit Cotton Shirt", "Fashion", "Men's Apparel", 1599, 0.50, 9.0),
    ("Levi's 511 Slim Tapered Jeans", "Fashion", "Men's Apparel", 2799, 0.52, 7.5),
    ("Fabindia Chanderi Silk Kurta Set", "Fashion", "Women's Ethnic", 3499, 0.48, 6.5),
    ("Biba Printed Anarkali Suit", "Fashion", "Women's Ethnic", 2999, 0.49, 7.0),
    ("W Women Festive Kurta Palazzo", "Fashion", "Women's Ethnic", 2499, 0.50, 7.2),
    ("Nike Revolution 7 Running Shoes", "Fashion", "Footwear", 3695, 0.58, 6.0),
    ("Puma Smashic Unisex Sneakers", "Fashion", "Footwear", 2499, 0.56, 7.0),
    ("Bata Formal Leather Loafers", "Fashion", "Footwear", 1999, 0.54, 6.5),
    ("Fossil Neutra Chronograph Watch", "Fashion", "Watches & Bags", 8995, 0.55, 2.8),
    ("Wildcraft 45L Travel Backpack", "Fashion", "Watches & Bags", 1899, 0.51, 7.5),

    # Home & Kitchen
    ("Philips HL7756 Mixer Grinder 750W", "Home & Kitchen", "Kitchen Appliances", 3699, 0.66, 6.2),
    ("Prestige Iris Plus 750W Mixer", "Home & Kitchen", "Kitchen Appliances", 3199, 0.64, 6.5),
    ("Pigeon Air Fryer Digital 4.2L", "Home & Kitchen", "Kitchen Appliances", 3999, 0.63, 5.5),
    ("Hawkins Contura 5L Cooker", "Home & Kitchen", "Cookware & Dining", 2450, 0.62, 6.8),
    ("Milton Thermosteel 1L Flask", "Home & Kitchen", "Cookware & Dining", 1049, 0.55, 9.5),
    ("Cello Opalware Dinner Set 18pc", "Home & Kitchen", "Cookware & Dining", 1799, 0.58, 6.0),
    ("Wakefit Orthopedic Memory Foam Pillow", "Home & Kitchen", "Bedding & Furnishing", 1499, 0.52, 7.0),
    ("Bombay Dyeing Cotton Bedsheet King", "Home & Kitchen", "Bedding & Furnishing", 1699, 0.53, 6.8),
    ("Solimo Brass Diya & Wall Decor", "Home & Kitchen", "Home Decor", 899, 0.46, 6.5),

    # Beauty & Personal Care
    ("Minimalist 10% Niacinamide Serum", "Beauty & Personal Care", "Skincare", 599, 0.42, 10.5),
    ("Cetaphil Gentle Skin Cleanser 500ml", "Beauty & Personal Care", "Skincare", 1199, 0.52, 8.0),
    ("Dot & Key Vitamin C Sunscreen", "Beauty & Personal Care", "Skincare", 495, 0.44, 9.5),
    ("Mamaearth Onion Hair Oil 250ml", "Beauty & Personal Care", "Haircare", 499, 0.45, 9.0),
    ("L'Oreal Paris Hyaluron Shampoo", "Beauty & Personal Care", "Haircare", 649, 0.48, 8.2),
    ("Philips BT3231 Beard Trimmer", "Beauty & Personal Care", "Grooming", 1795, 0.60, 7.0),
    ("Skinn by Titan Raw EDP 100ml", "Beauty & Personal Care", "Fragrances", 2595, 0.47, 5.2),

    # Sports & Fitness
    ("Boldfit Yoga Mat 6mm Anti-Slip", "Sports & Fitness", "Fitness Equipment", 699, 0.48, 8.5),
    ("Kore 20kg PVC Dumbbell Set", "Sports & Fitness", "Fitness Equipment", 1699, 0.58, 5.5),
    ("Nivia Storm Football Size 5", "Sports & Fitness", "Outdoor & Cycling", 599, 0.52, 7.0),
    ("Yonex ZR 100 Light Badminton Kit", "Sports & Fitness", "Outdoor & Cycling", 1149, 0.56, 6.8),
    ("Strauss Adjustable Skipping Rope", "Sports & Fitness", "Fitness Equipment", 349, 0.44, 8.0),

    # Books & Stationery
    ("Atomic Habits by James Clear", "Books & Stationery", "Fiction & Non-Fiction", 499, 0.55, 9.5),
    ("The Psychology of Money", "Books & Stationery", "Fiction & Non-Fiction", 349, 0.54, 9.8),
    ("Ikigai: The Japanese Secret", "Books & Stationery", "Fiction & Non-Fiction", 399, 0.54, 8.8),
    ("Oswaal CBSE Class 12 Question Bank", "Books & Stationery", "Academic & Exam Prep", 649, 0.58, 6.0),
    ("Classmate Pulse Spiral Notebook Pack", "Books & Stationery", "Office Supplies", 399, 0.52, 8.5),
]

# Geography: (State, City, Region, Weight)
LOCATIONS = [
    # West (strong urban e-commerce share)
    ("Maharashtra", "Mumbai", "West", 12.5),
    ("Maharashtra", "Pune", "West", 7.8),
    ("Maharashtra", "Nagpur", "West", 2.8),
    ("Gujarat", "Ahmedabad", "West", 5.5),
    ("Gujarat", "Surat", "West", 3.6),
    ("Gujarat", "Vadodara", "West", 2.0),
    ("Goa", "Panaji", "West", 0.9),

    # South (strong tech/electronics & digital payment share)
    ("Karnataka", "Bengaluru", "South", 12.0),
    ("Karnataka", "Mysuru", "South", 2.1),
    ("Tamil Nadu", "Chennai", "South", 7.0),
    ("Tamil Nadu", "Coimbatore", "South", 2.8),
    ("Telangana", "Hyderabad", "South", 8.2),
    ("Kerala", "Kochi", "South", 2.8),
    ("Kerala", "Thiruvananthapuram", "South", 1.7),

    # North
    ("Delhi", "New Delhi", "North", 9.8),
    ("Uttar Pradesh", "Noida", "North", 4.5),
    ("Uttar Pradesh", "Lucknow", "North", 3.5),
    ("Uttar Pradesh", "Kanpur", "North", 2.2),
    ("Haryana", "Gurugram", "North", 4.8),
    ("Haryana", "Faridabad", "North", 1.8),
    ("Rajasthan", "Jaipur", "North", 3.6),
    ("Punjab", "Chandigarh", "North", 2.4),
    ("Punjab", "Ludhiana", "North", 1.8),

    # East
    ("West Bengal", "Kolkata", "East", 6.8),
    ("West Bengal", "Siliguri", "East", 1.3),
    ("Odisha", "Bhubaneswar", "East", 2.2),
    ("Bihar", "Patna", "East", 2.3),
    ("Assam", "Guwahati", "East", 1.8),

    # Central
    ("Madhya Pradesh", "Indore", "Central", 3.0),
    ("Madhya Pradesh", "Bhopal", "Central", 2.2),
    ("Chhattisgarh", "Raipur", "Central", 1.6),
]

PAYMENT_METHODS = [
    ("UPI", 0.44),
    ("Credit Card", 0.20),
    ("Debit Card", 0.13),
    ("Cash on Delivery", 0.14),
    ("Net Banking", 0.05),
    ("Wallet / EMI", 0.04),
]

# Monthly seasonality multipliers (Jan -> Dec) reflecting Indian festive calendar
MONTH_WEIGHTS_2024 = {
    1: 0.92,   # Republic Day sale
    2: 0.78,
    3: 0.85,
    4: 0.88,
    5: 0.95,
    6: 0.90,
    7: 0.92,
    8: 1.04,   # Independence Day / Rakhi
    9: 1.08,   # Early festive
    10: 1.48,  # Diwali / Big Festive Sale peak
    11: 1.32,  # Post-Diwali / Wedding season
    12: 1.15,  # Year-end sale
}

# 2025 grows ~21% YoY with realistic monthly variation
MONTH_WEIGHTS_2025 = {
    1: 1.10,
    2: 0.96,
    3: 1.05,
    4: 1.08,
    5: 1.15,
    6: 1.12,
    7: 1.14,
    8: 1.26,
    9: 1.32,
    10: 1.78,  # Stronger 2025 festive peak
    11: 1.58,
    12: 1.42,
}


def weighted_choice(items, weight_idx=-1):
    weights = [item[weight_idx] for item in items]
    return rng.choices(items, weights=weights, k=1)[0]


def generate_dates():
    """Build weighted calendar date pool across 2024 and 2025."""
    all_dates = []
    all_weights = []
    start = date(2024, 1, 1)
    end = date(2025, 12, 31)
    cur = start
    while cur <= end:
        mw = MONTH_WEIGHTS_2024[cur.month] if cur.year == 2024 else MONTH_WEIGHTS_2025[cur.month]
        # Weekend slight boost
        wknd = 1.18 if cur.weekday() >= 5 else 1.0
        # Festive spike days in mid-Oct
        festive = 1.45 if (cur.month == 10 and 10 <= cur.day <= 24) else 1.0
        all_dates.append(cur)
        all_weights.append(mw * wknd * festive)
        cur += timedelta(days=1)
    return all_dates, all_weights


def build_customer_pool(n_customers=3400):
    """Assign each customer a primary home city/state/region and loyalty tier."""
    customers = []
    for i in range(1, n_customers + 1):
        cid = f"CUST-{i:05d}"
        loc = weighted_choice(LOCATIONS, weight_idx=3)
        # Repeat purchase propensity (power-law style)
        loyalty_weight = rng.paretovariate(1.6)
        loyalty_weight = min(loyalty_weight, 12.0)
        customers.append((cid, loc[0], loc[1], loc[2], loyalty_weight))
    return customers


def pick_order_status(order_date_obj, payment_method):
    """Realistic order status distribution; COD cancels slightly more; late Dec 2025 has Processing/Shipped."""
    # Recent orders in last 10 days of Dec 2025 more likely to be Shipped/Processing
    if order_date_obj >= date(2025, 12, 22):
        r = rng.random()
        if r < 0.35:
            return "Delivered"
        if r < 0.65:
            return "Shipped"
        if r < 0.88:
            return "Processing"
        if r < 0.96:
            return "Cancelled"
        return "Returned"

    cancel_prob = 0.125 if payment_method == "Cash on Delivery" else 0.062
    return_prob = 0.060 if payment_method == "Cash on Delivery" else 0.042
    r = rng.random()
    if r < cancel_prob:
        return "Cancelled"
    if r < cancel_prob + return_prob:
        return "Returned"
    if r < cancel_prob + return_prob + 0.018:
        return "Shipped"
    if r < cancel_prob + return_prob + 0.025:
        return "Processing"
    return "Delivered"


def generate_dataset(target_orders=9300):
    dates, date_weights = generate_dates()
    customers = build_customer_pool(3450)
    cust_weights = [c[4] for c in customers]

    chosen_dates = rng.choices(dates, weights=date_weights, k=target_orders)
    chosen_dates.sort()

    rows = []
    # Pre-split products by category for coherent multi-item baskets
    for idx, order_dt in enumerate(chosen_dates, start=1):
        order_id = f"ORD-{order_dt.year}-{idx:05d}"
        cust = rng.choices(customers, weights=cust_weights, k=1)[0]
        cid, state, city, region, _ = cust

        # 88% home city, 12% shipped to another location (gifting/work)
        if rng.random() < 0.12:
            alt_loc = weighted_choice(LOCATIONS, weight_idx=3)
            state, city, region = alt_loc[0], alt_loc[1], alt_loc[2]

        # South & West have slightly higher UPI/Card share, East/Central slightly higher COD
        if region in ("South", "West"):
            pm_weights = [0.47, 0.23, 0.12, 0.09, 0.05, 0.04]
        elif region == "North":
            pm_weights = [0.44, 0.20, 0.13, 0.14, 0.05, 0.04]
        else:
            pm_weights = [0.38, 0.14, 0.15, 0.24, 0.05, 0.04]

        payment_method = rng.choices([p[0] for p in PAYMENT_METHODS], weights=pm_weights, k=1)[0]
        order_status = pick_order_status(order_dt, payment_method)

        # Multi-item basket size: ~74% 1 item, ~20% 2 items, ~6% 3 items -> ~12,200 rows
        r_basket = rng.random()
        if r_basket < 0.74:
            n_items = 1
        elif r_basket < 0.94:
            n_items = 2
        else:
            n_items = 3

        basket_products = []
        used_names = set()
        for _ in range(n_items):
            for _attempt in range(10):
                prod = weighted_choice(PRODUCTS, weight_idx=5)
                if prod[0] not in used_names:
                    used_names.add(prod[0])
                    basket_products.append(prod)
                    break

        for prod in basket_products:
            p_name, category, subcategory, base_price, cost_ratio, _ = prod

            # Slight price variance (-3% to +3%)
            price_factor = rng.uniform(0.97, 1.03)
            unit_price = round(base_price * price_factor, 2)
            # Make Indian prices clean endings
            if unit_price > 500:
                unit_price = float(round(unit_price / 10) * 10 - 1) if rng.random() < 0.6 else float(round(unit_price))
            else:
                unit_price = float(round(unit_price))

            # Quantity: expensive items mostly 1, cheaper items 1-4
            if unit_price >= 10000:
                qty = 1 if rng.random() < 0.94 else 2
            elif unit_price >= 2500:
                qty = rng.choices([1, 2, 3], weights=[0.80, 0.16, 0.04], k=1)[0]
            else:
                qty = rng.choices([1, 2, 3, 4], weights=[0.56, 0.27, 0.11, 0.06], k=1)[0]

            # Festive months (Oct, Nov, Aug, Jan) offer slightly higher discounts
            if order_dt.month in (10, 11):
                disc = rng.choices([0.0, 0.05, 0.10, 0.15, 0.20, 0.25], weights=[0.12, 0.18, 0.28, 0.22, 0.14, 0.06], k=1)[0]
            elif order_dt.month in (1, 8, 12):
                disc = rng.choices([0.0, 0.05, 0.10, 0.15, 0.20], weights=[0.20, 0.25, 0.30, 0.17, 0.08], k=1)[0]
            else:
                disc = rng.choices([0.0, 0.05, 0.10, 0.15, 0.20], weights=[0.34, 0.28, 0.24, 0.10, 0.04], k=1)[0]

            # Electronics rarely get 25% discount
            if category == "Electronics" and disc > 0.15:
                disc = 0.15

            revenue = round(unit_price * qty * (1.0 - disc), 2)
            # Cost per unit has slight variance
            unit_cost = base_price * cost_ratio * rng.uniform(0.97, 1.03)
            cost = round(unit_cost * qty, 2)
            profit = round(revenue - cost, 2)

            rows.append({
                "Order ID": order_id,
                "Order Date": order_dt.isoformat(),
                "Customer ID": cid,
                "Product Name": p_name,
                "Category": category,
                "Subcategory": subcategory,
                "State": state,
                "City": city,
                "Region": region,
                "Quantity": qty,
                "Unit Price": unit_price,
                "Discount": disc,
                "Revenue": revenue,
                "Cost": cost,
                "Profit": profit,
                "Payment Method": payment_method,
                "Order Status": order_status,
            })

    return rows


def save_csv(rows, path: Path):
    fieldnames = list(rows[0].keys())
    with open(path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)


def save_sqlite(rows, db_path: Path, schema_path: Path):
    if db_path.exists():
        db_path.unlink()
    conn = sqlite3.connect(str(db_path))
    with open(schema_path, "r", encoding="utf-8") as f:
        conn.executescript(f.read())

    insert_sql = """
        INSERT INTO transactions (
            order_id, order_date, customer_id, product_name, category,
            subcategory, state, city, region, quantity, unit_price,
            discount, revenue, cost, profit, payment_method, order_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """
    tuples = [
        (
            r["Order ID"], r["Order Date"], r["Customer ID"], r["Product Name"],
            r["Category"], r["Subcategory"], r["State"], r["City"], r["Region"],
            r["Quantity"], r["Unit Price"], r["Discount"], r["Revenue"],
            r["Cost"], r["Profit"], r["Payment Method"], r["Order Status"]
        )
        for r in rows
    ]
    conn.executemany(insert_sql, tuples)
    conn.commit()
    conn.close()


def save_excel(rows, paths):
    wb = openpyxl.Workbook(write_only=False)
    ws = wb.active
    ws.title = "Transactions"

    headers = list(rows[0].keys())
    header_fill = PatternFill(start_color="0F172A", end_color="0F172A", fill_type="solid")
    header_font = Font(color="FFFFFF", bold=True, size=11)

    ws.append(headers)
    for col_idx in range(1, len(headers) + 1):
        cell = ws.cell(row=1, column=col_idx)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center")

    for r in rows:
        ws.append([
            r["Order ID"],
            date.fromisoformat(r["Order Date"]),
            r["Customer ID"],
            r["Product Name"],
            r["Category"],
            r["Subcategory"],
            r["State"],
            r["City"],
            r["Region"],
            r["Quantity"],
            r["Unit Price"],
            r["Discount"],
            r["Revenue"],
            r["Cost"],
            r["Profit"],
            r["Payment Method"],
            r["Order Status"],
        ])

    # Format date, currency, and percentage columns
    for row_idx in range(2, len(rows) + 2):
        ws.cell(row=row_idx, column=2).number_format = "yyyy-mm-dd"
        ws.cell(row=row_idx, column=11).number_format = "₹#,##0.00"
        ws.cell(row=row_idx, column=12).number_format = "0%"
        ws.cell(row=row_idx, column=13).number_format = "₹#,##0.00"
        ws.cell(row=row_idx, column=14).number_format = "₹#,##0.00"
        ws.cell(row=row_idx, column=15).number_format = "₹#,##0.00"

    col_widths = [18, 13, 14, 34, 22, 22, 16, 16, 10, 10, 14, 10, 15, 14, 14, 18, 14]
    for idx, w in enumerate(col_widths, start=1):
        col_letter = openpyxl.utils.get_column_letter(idx)
        ws.column_dimensions[col_letter].width = w

    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:Q{len(rows) + 1}"

    # Second sheet: Data Dictionary for Power BI & Analysts
    ws_dict = wb.create_sheet(title="Data_Dictionary")
    ws_dict.append(["Column Name", "Data Type", "Description", "Business Rule"])
    for c in range(1, 5):
        cell = ws_dict.cell(row=1, column=c)
        cell.fill = header_fill
        cell.font = header_font
    dict_rows = [
        ("Order ID", "Text", "Unique order identifier (ORD-YYYY-NNNNN)", "Use DISTINCTCOUNT for order counts"),
        ("Order Date", "Date", "Transaction date (2024-01-01 to 2025-12-31)", "Link to Date Table in Power BI"),
        ("Customer ID", "Text", "Unique customer identifier (CUST-NNNNN)", "Use DISTINCTCOUNT for customer counts"),
        ("Product Name", "Text", "SKU / product title", "48 realistic Indian e-commerce SKUs"),
        ("Category", "Text", "Top-level product category", "6 categories"),
        ("Subcategory", "Text", "Product subcategory", "Granular product grouping"),
        ("State", "Text", "Indian State / UT", "17 Indian states/UTs"),
        ("City", "Text", "Delivery city", "31 tier-1 & tier-2 Indian cities"),
        ("Region", "Text", "Indian macro-region", "North, South, East, West, Central"),
        ("Quantity", "Integer", "Units purchased on line item", "Positive integer >= 1"),
        ("Unit Price", "Currency (INR)", "Selling price per unit before discount", "Indian Rupees"),
        ("Discount", "Percentage", "Applied promotional discount rate", "0% to 25%"),
        ("Revenue", "Currency (INR)", "Net line revenue: Unit Price * Qty * (1 - Discount)", "Exclude Cancelled & Returned in KPIs"),
        ("Cost", "Currency (INR)", "Total COGS for line item", "Unit Cost * Quantity"),
        ("Profit", "Currency (INR)", "Net gross profit: Revenue - Cost", "Exclude Cancelled & Returned in KPIs"),
        ("Payment Method", "Text", "Checkout payment rail", "UPI, Credit/Debit Card, COD, Net Banking, Wallet/EMI"),
        ("Order Status", "Text", "Fulfillment status", "Delivered, Shipped, Processing, Cancelled, Returned"),
    ]
    for dr in dict_rows:
        ws_dict.append(list(dr))
    for idx, w in enumerate([18, 16, 46, 40], start=1):
        ws_dict.column_dimensions[openpyxl.utils.get_column_letter(idx)].width = w

    for p in paths:
        wb.save(str(p))


def save_static_json(db_path: Path, out_tx_path: Path, out_summary_path: Path):
    """
    Generate compact static JSON directly from SQLite SQL queries so the frontend
    (hosted on Vercel Hobby without a backend) uses exact SQL-backed data.
    """
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    # Compact keys to keep bundle lightweight while preserving every single column
    # Keys: id, oid, dt, cid, p, cat, sub, st, ct, reg, q, up, d, rev, cost, prof, pm, stat
    cur.execute("""
        SELECT
            transaction_id, order_id, order_date, customer_id, product_name,
            category, subcategory, state, city, region, quantity, unit_price,
            discount, revenue, cost, profit, payment_method, order_status
        FROM transactions
        ORDER BY order_date DESC, transaction_id DESC
    """)
    compact_rows = []
    for row in cur.fetchall():
        compact_rows.append({
            "id": row["transaction_id"],
            "oid": row["order_id"],
            "dt": row["order_date"],
            "cid": row["customer_id"],
            "p": row["product_name"],
            "cat": row["category"],
            "sub": row["subcategory"],
            "st": row["state"],
            "ct": row["city"],
            "reg": row["region"],
            "q": row["quantity"],
            "up": row["unit_price"],
            "d": row["discount"],
            "rev": row["revenue"],
            "cost": row["cost"],
            "prof": row["profit"],
            "pm": row["payment_method"],
            "stat": row["order_status"],
        })

    # Precomputed SQL summary for baseline verification
    cur.execute("""
        SELECT
            COUNT(*) AS total_rows,
            COUNT(DISTINCT order_id) AS total_placed_orders,
            COUNT(DISTINCT CASE WHEN order_status NOT IN ('Cancelled', 'Returned') THEN order_id END) AS valid_orders,
            COUNT(DISTINCT CASE WHEN order_status NOT IN ('Cancelled', 'Returned') THEN customer_id END) AS active_customers,
            ROUND(SUM(CASE WHEN order_status NOT IN ('Cancelled', 'Returned') THEN revenue ELSE 0 END), 2) AS total_revenue,
            ROUND(SUM(CASE WHEN order_status NOT IN ('Cancelled', 'Returned') THEN profit ELSE 0 END), 2) AS total_profit,
            COUNT(DISTINCT CASE WHEN order_status = 'Cancelled' THEN order_id END) AS cancelled_orders,
            COUNT(DISTINCT CASE WHEN order_status = 'Returned' THEN order_id END) AS returned_orders
        FROM transactions
    """)
    summary = dict(cur.fetchone())
    summary["aov"] = round(summary["total_revenue"] / summary["valid_orders"], 2)
    summary["profit_margin_pct"] = round((summary["total_profit"] / summary["total_revenue"]) * 100, 2)
    summary["cancellation_rate_pct"] = round((summary["cancelled_orders"] / summary["total_placed_orders"]) * 100, 2)
    summary["return_rate_pct"] = round((summary["returned_orders"] / summary["total_placed_orders"]) * 100, 2)

    conn.close()

    with open(out_tx_path, "w", encoding="utf-8") as f:
        json.dump(compact_rows, f, separators=(",", ":"))

    with open(out_summary_path, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)

    return summary


def main():
    print("Generating synthetic Indian e-commerce dataset...")
    rows = generate_dataset(target_orders=9300)
    print(f"Generated {len(rows)} transaction rows.")

    csv_path = DATA_DIR / "ecommerce_sales.csv"
    db_path = DATA_DIR / "ecommerce_sales.db"
    schema_path = SQL_DIR / "schema.sql"
    xlsx_data_path = DATA_DIR / "ecommerce_sales.xlsx"
    xlsx_pbi_path = POWERBI_DIR / "ecommerce_sales.xlsx"
    tx_json_path = PUBLIC_DATA_DIR / "transactions.json"
    summary_json_path = SRC_DATA_DIR / "sqlSummary.json"

    save_csv(rows, csv_path)
    save_sqlite(rows, db_path, schema_path)
    save_excel(rows, [xlsx_data_path, xlsx_pbi_path])
    summary = save_static_json(db_path, tx_json_path, summary_json_path)

    print("SQL Summary Verification:")
    print(json.dumps(summary, indent=2))
    print(f"Files created:\n - {csv_path}\n - {db_path}\n - {xlsx_data_path}\n - {xlsx_pbi_path}\n - {tx_json_path}")


if __name__ == "__main__":
    main()
