# Power BI Data Model Architecture

## Star Schema Overview
To support accurate DAX time intelligence (`DATEADD`, `SAMEPERIODLASTYEAR`) and multi-dimensional slicing, the Power BI model uses a clean **Star Schema** centered on the `Transactions` fact table linked to a `DimDate` calendar table (with optional normalized dimension views for Geography, Product, and Customer).

```
                 +----------------------+
                 |       DimDate        |
                 |----------------------|
                 | Date (PK)            |
                 | Year                 |
                 | Month Number         |
                 | Month Name           |
                 | Year-Month           |
                 | Quarter              |
                 +----------+-----------+
                            | 1
                            |
                            | *
                 +----------v-----------+
                 |     Transactions     |
                 |----------------------|
                 | Order ID             |
                 | Order Date (FK)      |
                 | Customer ID          |
                 | Product Name         |
                 | Category             |
                 | Subcategory          |
                 | State / City / Region|
                 | Quantity             |
                 | Unit Price           |
                 | Discount             |
                 | Revenue              |
                 | Cost                 |
                 | Profit               |
                 | Payment Method       |
                 | Order Status         |
                 +----------------------+
```

## Cardinality & Filter Direction
- **Relationship**: `DimDate[Date]` (1) → `Transactions[Order Date]` (*)
- **Cross-filter direction**: Single (`DimDate` filters `Transactions`)
- **Referential integrity**: Every transaction date falls strictly within `2024-01-01` to `2025-12-31`.

## Key Modeling Rules
1. **Order Grain vs Line-Item Grain**: Each row in `Transactions` represents one SKU line item within an order (~12,293 rows across 9,300 distinct orders). Never use `COUNTROWS(Transactions)` for order count—always use `DISTINCTCOUNT(Transactions[Order ID])`.
2. **Revenue Recognition Filter**: Cancelled (`7.09%`) and Returned (`4.43%`) orders remain in the fact table so fulfillment & cancellation metrics can be measured accurately, while revenue/profit measures explicitly exclude `{"Cancelled", "Returned"}`.
3. **Optional Normalized Dimensions**: If scaling to millions of rows, split `Product Name / Category / Subcategory` into `DimProduct` and `City / State / Region` into `DimGeography` using Power Query `Remove Duplicates`.
