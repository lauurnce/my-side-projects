# Deployment

The shop runs on Railway as one project named `ukay-shop` with two services.

| Service | What it is |
| --- | --- |
| `web` | The ASP.NET Core app, built from the `Dockerfile` in this folder |
| `MySQL` | MySQL 9.7 from the official image, with a 0.5 GB volume |

Live URL: https://web-production-8fb936b4.up.railway.app

`web` talks to `MySQL` over Railway's private network. The database has no public address unless you open one for a reset.

## Secrets

Nothing secret is in this repository.

| Secret | Where it lives |
| --- | --- |
| Database root password | Railway, `MySQL` service, variable `MYSQL_ROOT_PASSWORD` |
| App connection string | Railway, `web` service, variable `ConnectionStrings__Default`, which references the `MySQL` variables |
| Demo account passwords | Shared within the group, not written down here |

## Demo accounts

| Role | Email |
| --- | --- |
| Admin | `admin@ukayshop.test` |
| Customer | `customer@ukayshop.test` |

The passwords on the hosted site differ from the local ones. Ask the project owner for them.

## Redeploy

You need the Railway CLI and access to the project.

```
npm install -g @railway/cli
railway login
cd ukay-shop
railway link
railway up --service web --ci
```

`railway link` asks for the project once. `railway up` uploads this folder, builds the image and replaces the running app. To restart without new code, run `railway redeploy --service web --yes`.

Everyone is logged out after a redeploy or restart, because the cookie signing keys are created when the app starts. Carts stay, since they are kept in the browser.

## Reset the database

Docker must be running, because the commands use the MySQL client from the `mysql:8.4` image.

1. Open a temporary public address for the database and note the endpoint it prints.

   ```
   railway tcp-proxy create --port 3306 --service MySQL
   ```

2. Copy `MYSQL_ROOT_PASSWORD` from the `MySQL` service variables in the Railway dashboard and put it in your shell.

   ```
   export MYSQL_PWD='paste the password here'
   ```

3. Drop the database and import the two files. Replace `HOST` and `PORT` with the endpoint from step 1.

   ```
   docker run --rm -i -e MYSQL_PWD mysql:8.4 mysql -h HOST -P PORT -u root -e "DROP DATABASE IF EXISTS ukay_shop_db"
   docker run --rm -i -e MYSQL_PWD mysql:8.4 mysql -h HOST -P PORT -u root < database/ukay_shop_db.sql
   docker run --rm -i -e MYSQL_PWD mysql:8.4 mysql -h HOST -P PORT -u root < database/product_photos.sql
   ```

4. Register the two demo accounts again on the live site, using the register page.

5. Promote the admin account.

   ```
   docker run --rm -i -e MYSQL_PWD mysql:8.4 mysql -h HOST -P PORT -u root ukay_shop_db < database/demo_accounts.sql
   ```

6. Close the public address. Get its id from the list command.

   ```
   railway tcp-proxy list --service MySQL
   railway tcp-proxy delete ID --service MySQL --yes
   unset MYSQL_PWD
   ```

After a reset the database holds 7 tables, 2 views, 2 procedures, 2 triggers, 70 products and 8 seed orders.

## Limits

- On Railway's free plan a service sleeps after 5 to 10 idle minutes and wakes on the next request, so the first page load after a quiet spell is slow and everyone is logged out.
- The free plan gives 0.5 GB of memory per service and $5 of usage a month. When the usage runs out the services stop until the next billing cycle.
- Order dates on the hosted site are stored in UTC, eight hours behind Philippine time.
