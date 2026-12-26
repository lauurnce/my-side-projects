# Architecture

One ASP.NET Core app serves both the pages and the API. The pages never call `fetch` directly: every request goes through `js/api.js`, which sends and reads JSON, carries the session cookie, and throws an error with the status and the ProblemDetails body. Controllers use the scaffolded `UkayShopDbContext` directly. Checkout is the only action with several steps in one transaction, so it lives in `CheckoutService`.

```mermaid
flowchart TB
    subgraph Browser["Browser, served from wwwroot"]
        direction TB
        Pages["Pages<br/>index, login, register, cart, orders, admin"]
        Modules["Page modules<br/>catalog, cart-page, orders, admin-products, admin-orders<br/>session, forms, cart, dom"]
        Api["js/api.js<br/>fetch wrapper: JSON, same-origin cookie, ApiError"]
        Pages --> Modules --> Api
    end

    subgraph App["UkayShop.Api, ASP.NET Core"]
        direction TB
        Cookie["Cookie authentication<br/>401 and 403 instead of redirects"]
        Controllers["Controllers<br/>Health, Categories, Products, Auth, Orders"]
        Checkout["CheckoutService<br/>one transaction per order"]
        Context["UkayShopDbContext<br/>EF Core, scaffolded, Pomelo provider"]
        Cookie --> Controllers
        Controllers --> Checkout
        Controllers --> Context
        Checkout --> Context
    end

    subgraph Database["MySQL, ukay_shop_db"]
        direction TB
        Tables["Tables<br/>Users, Categories, Products, Orders,<br/>Order_Items, Payments, Order_Status_Log"]
        Views["Views<br/>Customer_Directory, Order_Summary"]
        Procedures["Stored procedures<br/>GetOrdersByCustomer, ConfirmPayment"]
        Triggers["Triggers<br/>Before_Order_Item_Insert, After_Order_Status_Update"]
        Views --> Tables
        Procedures --> Views
        Procedures --> Tables
        Triggers --> Tables
    end

    Api -- "HTTP, JSON, /api/..." --> Cookie
    Context -- "queries and SELECT ... FOR UPDATE" --> Tables
    Context -- "admin order list" --> Views
    Context -- "CALL for my orders and confirm payment" --> Procedures
    Tables -. "fire on insert and update" .-> Triggers
```

## Where each database object is used

| Object | Used by |
| --- | --- |
| `Order_Summary` view | `GET /api/orders`, and inside `GetOrdersByCustomer` |
| `Customer_Directory` view | Scaffolded as an entity; no endpoint reads it yet |
| `GetOrdersByCustomer` procedure | `GET /api/orders/mine` |
| `ConfirmPayment` procedure | `POST /api/orders/{id}/confirm-payment`; its Alert text decides 204 or 409 |
| `Before_Order_Item_Insert` trigger | Last guard on stock during checkout; its SQLSTATE 45000 error becomes 409 |
| `After_Order_Status_Update` trigger | Writes `Order_Status_Log` on every status change, from the app or from `ConfirmPayment` |
