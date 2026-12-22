# Changelog

## Backend

| Problem | Why wrong | Fix | Files | Verification |
|---|---|---|---|---|
| Two backends | Different auth, models, database | One `PharmacyApi` | folder layout, ported services | compile check |
| Oversell race | Lost stock updates | Concurrency tokens | `AppDbContext`, middleware | not run |
| Product edit overwrote stock | Undid reservations | Stock preserved on update | `ProductService` | compile check |
| No low-stock list | Task incomplete | New endpoint | `ProductService`, `ProductsController` | compile check |

## Frontend

| Problem | Why wrong | Fix | Files | Verification |
|---|---|---|---|---|
| Individual 4 missing | Spec not met | Inventory, cart, checkout, warning | see CONTRIBUTIONS | tests |
| Two apps and a prototype | Not one system | One React app | `frontend/` | build |
| Mock data | No real integration | Removed | API layer, pages | tests |
| Inline style | Spec asks utility classes | `<progress>` | `RevenueSummary.jsx` | build |

## Database

| Problem | Why wrong | Fix | Files | Verification |
|---|---|---|---|---|
| SQLite and SQL Server | Two sources of truth | SQL Server only | config | not run |
| No migrations | Fresh start failed | Setup script creates them; clear error otherwise | `setup.*`, `Program.cs` | **not run; team must run it** |

## Authentication and security

| Problem | Why wrong | Fix | Files | Verification |
|---|---|---|---|---|
| Two JWT setups | Tokens rejected | One | `Program.cs` | not run |
| Secrets in main settings | Leak risk | Dev-only file; empty key refused | `appsettings*.json` | not run |
| Expired token kept | Broken pages | Logout on expiry or 401 | `AuthContext`, `client.js` | expiry tested |

## Integration

| Problem | Why wrong | Fix | Files | Verification |
|---|---|---|---|---|
| Wrong routes, methods, shapes | Pages could not work | One API module | `api/index.js`, pages | tests against fake server only |
| CORS origins missing | Browser blocked | `Cors:Origins` | `appsettings.json` | not run |
| Three error shapes | Messages lost | `{status,message}` | middleware, `Program.cs` | UI side tested |

## Architecture

| Problem | Why wrong | Fix | Files | Verification |
|---|---|---|---|---|
| Large shared files, many classes each | Hard to own | Split by responsibility | `Services/`, `Models/`, `Common/` | compile check |

## UI/UX

| Problem | Why wrong | Fix | Files | Verification |
|---|---|---|---|---|
| Blue app and emerald app | Inconsistent identity | One palette | `index.css`, components | build; **not checked visually** |

## Colours

Before: Individual 2 used blue `#1b4fd8` (hover `#153ea8`, background `#f4f7ff`); Individual 6 used Tailwind emerald.

| Token | HEX | Used by | Why |
|---|---|---|---|
| brand | `#0f766e` | buttons, active nav, header rule, prices | healthcare teal, readable with white |
| brand-dark | `#115e59` | hover | same hue |
| brand-light | `#ccfbf1` | nav hover, role badge | soft accent |
| ink | `#16305e` | text | matches the navy in the logo |
| surface | `#f8fafc` | page background | clean off-white |
| success | `#047857` | success notifications | confirmation |
| warning | `#92400e` on `#fef3c7` | pending, prescription, low stock | attention |
| danger | `#b91c1c` | destructive buttons, errors | risk |

## Framework

Moved to .NET 10: .NET 8 support ended 10 November 2026, and the .NET 10 SDK is the one that could be installed here. Package versions are `10.0.*`; `dotnet restore` has not been run against them. React, Vite and Tailwind are unchanged. No new patterns or libraries were added: there is no repository layer, FluentValidation, Serilog, SignalR or xUnit in the originals, and the requirements don't ask for them. QuestPDF came from the orders repo.

## Removed

- `GET /api/admin/dashboard` and `DashboardService` (replaced by `/api/admin/reports/*`).
- `GET /api/orders` and `POST /api/orders/{id}/cancel` (now under `/api/orders/my`).
- Orders repo: its `Program.cs`, `DbContext`, models, seed data (`DbSeeder`, `pharmacy.db`) and Identity password hashing. Its sample accounts do not exist in the new database. Your original files and repo are untouched.
- Frontend mocks, axios, Bootstrap, demo role switch, `chefaa-simple`.

## Files

### New
- `backend/setup.ps1`
- `backend/setup.sh`
- `frontend/src/api/index.js`
- `frontend/src/components/AddToCartButton.jsx`
- `frontend/src/components/CategoryManager.jsx`
- `frontend/src/components/LowStockAlert.jsx`
- `frontend/src/components/ProductForm.jsx`
- `frontend/src/context/CartContext.jsx`
- `frontend/src/pages/CartPage.jsx`
- `frontend/src/pages/CheckoutPage.jsx`
- `frontend/src/pages/InventoryPage.jsx`
- `frontend/src/reducers/cartReducer.js`
- `frontend/src/utils/format.js`
- `frontend/src/utils/validation.js`

### Unchanged (possibly moved)
- `backend/PharmacyApi/Controllers/AuthController.cs ← PharmacyApi`
- `backend/PharmacyApi/Controllers/CategoriesController.cs ← PharmacyApi`
- `backend/PharmacyApi/Controllers/ProfileController.cs ← PharmacyApi`
- `backend/PharmacyApi/GlobalUsings.cs ← PharmacyApi`
- `backend/PharmacyApi/Models/Enums.cs ← PharmacyApi`
- `frontend/.gitignore ← chefaa-p6`
- `frontend/package-lock.json ← chefaa-p6`
- `frontend/package.json ← chefaa-p6`
- `frontend/public/favicon.svg ← chefaa-client`
- `frontend/src/assets/chefaa-logo.png`
- `frontend/src/components/useLoad.js ← chefaa-p6`
- `frontend/src/utils/jwt.js ← chefaa-client`
- `frontend/vite.config.js ← chefaa-p6`

### Modified, moved or ported
- `README.md ← PharmacyApi, chefaa-client, chefaa-p6`
- `backend/PharmacyApi/Common/DateRange.cs ← orders-repo`
- `backend/PharmacyApi/Controllers/AdminOrdersController.cs ← orders-repo`
- `backend/PharmacyApi/Controllers/MyOrdersController.cs ← orders-repo`
- `backend/PharmacyApi/Controllers/OrdersController.cs ← PharmacyApi`
- `backend/PharmacyApi/Controllers/ProductsController.cs ← PharmacyApi`
- `backend/PharmacyApi/Controllers/ReceiptsController.cs ← orders-repo`
- `backend/PharmacyApi/Controllers/ReportsController.cs ← orders-repo`
- `backend/PharmacyApi/Data/AppDbContext.cs ← PharmacyApi`
- `backend/PharmacyApi/Data/DbSeeder.cs ← PharmacyApi`
- `backend/PharmacyApi/Dtos/OrderDtos.cs ← orders-repo`
- `backend/PharmacyApi/Dtos/ReportDtos.cs ← orders-repo`
- `backend/PharmacyApi/PharmacyApi.csproj ← PharmacyApi`
- `backend/PharmacyApi/Program.cs ← PharmacyApi, orders-repo`
- `backend/PharmacyApi/Properties/launchSettings.json ← orders-repo`
- `backend/PharmacyApi/Services/Orders/CustomerOrderService.cs ← orders-repo`
- `backend/PharmacyApi/Services/Orders/ICustomerOrderService.cs ← orders-repo`
- `backend/PharmacyApi/Services/Orders/IPharmacistOrderService.cs ← orders-repo`
- `backend/PharmacyApi/Services/Orders/OrderQueryExtensions.cs ← orders-repo`
- `backend/PharmacyApi/Services/Orders/PharmacistOrderService.cs ← orders-repo`
- `backend/PharmacyApi/Services/Reports/IReceiptService.cs ← orders-repo`
- `backend/PharmacyApi/Services/Reports/IReportService.cs ← orders-repo`
- `backend/PharmacyApi/Services/Reports/ReceiptService.cs ← orders-repo`
- `backend/PharmacyApi/Services/Reports/ReportService.cs ← orders-repo`
- `backend/PharmacyApi/appsettings.Development.json (new content)`
- `backend/PharmacyApi/appsettings.json ← PharmacyApi, orders-repo`
- `frontend/.env.example ← chefaa-p6`
- `frontend/index.html ← chefaa-client, chefaa-p6`
- `frontend/src/App.jsx ← chefaa-client, chefaa-p6`
- `frontend/src/api/client.js ← chefaa-p6`
- `frontend/src/components/InvoiceButton.jsx ← chefaa-p6`
- `frontend/src/components/Layout.jsx ← chefaa-p6`
- `frontend/src/components/Pagination.jsx ← chefaa-client`
- `frontend/src/components/ProductCard.jsx ← chefaa-client`
- `frontend/src/components/ProtectedRoute.jsx ← chefaa-client`
- `frontend/src/components/ui.jsx ← chefaa-p6`
- `frontend/src/context/AuthContext.jsx ← chefaa-client, chefaa-p6`
- `frontend/src/context/NotificationContext.jsx ← chefaa-p6`
- `frontend/src/index.css ← chefaa-p6`
- `frontend/src/main.jsx ← chefaa-client, chefaa-p6`
- `frontend/src/pages/CatalogPage.jsx ← chefaa-client`
- `frontend/src/pages/Dashboard.jsx ← chefaa-p6`
- `frontend/src/pages/LoginPage.jsx ← chefaa-client`
- `frontend/src/pages/ManageOrders.jsx ← chefaa-p6`
- `frontend/src/pages/MyOrders.jsx ← chefaa-p6`
- `frontend/src/pages/ProductDetailPage.jsx ← chefaa-client`
- `frontend/src/pages/ProfilePage.jsx ← chefaa-client`
- `frontend/src/pages/RegisterPage.jsx ← chefaa-client`
- `frontend/src/pages/RevenueSummary.jsx ← chefaa-p6`
- `frontend/src/test/app.test.jsx ← chefaa-p6`
- `frontend/src/test/setup.js ← chefaa-p6`
- `frontend/src/utils/status.js ← chefaa-p6`

### Split or merged from a larger file
- `backend/PharmacyApi/Common/AppException.cs`
- `backend/PharmacyApi/Common/ClaimsExtensions.cs`
- `backend/PharmacyApi/Common/ExceptionMiddleware.cs`
- `backend/PharmacyApi/Common/JwtSettings.cs`
- `backend/PharmacyApi/Common/Paging.cs`
- `backend/PharmacyApi/Common/Roles.cs`
- `backend/PharmacyApi/Dtos/AccountDtos.cs`
- `backend/PharmacyApi/Dtos/CatalogDtos.cs`
- `backend/PharmacyApi/Dtos/CheckoutDtos.cs`
- `backend/PharmacyApi/Models/Category.cs`
- `backend/PharmacyApi/Models/Order.cs`
- `backend/PharmacyApi/Models/OrderItem.cs`
- `backend/PharmacyApi/Models/Product.cs`
- `backend/PharmacyApi/Models/User.cs`
- `backend/PharmacyApi/Services/Accounts/AuthService.cs`
- `backend/PharmacyApi/Services/Accounts/IAuthService.cs`
- `backend/PharmacyApi/Services/Accounts/IProfileService.cs`
- `backend/PharmacyApi/Services/Accounts/ProfileService.cs`
- `backend/PharmacyApi/Services/Catalog/CategoryService.cs`
- `backend/PharmacyApi/Services/Catalog/ICategoryService.cs`
- `backend/PharmacyApi/Services/Catalog/IProductService.cs`
- `backend/PharmacyApi/Services/Catalog/ProductService.cs`
- `backend/PharmacyApi/Services/Checkout/IOrderService.cs`
- `backend/PharmacyApi/Services/Checkout/OrderService.cs`

### Not carried over (every other original file)
- `PharmacyApi: Common/Common.cs`
- `PharmacyApi: Controllers/AdminController.cs`
- `PharmacyApi: Dtos/Dtos.cs`
- `PharmacyApi: Models/Entities.cs`
- `PharmacyApi: Services/DashboardService.cs`
- `chefaa-client: .env`
- `chefaa-client: eslint.config.js`
- `chefaa-client: public/icons.svg`
- `chefaa-client: src/api/axiosClient.js`
- `chefaa-client: src/api/productApi.js`
- `chefaa-client: src/api/userApi.js`
- `chefaa-client: src/assets/hero.png`
- `chefaa-client: src/assets/react.svg`
- `chefaa-client: src/assets/vite.svg`
- `chefaa-client: src/components/Navbar.jsx`
- `chefaa-client: src/styles.css`
- `chefaa-p6: src/api/mock.js`
- `chefaa-p6: src/components/RequireRole.jsx`
- `orders-repo: Common/ClaimsPrincipalExtensions.cs`
- `orders-repo: Common/ExceptionHandlingMiddleware.cs`
- `orders-repo: Data/PharmacyDbContext.cs`
- `orders-repo: pharmacy.db`
- `orders-repo: pharmacy_web_project.csproj`
- `orders-repo: pharmacy_web_project.http`
- `chefaa-simple/` (whole prototype)
- `chefaa-p6/screenshots/` (old screens)
