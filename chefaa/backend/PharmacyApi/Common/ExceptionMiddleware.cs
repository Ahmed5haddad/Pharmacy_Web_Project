namespace PharmacyApi.Common;

public class ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> log)
{
    public async Task Invoke(HttpContext ctx)
    {
        try { await next(ctx); }
        catch (AppException ex)
        {
            ctx.Response.StatusCode = ex.StatusCode;
            await ctx.Response.WriteAsJsonAsync(new { status = ex.StatusCode, message = ex.Message });
        }
        catch (DbUpdateConcurrencyException)
        {
            ctx.Response.StatusCode = 409;
            await ctx.Response.WriteAsJsonAsync(new { status = 409, message = "Stock or order status changed while you were working. Reload and try again." });
        }
        catch (Exception ex)
        {
            log.LogError(ex, "Unhandled exception");
            ctx.Response.StatusCode = 500;
            await ctx.Response.WriteAsJsonAsync(new { status = 500, message = "Unexpected server error." });
        }
    }
}
