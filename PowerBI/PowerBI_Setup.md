# Power BI Setup Guide

Follow these steps to recreate the **E-Commerce Sales Analysis Dashboard** in Microsoft Power BI Desktop using the provided dataset, theme, and DAX measures.

## 1. Import Dataset
1. Open **Power BI Desktop**.
2. Click **Get Data** → **Excel Workbook**.
3. Select `PowerBI/ecommerce_sales.xlsx`.
4. In the Navigator window, select the **`Transactions`** sheet and click **Transform Data** (Power Query).

## 2. Power Query Transformations
Verify column data types in Power Query Editor:
- `Order ID`, `Customer ID`, `Product Name`, `Category`, `Subcategory`, `State`, `City`, `Region`, `Payment Method`, `Order Status` → **Text**
- `Order Date` → **Date**
- `Quantity` → **Whole Number**
- `Unit Price`, `Revenue`, `Cost`, `Profit` → **Decimal Number** (or Fixed Decimal Currency)
- `Discount` → **Percentage** (stored as `0.00` to `0.25`)

Click **Close & Apply**.

## 3. Create the Calendar (`DimDate`) Table
In **Modeling** → **New Table**, run:
```dax
DimDate =
ADDCOLUMNS(
    CALENDAR(DATE(2024, 1, 1), DATE(2025, 12, 31)),
    "Year", YEAR([Date]),
    "Month Number", MONTH([Date]),
    "Month Name", FORMAT([Date], "MMM"),
    "Year-Month", FORMAT([Date], "YYYY-MM"),
    "Quarter", "Q" & FORMAT([Date], "Q")
)
```
1. Sort `Month Name` by `Month Number`.
2. Right-click `DimDate` → **Mark as date table** → select `Date`.
3. In **Model View**, drag `DimDate[Date]` onto `Transactions[Order Date]` (One-to-Many `1:*`, single cross-filter direction).

## 4. Import the Theme
1. Go to **View** → **Themes** dropdown → **Browse for themes**.
2. Select `PowerBI/theme.json`.

## 5. Create DAX Measures
1. Create a dedicated measures table (optional) or add measures to `Transactions`.
2. Copy each measure from `PowerBI/DAX_Measures.txt`.
3. Set currency format string on monetary measures (`Total Revenue`, `Total Profit`, `Average Order Value (AOV)`, `Average Customer LTV`) to `₹#,##0.00; (₹#,##0.00); ₹0`.
4. Set percentage format string (`0.00%`) on margin, growth, cancellation, and return rate measures.

## 6. Validate Numbers Against SQLite
Verify that your unfiltered Power BI cards match `sql/analysis.sql`:
- **Total Revenue**: `₹5,33,54,232.30`
- **Total Profit**: `₹1,18,61,251.72`
- **Total Valid Orders**: `8,229`
- **Average Order Value (AOV)**: `₹6,483.68`
- **Profit Margin %**: `22.23%`
- **Yearly Revenue Growth % (2025 vs 2024)**: `+20.09%`
