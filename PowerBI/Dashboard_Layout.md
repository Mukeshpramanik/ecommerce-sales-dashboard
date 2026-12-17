# Power BI Dashboard Layout Specification

Design canvas: **16:9 (1280 × 720 px)** · Theme: `PowerBI/theme.json` (Clean white cards `#FFFFFF` on `#F8FAFC` canvas, `#0F172A` Navy navigation/headers, `#0D9488` Teal primary accents).

---

## Page 1: Executive Overview
- **Left Navigation Rail (Width: 180px, Navy `#0F172A`)**: Page navigator buttons + Year (`2024`/`2025`), Region, Category slicers.
- **Top KPI Row (7 Cards)**:
  1. `Total Revenue`
  2. `Total Profit`
  3. `Total Valid Orders`
  4. `Average Order Value (AOV)`
  5. `Total Active Customers`
  6. `Profit Margin %`
  7. `Monthly Revenue Growth % (MoM)`
- **Middle Row**:
  - Left (65%): **Area Chart** — Monthly Revenue & Profit (`DimDate[Year-Month]` on X-axis).
  - Right (35%): **Donut Chart** — Revenue by `Category`.
- **Bottom Row**:
  - Left (50%): **Clustered Column Chart** — `Region` Revenue vs Profit.
  - Right (50%): **Horizontal Bar Chart** — Top 10 `Product Name` by `[Total Revenue]`.

## Page 2: Sales Analytics
- **KPI Strip**: `Yearly Revenue Growth % (YoY)`, `Monthly Revenue Growth % (MoM)`, `Cancellation Rate %`, `Return Rate %`.
- **Visuals**:
  - **Line Chart**: 2024 vs 2025 Monthly Revenue comparison (`Month Name` on X-axis, `Year` in Legend).
  - **Waterfall / Column Chart**: MoM Growth % by `Year-Month` (conditional formatting: Teal >= 0%, Rose < 0%).
  - **Line & Clustered Column Chart**: Revenue vs Profit Margin % by Discount Tier.
  - **Matrix**: Order Status breakdown (`Delivered`, `Shipped`, `Processing`, `Cancelled`, `Returned`).

## Page 3: Product Analysis
- **Visuals**:
  - **Combo Chart**: Revenue, Profit, and `Profit Margin %` by `Category`.
  - **Treemap**: `Category` → `Subcategory` revenue hierarchy.
  - **Matrix Table**: All 48 SKUs with `Total Valid Orders`, `Total Units Sold`, `Total Revenue`, `Total Profit`, and `Profit Margin %`.

## Page 4: Customer & Payment Analysis
- **Visuals**:
  - **Clustered Column Chart**: Orders & Cancellation Rate % by `Payment Method` (highlighting UPI dominance & COD cancellation risk).
  - **Customer Leaderboard Table**: Top `Customer ID` rows by `[Total Revenue]`, `[Total Valid Orders]`, and `[Average Order Value (AOV)]`.

## Page 5: Regional Analysis
- **Visuals**:
  - **Filled / Bubble Map (India)**: `State` plotted by `[Total Revenue]`.
  - **Horizontal Bar Chart**: Top 10 Indian States by `[Total Revenue]`.
  - **City Matrix**: `City`, `State`, `Region`, `Total Valid Orders`, `AOV`, `Total Revenue`, `Profit Margin %`.
