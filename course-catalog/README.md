# Course Catalog

A mini course catalog for COMP 016 Web Development. Users list, add, edit and delete courses. An Angular client talks to an ASP.NET Core Web API, which stores the courses in SQL Server Express through EF Core.

## Stack

| Part | Technology | Version |
| --- | --- | --- |
| API | ASP.NET Core Web API on .NET | 10 (SDK 10.0.405) |
| Data access | EF Core with the SQL Server provider | 10.0.16 |
| Database | SQL Server Express | 2022 |
| Client | Angular with TypeScript | Angular 22, TypeScript 6 |
| API tests | xUnit with `Microsoft.AspNetCore.Mvc.Testing` | xUnit 2.9 |
| Client tests | Vitest through `ng test` | Vitest 5 |

## Project structure

```
course-catalog/
  CourseCatalog.slnx
  global.json
  Directory.Build.props
  compose.yaml
  .env.example
  .config/dotnet-tools.json
  src/CourseCatalog.Api/
    Program.cs
    Controllers/CoursesController.cs
    Models/Course.cs
    Dtos/
    Data/CatalogDbContext.cs
    Data/Migrations/
    CourseCatalog.Api.http
  tests/CourseCatalog.Api.Tests/
  client/
    src/app/courses/
    src/environments/
```

- `Controllers/CoursesController.cs` holds the five endpoints.
- `Dtos/` holds the request and response records and the title validation attribute.
- `Data/Migrations/` holds the EF Core migration that creates the `Courses` table.
- `client/src/app/courses/` holds the course service, the list, the form and their tests.
- `CourseCatalog.Api.http` holds twelve sample requests for an HTTP client. Run "Create a course" first, then set `@courseId` at the top of the file to the id it returns.

## Prerequisites

- .NET SDK 10.0.405 or a later 10.0 feature release
- Node.js 22.22.3 or later in the 22 line, or 24.15 or later in the 24 line, with npm
- Windows: SQL Server Express 2022 with the instance name `SQLEXPRESS`
- macOS: Docker Desktop. On Apple Silicon, turn on Rosetta in Settings, General, "Use Rosetta for x86_64/amd64 emulation".

## Database setup

Run every command from the `course-catalog` folder. Restore the EF Core command line tool once:

```
dotnet tool restore
```

### Windows with SQL Server Express

The default connection string in `src/CourseCatalog.Api/appsettings.json` uses the local `SQLEXPRESS` instance with Windows authentication, so no password is needed.

```
dotnet ef database update --project src/CourseCatalog.Api
```

### macOS with the container

1. Copy `.env.example` to `.env` and set `MSSQL_SA_PASSWORD`. SQL Server needs at least 8 characters with upper case, lower case and digits. Use letters and digits only, so the value is safe inside a connection string.
2. Start the database and wait until it is healthy:

```
docker compose up -d --wait
```

3. Save the connection string in user-secrets. It stays out of the repository.

```
set -a; source .env; set +a
dotnet user-secrets set "ConnectionStrings:CourseCatalog" "Server=localhost,1433;Database=CourseCatalog;User Id=sa;Password=$MSSQL_SA_PASSWORD;TrustServerCertificate=True" --project src/CourseCatalog.Api > /dev/null
```

4. Create the database and the table from the migration:

```
dotnet ef database update --project src/CourseCatalog.Api
```

## Run the app

Start the API in one terminal:

```
dotnet run --project src/CourseCatalog.Api
```

- API: `http://localhost:5080/api/courses`
- Swagger UI: `http://localhost:5080/swagger`
- OpenAPI document: `http://localhost:5080/openapi/v1.json`

Start the client in a second terminal:

```
cd client
npm install
npm start
```

Open `http://localhost:4200`.

## Run the tests and checks

API tests. They need the database server running. They use their own database, `CourseCatalog_Tests`, and never touch `CourseCatalog`.

```
dotnet test CourseCatalog.slnx
```

Client tests and checks, from `client/`:

```
npm test
npm run lint
npm run format:check
npm run build
```

Formatting and build checks for the API:

```
dotnet build CourseCatalog.slnx
dotnet format CourseCatalog.slnx --verify-no-changes
```

## Endpoints

The base route is `/api/courses`. Bodies are JSON in camelCase.

| Method | Route | Success | Errors |
| --- | --- | --- | --- |
| GET | /api/courses | 200, an array ordered by title, then id | |
| GET | /api/courses/{id} | 200 | 404 |
| POST | /api/courses | 201, a Location header and the created course | 400 |
| PUT | /api/courses/{id} | 204 | 400, 404 |
| DELETE | /api/courses/{id} | 204 | 404 |

Request body:

```json
{ "title": "Web Development", "description": "Build web apps with ASP.NET Core and Angular." }
```

Response body:

```json
{ "id": 1, "title": "Web Development", "description": "Build web apps with ASP.NET Core and Angular." }
```

Every error is `application/problem+json`. A 400 lists the field errors under `errors.title`.

## Validation rules

- `title` is required. It is trimmed, then it must be 3 to 100 characters long.
- `description` is optional. It is trimmed, and a blank value is stored as null.
- The API and the client use the same messages:
  - `Title is required.`
  - `Title must be between 3 and 100 characters.`
- The client checks the title before it sends a request. The API checks it again.

## Error messages in the client

| Situation | Message |
| --- | --- |
| The API does not answer | Cannot reach the server. Check that the API is running. |
| The course was already deleted | This course no longer exists. |
| The API rejects the title | The validation message from the API |
| Anything else | Something went wrong. Please try again. |

## Troubleshooting

- **`dotnet ef` is not found.** Run `dotnet tool restore` from `course-catalog`. The tool manifest lives in `.config/dotnet-tools.json`.
- **The API stops with "Connection string 'CourseCatalog' is missing."** On macOS, run the user-secrets step again. On Windows, check `appsettings.json`.
- **The API cannot log in to SQL Server on macOS.** The password in user-secrets no longer matches `.env`. Run the user-secrets step again. If you changed `.env` after the first start, the container still uses the old password until you remove its volume with `docker compose down -v`, which deletes the data.
- **The container exits or stays unhealthy on Apple Silicon.** Turn on Rosetta in Docker Desktop and stay on the 2022 image.
- **The API cannot find the SQL Server instance on Windows.** Check that the SQL Server (SQLEXPRESS) service is running. For an instance with another name, save your own connection string: `dotnet user-secrets set "ConnectionStrings:CourseCatalog" "Server=localhost\<instance>;Database=CourseCatalog;Trusted_Connection=True;TrustServerCertificate=True" --project src/CourseCatalog.Api`. The API, `dotnet ef` and the tests all read it.
- **Port 1433 is already in use.** Stop the other SQL Server, or change the port in `compose.yaml` and in the connection string.
- **The client shows "Cannot reach the server."** Start the API. The client expects it at `http://localhost:5080`, set in `client/src/environments/environment.development.ts`.
- **The browser blocks requests with a CORS error.** The API allows only `http://localhost:4200` in Development. Run the client on that port, or add your origin to `Cors:AllowedOrigins` in `appsettings.Development.json`.
- **A validation error uses the key `title`, not `Title`.** Error keys follow the camelCase JSON names. Read `errors.title` in a client.
- **`dotnet test` fails with a connection error.** Start the database first. The tests drop and recreate `CourseCatalog_Tests` at the start of each run, on the same server as the app.
