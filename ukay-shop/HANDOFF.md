# Handoff

Online Ukay-Ukay Shop Ordering System, COMP 018 Database Administration, Group 14.

Written on 2026-12-27. State of `main` at commit `72fb240`, 77 commits touching this folder, 147 tracked files.

## Status

The project is finished through Step 10 and is live.

| | |
| --- | --- |
| Live site | https://web-production-8fb936b4.up.railway.app |
| Repository | https://github.com/lauurnce/my-side-projects, folder `ukay-shop`, branch `main` |
| Local run | `dotnet run --project src/UkayShop.Api`, then http://localhost:5025 |
| Data | 70 products, 7 categories, 8 seed orders, same on local and hosted |
| Open work | None required. See "Known gaps" for optional items. |

## What it is

An ASP.NET Core Web API on .NET 10 that also serves a plain HTML, CSS and JavaScript frontend from `wwwroot`. It reads an existing MySQL-compatible database through EF Core, database first, with the Pomelo provider. Login uses cookie authentication with two roles, Customer and Admin.

The database is the source of truth. The schema in `database/ukay_shop_db.sql` was never changed and there are no migrations. The app uses its views, stored procedures and triggers directly:

- `Order_Summary` view for the admin order list
- `GetOrdersByCustomer` procedure for a customer's orders
- `ConfirmPayment` procedure for confirming a payment
- `After_Order_Status_Update` trigger writes the status log, so the code never does
- `Before_Order_Item_Insert` trigger rejects an item when stock is short

## What was built, step by step

| Step | Result |
| --- | --- |
| 0 | Tools checked, database imported, package versions pinned |
| 1 | Solution, API project, scaffolded entities, static files, `/api/health` |
| 2 | Read-only catalog: categories, product list with search and category filter, product by id |
| 3 | Register, login, logout, current user, with 401 and 403 instead of redirects |
| 4 | Admin create, update and delete for products; delete is blocked with 409 when a product is in an order |
| 5 | Checkout in one transaction with row locks, my orders, admin order list, payment confirmation, status moves |
| 6 | Frontend: shop, cart, my orders, admin, login, register |
| 7 | Cleanup, README, Windows setup guide, architecture diagram |
| 8 | Product photos in a square frame, placeholder image removed |
| 9 | Restyle to a flat-lay catalogue look with category chips |
| After 9 | Palette changed to warm cream, sage and taupe; 54 more products added with photos |
| 10 | Dockerfile, production settings, deployment to Railway, deployment guide |

Every step ended with a gate of real checks that all passed before moving on.

## Where things are

| Path | Contents |
| --- | --- |
| `src/UkayShop.Api/Program.cs` | Startup: database, cookie auth, production settings |
| `src/UkayShop.Api/Controllers/` | Health, Categories, Products, Auth, Orders |
| `src/UkayShop.Api/Services/CheckoutService.cs` | The checkout transaction |
| `src/UkayShop.Api/Data/` | Scaffolded `UkayShopDbContext` plus a partial class with the hand-written mappings |
| `src/UkayShop.Api/Models/Entities/` | Scaffolded entities, never edited by hand |
| `src/UkayShop.Api/Dtos/` | Request and response records |
| `src/UkayShop.Api/wwwroot/` | Six pages, one stylesheet, JavaScript modules, product photos `p01.jpg` to `p76.jpg` |
| `database/ukay_shop_db.sql` | Schema and seed data, unmodified |
| `database/product_photos.sql` | Renames the first 16 products and inserts products 23 to 76 |
| `database/demo_accounts.sql` | Promotes `admin@ukayshop.test` to Admin |
| `docs/` | Windows setup, architecture diagram, deployment guide |
| `Dockerfile` | Two-stage build used by Railway |

## Database setup order

1. Import `database/ukay_shop_db.sql`.
2. Import `database/product_photos.sql`. It is safe to run more than once.
3. Register `admin@ukayshop.test` and `customer@ukayshop.test` through the app.
4. Run `database/demo_accounts.sql`.

The eight seed users cannot log in, because their stored hashes are not in the format the app uses.

## Products and photos

| Category | Products |
| --- | --- |
| Tops | 10 |
| Bottoms | 9 |
| Dresses | 2 |
| Outerwear | 6 |
| Shoes | 20 |
| Bags | 5 |
| Accessories | 18 |

- Photo numbers match product ids, except `p17.jpg` to `p22.jpg`, which are spare photos with no product yet.
- Product ids 17 to 22 are unused.
- Names, sizes, conditions, prices and stock for products 23 to 76 were made up for the demo.
- The photos were cropped from reference pictures and outfit boards found online. They are stand-ins for a class demo and several show brand logos.

## Hosting

| | |
| --- | --- |
| Provider | Railway, project `ukay-shop`, on the owner's account |
| Services | `web` (the app) and `MySQL` (MySQL 9.7 with a 0.5 GB volume) |
| Cost | $0 on the trial: $5 of credit for 30 days from 2026-12-27 |
| After the trial | Free plan, 0.5 GB of memory per service, sleeps after 5 to 10 idle minutes |
| Secrets | Railway service variables only; nothing secret is in git |

Redeploy and database reset steps are in `docs/DEPLOYMENT.md`.

The demo account emails are `admin@ukayshop.test` and `customer@ukayshop.test`. The hosted passwords differ from the local ones and neither set is in the repository. Get them from the project owner.

## Rules the code follows

- Controllers use the DbContext directly. There is one service class, for checkout.
- No entity is returned from an endpoint; every response is a record DTO.
- Errors are ProblemDetails with the right status code.
- Scaffolded files are never edited; changes go in the partial class.
- No comments in code, no console logging, no inline styles or inline event handlers.
- The frontend calls the API only through `wwwroot/js/api.js`.
- One commit per change, pushed after each passed gate.

## Known gaps

- **Logins reset on restart.** Cookie signing keys are created when the app starts, so a redeploy, restart or wake from sleep logs everyone out. Carts are kept in the browser and survive.
- **Memory after the trial.** MySQL may not fit in 0.5 GB on the free plan. The fallback is Railway's $5 plan, which is also always on.
- **Cancelling an order does not restore stock** or reverse the payment.
- **Hosted order times are in UTC,** eight hours behind Philippine time.
- **The setup docs do not mention `product_photos.sql`.** `README.md` and `docs/SETUP-WINDOWS-XAMPP.md` still describe importing only the main file, so a teammate following them gets the old 16 product names.
- **Admin form has no stock photo picker.** A new product needs its image path typed in, for example `images/p17.jpg`.
- **Not checked by hand:** keyboard focus and the Escape key on the admin dialogs, the layout in browsers other than Chrome, and the pages after the palette change at 360px.
- **Never tested on Windows.** The Windows guide was written from the Mac setup.
- **The trigger-to-409 path is unreachable through the API,** because the stock check under the row lock always runs first. The trigger itself was confirmed with direct SQL.

## Machine notes for the owner's laptop

- Local database is MariaDB 10.4 from XAMPP on port 3306, root with no password.
- `dotnet-ef` 9.0.23 and the Railway CLI are installed globally, and the CLI is logged in.
- Docker Desktop is used only to test the image and to run the MySQL client against the hosted database.
