# Setup on Windows with XAMPP

For teammates. About fifteen minutes from nothing to the running shop.

## 1. Install the .NET SDK

1. Download the .NET 10 SDK (x64 installer) from https://dotnet.microsoft.com/download/dotnet/10.0 and run it.
2. Open a new Command Prompt and check it:

```
dotnet --version
```

It should print a version that starts with `10.0`.

## 2. Start MySQL in XAMPP

1. Open the XAMPP Control Panel.
2. Click **Start** next to **Apache** and **MySQL**. Both names turn green.

MySQL must stay on port 3306 with user `root` and no password, which is the XAMPP default. If you set a root password before, see the last section.

## 3. Import the database through phpMyAdmin

1. Open http://localhost/phpmyadmin.
2. Stay on the home page. Do not click a database on the left first, because the script creates `ukay_shop_db` itself.
3. Open the **Import** tab.
4. Click **Choose File** and pick `database/ukay_shop_db.sql` from the project (you get it in step 4, so do that step first if you have not cloned yet).
5. Leave every option as it is and click **Import** at the bottom.
6. `ukay_shop_db` now shows on the left with 7 tables and 2 views. The **Routines** tab lists 2 procedures and the **Triggers** tab lists 2 triggers.

If the import stops with "table already exists", the database is already there from an earlier try. Select `ukay_shop_db`, open **Operations**, click **Drop the database**, then import again from the home page.

## 4. Clone the project

```
git clone https://github.com/lauurnce/my-side-projects.git
cd my-side-projects\ukay-shop
```

## 5. Run the app

```
dotnet run --project src\UkayShop.Api
```

The first run downloads the packages, so give it a minute. When it prints `Now listening on: http://localhost:5025`, open http://localhost:5025 in your browser. Keep the Command Prompt window open while you use the shop, and press Ctrl+C in it to stop.

## 6. Register the two demo accounts

The sample users in the database cannot log in, so make two of your own.

1. Go to http://localhost:5025/register.html.
2. Register with the email `admin@ukayshop.test`. Use any password with at least 8 characters, and a contact number with digits only.
3. Click **Log out**.
4. Register again with the email `customer@ukayshop.test`.

Both are customers at this point.

## 7. Run demo_accounts.sql

This turns `admin@ukayshop.test` into an admin.

1. In phpMyAdmin, click `ukay_shop_db` on the left so it is selected.
2. Open the **Import** tab, choose `database/demo_accounts.sql`, and click **Import**.
3. It reports 1 row affected.
4. In the shop, log out and log in as `admin@ukayshop.test`. The **Admin** link is now in the navigation.

## If something goes wrong

| What you see | What to do |
| --- | --- |
| `Unable to connect to any of the specified MySQL hosts` | MySQL is not running. Start it in the XAMPP Control Panel. |
| `Access denied for user 'root'` | Your root account has a password. Open `src\UkayShop.Api\appsettings.Development.json` and put it after `Password=` in the `Default` connection string. Do not commit that change. |
| `Unknown database 'ukay_shop_db'` | The import did not run. Repeat step 3. |
| MySQL will not start in XAMPP | Another program is using port 3306, often a separate MySQL install. Stop that service in Windows Services and start XAMPP's MySQL again. |
| `Failed to bind to address http://localhost:5025` | The app is already running in another window. Close that one. |
| Admin link does not appear | Step 7 was run before registering, or the database was not selected. Register first, then run the script again with `ukay_shop_db` selected, then log out and in. |
