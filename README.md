# Chefaa: Online Pharmacy & Healthcare Store

ASP.NET Core 10 + EF Core (SQL Server) API, React 19 + Tailwind SPA, JWT auth.

## Run
Visual Studio 2026: open `Chefaa.sln`, create the migration once (`backend/setup.ps1`, then Ctrl+C), pick the `Chefaa` launch profile and press F5.

Needs .NET 10 SDK, SQL Server (LocalDB by default) and Node 22+.

1. Backend: `backend/setup.ps1` (Windows) or `sh backend/setup.sh`. First run creates the `InitialCreate` migration; **commit the new `Migrations/` folder**. API: http://localhost:5000, Swagger at `/swagger`.
2. Frontend: `cd frontend && npm ci && npm run dev`, then http://localhost:5173. `npm test` runs the tests.

On Linux or macOS, set `ConnectionStrings__DefaultConnection` to your SQL Server.

Development admin: `admin@pharmacy.local` / `Admin@123` (in `appsettings.Development.json`). For deployment set `Jwt__Key` and your own admin settings.

## Layout
    backend/PharmacyApi/  Controllers, Services/{Accounts,Catalog,Checkout,Orders,Reports}, Models, Dtos, Data, Common
    frontend/src/         api, pages, components, context, reducers, utils, test
    docs/                 CONTRIBUTIONS, CHANGELOG, ERD, DEMO-CHECKLIST

A new database is used (`ChefaaDb`); an older `PharmacyDb` is not touched.
