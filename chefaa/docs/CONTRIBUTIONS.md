# Contributions by individual

**Read this first.** The source files don't name their authors. "Existing" means code that was already in the project you supplied; "new" and "modified" mean changed during this consolidation (by the AI assistant), not by the team member. Please present it that way.

**Testing level.** Frontend behaviour: tested against a fake server at the `fetch` boundary. Backend: compile-checked against stand-ins for EF Core and BCrypt, never run. `Program.cs`, `AppDbContext.cs` and `ReceiptService.cs` were not compiled.

## Team A

### Individual 1: accounts and browsing (backend)

**1. What existed.** `PharmacyApi` had auth, profile, search and alternatives.

**2. What already worked (by code review).** Registration, login with JWT, role attributes, profile, server-side search, category filter, paging, alternatives.

**3. What was wrong or incomplete.** The second API validated different tokens. 401/403 and validation errors did not match the other errors.

**4–5. What was fixed and changed.** One API and one JWT configuration. All errors are now `{ status, message }`. Secret moved out of `appsettings.json`. Files split one service per file; logic unchanged.

**6–7. Files, classes, interfaces.** `Controllers/AuthController.cs`, `ProfileController.cs`, `ProductsController.cs`; `Services/Accounts/` (`IAuthService`, `AuthService`, `IProfileService`, `ProfileService`); `Services/Catalog/ProductService.cs`; `Program.cs`.

**8. Methods and endpoints.** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/profile`, `GET /api/products`, `GET /api/products/{id}`, `GET /api/products/{id}/alternatives`. The existing profile update and password endpoints are kept (no screen uses them).

**9. Code.**

`backend/PharmacyApi/Services/Catalog/ProductService.cs`
```csharp
        if (q.CategoryId.HasValue)
            query = query.Where(p => p.CategoryId == q.CategoryId.Value);

        if (!string.IsNullOrWhiteSpace(q.Search))
        {
            var term = $"%{q.Search.Trim()}%";
            query = query.Where(p => EF.Functions.Like(p.Name, term) || EF.Functions.Like(p.ActiveIngredient, term));
        }

        if (q.InStockOnly == true)
            query = query.Where(p => p.StockQuantity > 0);
```

`backend/PharmacyApi/Program.cs`
```csharp
    o.Events = new JwtBearerEvents
    {
        OnChallenge = async c =>
        {
            c.HandleResponse();
            c.Response.StatusCode = 401;
            await c.Response.WriteAsJsonAsync(new { status = 401, message = "Please log in." });
        },
        OnForbidden = async c =>
```

**10. Frontend/backend link.** `api.login`, `api.register`, `api.getProfile`, `api.getProducts`, `api.getAlternatives` in `frontend/src/api/index.js`.

### Individual 2: accounts and browsing (frontend)

**1. What existed.** `chefaa-client` (Bootstrap, axios): login, register, profile, catalog, detail, `ProtectedRoute`, `AuthContext`, `Pagination`, `ProductCard`.

**2. What already worked (by code review).** Login and register called the right routes. Search debounce, filtering and paging logic.

**3. What was wrong or incomplete.** Catalog, detail and profile used mock data. Profile called `/users/me`. Errors read the wrong field. No token expiry check. "Add to cart" did nothing.

**4–5. What was fixed and changed.** Pages moved into the single app and restyled with Tailwind; page state logic kept. Mocks and axios removed. Expired or rejected tokens log out.

**6–7. Files, classes, interfaces.** `pages/LoginPage.jsx`, `RegisterPage.jsx`, `ProfilePage.jsx`, `CatalogPage.jsx`, `ProductDetailPage.jsx`; `components/ProtectedRoute.jsx`, `ProductCard.jsx`, `Pagination.jsx`; `context/AuthContext.jsx`; `utils/jwt.js`.

**8. Methods and endpoints.** `useAuth`, `login`, `logout`, `buildUser`, `useLoad`.

**9. Code.**

`frontend/src/context/AuthContext.jsx`
```jsx
function buildUser(token) {
  const data = token && parseJwt(token)
  if (!data || (data.exp && data.exp * 1000 <= Date.now())) return null
  return { role: data[ROLE_CLAIM] || data.role }
}
```

`frontend/src/components/ProtectedRoute.jsx`
```jsx
export default function ProtectedRoute({ roles }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return <Outlet />
}
```

**10. Frontend/backend link.** All calls go through `request()` in `api/client.js`, which adds `Authorization: Bearer <token>`.

## Team B

### Individual 3: inventory and purchasing (backend)

**1. What existed.** `PharmacyApi` already had category and product CRUD, stock adjustment, and transactional checkout with server-side totals and prescription check.

**2. What already worked (by code review).** All of the above in the single-user case.

**3. What was wrong or incomplete.** Two simultaneous checkouts could oversell. Editing a product overwrote its stock. No low-stock list endpoint. No migrations.

**4–5. What was fixed and changed.** `StockQuantity` is a concurrency token (a losing request gets 409). `UpdateAsync` keeps current stock; use the stock endpoint. Added `GetLowStockAsync`. Null order lines rejected. Order reads and status changes moved out of `OrderService` to Individual 5's services.

**6–7. Files, classes, interfaces.** `Controllers/CategoriesController.cs`, `ProductsController.cs`, `OrdersController.cs`; `Services/Catalog/` (`ICategoryService`, `CategoryService`, `IProductService`, `ProductService`); `Services/Checkout/` (`IOrderService`, `OrderService`); `Data/AppDbContext.cs`.

**8. Methods and endpoints.** CRUD on `/api/categories` and `/api/products`; `PATCH /api/products/{id}/stock` `{delta}`; `GET /api/products/low-stock` (10 or fewer, admin); `POST /api/orders`.

**9. Code.**

`backend/PharmacyApi/Data/AppDbContext.cs`
```csharp
            e.Property(x => x.StockQuantity).IsConcurrencyToken();   // blocks overselling
```

`backend/PharmacyApi/Services/Catalog/ProductService.cs`
```csharp
    public async Task<ProductDto> UpdateAsync(int id, ProductRequest req)
    {
        var p = await db.Products.FindAsync(id) ?? throw AppException.NotFound("Product not found.");
        await EnsureCategory(req.CategoryId);
        var currentStock = p.StockQuantity;
        Apply(p, req);
        p.StockQuantity = currentStock;   // stock changes only through AdjustStockAsync
        await db.SaveChangesAsync();
        return await GetAsync(id);
    }
```

`backend/PharmacyApi/Services/Catalog/ProductService.cs`
```csharp
    public async Task<List<ProductDto>> GetLowStockAsync()
    {
        var list = await db.Products.AsNoTracking().Include(p => p.Category)
            .Where(p => p.StockQuantity <= LowStockThreshold)
            .OrderBy(p => p.StockQuantity).ThenBy(p => p.Name)
            .ToListAsync();
        return list.Select(ToDto).ToList();
    }
```

`backend/PharmacyApi/Services/Checkout/OrderService.cs`
```csharp
        await using var tx = await db.Database.BeginTransactionAsync();

        var products = await db.Products.Include(p => p.Category)
            .Where(p => ids.Contains(p.ProductId)).ToDictionaryAsync(p => p.ProductId);

        var order = new Order
        {
            CustomerId = customerId,
            DeliveryAddress = req.DeliveryAddress.Trim(),
            PrescriptionNote = req.PrescriptionNote?.Trim(),
            Status = OrderStatus.PendingApproval
        };

        foreach (var l in lines)
        {
            if (!products.TryGetValue(l.ProductId, out var p))
                throw AppException.BadRequest($"Product {l.ProductId} does not exist.");
            if (p.StockQuantity < l.Quantity)
                throw AppException.BadRequest($"Insufficient stock for '{p.Name}' (available: {p.StockQuantity}).");

            p.StockQuantity -= l.Quantity;   // reserve stock
            order.Items.Add(new OrderItem { ProductId = p.ProductId, Quantity = l.Quantity, UnitPrice = p.Price });
        }

        var needsRx = lines.Any(l => products[l.ProductId].Category.RequiresPrescription);
        if (needsRx && string.IsNullOrWhiteSpace(order.PrescriptionNote))
            throw AppException.BadRequest("A prescription reference/note is required for orders containing restricted drugs.");

        order.TotalPrice = order.Items.Sum(i => i.Quantity * i.UnitPrice);
        db.Orders.Add(order);
        await db.SaveChangesAsync();
        await tx.CommitAsync();

        var saved = await db.Orders.AsNoTracking().WithDetails().FirstAsync(o => o.OrderId == order.OrderId);
```

**10. Frontend/backend link.** Used by the inventory page and checkout.

### Individual 4: inventory and purchasing (frontend)

**The original React implementation was missing.** Only `chefaa-simple` existed: a plain HTML/JavaScript prototype using `localStorage`, with no React and no backend. Everything below was **newly created** during this consolidation. The prototype's rules (stock limit in the cart, prescription note required, low stock at 10 or fewer) were carried over as behaviour. Its files are not in the final project.

#### A. Product and inventory management
Files: `pages/InventoryPage.jsx` (`InventoryPage`, `StockAdjuster`), `components/ProductForm.jsx`, `components/CategoryManager.jsx`.
Endpoints: `GET/POST/PUT/DELETE /products`, `GET/POST/PUT/DELETE /categories`, `PATCH /products/{id}/stock`.
State: `page`, `search`, `editing`, and `version`. `run()` performs a change, shows a notification, then bumps `version` so lists and the warning reload from the server. Loading and errors use `useLoad` and `LoadState`.

`frontend/src/pages/InventoryPage.jsx`
```jsx
  // run a change, notify, then reload every list on the page
  async function run(action, message) {
    try {
      await action()
      notify(message)
      setVersion((v) => v + 1)
      return true
    } catch (e) {
      notify(e.message, 'error')
      return false
    }
  }

```

#### B. Cart with `useReducer` and `useContext`
Files: `reducers/cartReducer.js` (`cartReducer`, `cartTotal`, `cartCount`), `context/CartContext.jsx` (`CartProvider`, `useCart`), `components/AddToCartButton.jsx`, `pages/CartPage.jsx`.
How to explain it: the reducer is a pure function that takes the current lines and an action (`add`, `setQuantity`, `remove`, `sync`, `clear`) and returns new lines. `CartProvider` holds it with `useReducer`, saves it to `localStorage`, and shares it through context so the header, product pages, cart and checkout read the same state. Quantity is always between 1 and the available stock. No endpoint is needed until checkout.

`frontend/src/reducers/cartReducer.js`
```js
export function cartReducer(items, action) {
  switch (action.type) {
    case 'add': {
      const p = action.product
      if (p.stockQuantity <= 0) return items
      const found = items.find((i) => i.productId === p.productId)
      if (!found) return [...items, toLine(p, 1)]
      return items.map((i) => (i === found ? toLine(p, i.quantity + 1) : i))
    }
    case 'setQuantity':
      return items.map((i) => (i.productId === action.productId ? { ...i, quantity: clamp(action.quantity, i.stock) } : i))
    case 'remove':
      return items.filter((i) => i.productId !== action.productId)
    case 'sync': {
      // refresh price and stock from the server; drop deleted or sold-out products
      const fresh = new Map(action.products.map((p) => [p.productId, p]))
      return items
        .filter((i) => fresh.get(i.productId)?.stockQuantity > 0)
        .map((i) => toLine(fresh.get(i.productId), i.quantity))
    }
    case 'clear':
      return []
    default:
      return items
  }
}

// add in piasters to avoid floating point drift; the server calculates the real total
export const cartTotal = (items) => items.reduce((s, i) => s + Math.round(i.price * 100) * i.quantity, 0) / 100
export const cartCount = (items) => items.reduce((s, i) => s + i.quantity, 0)

```
`frontend/src/context/CartContext.jsx`
```jsx
export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, undefined, load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items))
  }, [items])

  const value = { items, dispatch, total: cartTotal(items), count: cartCount(items) }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

```

#### C. Checkout and validation
Files: `pages/CheckoutPage.jsx` (`refresh`, `submit`), `utils/validation.js` (`validateCheckout`).
Endpoints: `GET /products/{id}` to re-check price and stock, `POST /orders` to place the order.
Only product IDs and quantities are sent; the server calculates the total. On failure the cart is kept, the server's message is shown and stock is re-read.

`frontend/src/utils/validation.js`
```js
export function validateCheckout({ deliveryAddress, prescriptionNote }, needsPrescription) {
  if (deliveryAddress.trim().length < 5) return 'Enter a delivery address (at least 5 characters).'
  if (needsPrescription && !prescriptionNote.trim()) return 'A prescription note is required for this order.'
  return ''
}
```
`frontend/src/pages/CheckoutPage.jsx`
```jsx
  async function submit(e) {
    e.preventDefault()
    const problem = validateCheckout(form, needsRx)
    setError(problem)
    if (problem) return
    setBusy(true)
    try {
      const order = await api.checkout({
        deliveryAddress: form.deliveryAddress.trim(),
        prescriptionNote: form.prescriptionNote.trim() || null,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      })
      placed.current = true
      dispatch({ type: 'clear' })
      notify(`Order #${order.orderId} placed.`)
      navigate('/my-orders', { replace: true })
    } catch (err) {
      setError(err.message)
      await refresh(items).catch(() => {}) // stock may have changed
    } finally {
      setBusy(false)
    }
  }

```

#### D. Low-stock warning
File: `components/LowStockAlert.jsx`, shown to admins on the dashboard and inventory page. Endpoint: `GET /products/low-stock`.

`frontend/src/components/LowStockAlert.jsx`
```jsx
export default function LowStockAlert({ version = 0 }) {
  const load = useCallback(() => api.getLowStock(), [version])
  const { data, error } = useLoad(load)
  if (error) return <Alert>Could not check low stock: {error}</Alert>
  if (!data?.length) return null
  return (
    <div role="status" aria-label="Low stock warning" className="mb-4 rounded-md border border-amber-300 bg-warning-light px-3 py-2 text-sm text-warning">
      <strong>Low stock: </strong>
      {data.map((p) => `${p.name} (${p.stockQuantity})`).join(', ')}
    </div>
  )
}
```

#### Test results (`npm test`, fake server)
Passed: reducer add/limit/remove/total and price sync; validation and exact checkout body; redirect to My Orders; insufficient stock keeps the cart; low-stock warning; `PATCH` stock body; product creation body.
Not tested: category forms, product edit and delete in the UI, and anything against the real database. A test caught one bug during development (successful checkout redirected to the cart), now fixed.

## Team C

### Individual 5: orders and reports (backend)

**1. What existed.** `Orders_Reports_API` (SQLite, .NET 11): customer and admin order services, reports, PDF receipt, concurrency tokens. `PharmacyApi` had a simpler overlapping version.

**2. What already worked (by code review).** Status transitions, restock on cancel/reject, prescription check on approve, reports, receipt.

**3. What was wrong or incomplete.** Separate database and tokens, no CORS origins in its settings, issued no tokens, list responses lacked items.

**4–5. What was fixed and changed.** Services, controllers and DTOs carried into `PharmacyApi`, mostly with only namespaces changed. `OrderService` renamed `CustomerOrderService`. Lists now return full order details. `PharmacyApi`'s duplicate order transitions and `DashboardService` removed.

**6–7. Files, classes, interfaces.** `Controllers/MyOrdersController.cs`, `AdminOrdersController.cs`, `ReportsController.cs`, `ReceiptsController.cs`; `Services/Orders/` (`ICustomerOrderService`, `CustomerOrderService`, `IPharmacistOrderService`, `PharmacistOrderService`, `OrderMapper`, `OrderTransitions`); `Services/Reports/` (`IReportService`, `ReportService`, `IReceiptService`, `ReceiptService`); `Common/DateRange.cs`.

**8. Methods and endpoints.** `GET /api/orders/my`, `POST /api/orders/my/{id}/cancel`, `GET /api/admin/orders`, `POST /api/admin/orders/{id}/approve|reject|dispatch|deliver`, `GET /api/admin/reports/dashboard|summary|revenue|top-products`, `GET /api/orders/{id}/receipt`. Revenue counts Delivered orders only.

**9. Code.**

`backend/PharmacyApi/Services/Orders/OrderQueryExtensions.cs`
```csharp
internal static class OrderTransitions
{
    public static void Require(Order order, OrderStatus expected, string action)
    {
        if (order.Status != expected)
            throw Common.AppException.Conflict(
                $"Cannot {action} order #{order.OrderId}: it is {order.Status}, but must be {expected}.");
    }

    /// <summary>
    /// Marks the order Cancelled and gives the reserved stock back.
    /// ASSUMPTION: checkout deducts stock when the order is placed. SUPER IMPORTANT
    /// Order must be loaded with Items.Product.
    /// </summary>
    public static void Cancel(Order order, string note, int? reviewedBy = null)
    {
        foreach (var item in order.Items)
            item.Product.StockQuantity += item.Quantity;

        order.Status = OrderStatus.Cancelled;
        order.CancelledAt = DateTime.UtcNow;
        order.StatusNote = note;
        if (reviewedBy.HasValue) order.ReviewedByUserId = reviewedBy;
    }
}

```

`backend/PharmacyApi/Services/Reports/ReportService.cs`
```csharp
    private IQueryable<Order> DeliveredIn(DateRange r) =>
        _db.Orders.AsNoTracking().Where(o => o.Status == OrderStatus.Delivered
                                          && o.DeliveredAt >= r.Start && o.DeliveredAt < r.EndExclusive);
```

**10. Frontend/backend link.** Used by all four Individual 6 pages and the invoice button.

### Individual 6: orders and reports (frontend)

**1. What existed.** `chefaa-p6` (Tailwind): My Orders, Manage Orders, Dashboard, Revenue, layout, notifications, invoice button, 14 tests.

**2. What already worked (by code review).** Page structure, loading states, notifications, delivery tracker.

**3. What was wrong or incomplete.** Ran on mock data; routes, methods and response shapes did not match either API; rejection sent no reason; the role switch was a demo.

**4–5. What was fixed and changed.** Pages kept and re-pointed to the real contract. Rejection asks for a reason. Invoice button added to admin orders. Inline style replaced by `<progress>`. Layout now serves the whole app. Mock and its 14 tests replaced by 13 tests of the real request shapes.

**6–7. Files, classes, interfaces.** `pages/MyOrders.jsx`, `ManageOrders.jsx`, `Dashboard.jsx`, `RevenueSummary.jsx`; `components/Layout.jsx`, `InvoiceButton.jsx`, `ui.jsx`, `useLoad.js`; `context/NotificationContext.jsx`; `utils/status.js`, `format.js`.

**8. Methods and endpoints.** `useNotify`, `useLoad`, `api.getMyOrders`, `api.cancelOrder`, `api.orderAction`, `api.getDashboard`, `api.getSummary`, `api.getRevenue`, `api.getTopProducts`, `api.getInvoice`.

**9. Code.**

`frontend/src/pages/ManageOrders.jsx`
```jsx
  async function change(order, { action, label }) {
    let body
    if (action === 'reject') {
      const reason = window.prompt(`Reason for rejecting order #${order.orderId}:`)?.trim()
      if (!reason) return
      body = { reason }
    }
    setBusyId(order.orderId)
    try {
      await api.orderAction(order.orderId, action, body)
      notify(`Order #${order.orderId}: ${label} done.`)
    } catch (e) {
      notify(e.message, 'error')
    } finally {
      setBusyId(null)
      reload()
    }
  }

  return (
```

`frontend/src/pages/RevenueSummary.jsx`
```jsx
  const load = useCallback(async () => {
    if (invalid) return null
    const [summary, series, topProducts] = await Promise.all([api.getSummary(range), api.getRevenue(range), api.getTopProducts(range)])
    return { ...summary, topProducts, revenueByDay: series.filter((d) => d.revenue > 0) }
  }, [range, invalid])
```

**10. Frontend/backend link.** Same shared `request()` client.

## Contribution matrix

| Team | Ind. | Responsibilities | New files | Modified | Fixed | Status |
|---|---|---|---|---|---|---|
| A | 1 | Auth, roles, profile, search, alternatives | split files only | `Program.cs`, config | tokens, error shape, secret | Implemented, not run |
| A | 2 | Login, register, routes, profile, catalog | none | 5 pages, auth, routes | mocks, URLs, errors, expiry | Tested in part, fake server |
| B | 3 | CRUD, stock, checkout, low stock | split files only | catalog and checkout services, DbContext | oversell, overwrite, endpoint | Implemented, not run |
| B | 4 | Inventory, cart, checkout, warning | all of section B above | none | was missing | Tested in part, fake server |
| C | 5 | Orders, status, revenue, errors, PDF | ported copies | paging, lists, errors | two backends, CORS | Implemented, not run |
| C | 6 | Order pages, reports, layout, invoice | none | all pages | contract mismatches | Tested in part, fake server |

**Shared integration work:** `api/client.js`, `api/index.js`, `App.jsx`, `main.jsx`, `index.css`, `Layout.jsx` (all frontend individuals); `Program.cs`, exception middleware, settings, setup scripts (all backend individuals).
