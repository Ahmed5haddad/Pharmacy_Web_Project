using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace PharmacyApi.Controllers;

/// <summary>Dashboard and Revenue Summary pages. Dates are inclusive; default range = last 30 days.</summary>
[ApiController]
[Authorize(Roles = Roles.Admin)]
[Route("api/admin/reports")]
public class ReportsController : ControllerBase
{
    private readonly IReportService _reports;
    public ReportsController(IReportService reports) => _reports = reports;

    /// <summary>One call for the dashboard: KPIs, daily revenue, top 5 products, queue counts.</summary>
    [HttpGet("dashboard")]
    public async Task<ActionResult<DashboardDto>> Dashboard([FromQuery, Range(1, 90)] int days = 30, CancellationToken ct = default) =>
        Ok(await _reports.GetDashboardAsync(days, ct));

    [HttpGet("summary")]
    public async Task<ActionResult<SalesSummaryDto>> Summary([FromQuery] DateTime? from, [FromQuery] DateTime? to, CancellationToken ct) =>
        Ok(await _reports.GetSummaryAsync(from, to, ct));

    /// <summary>Revenue time series (groupBy = Day | Month), gaps filled with zero.</summary>
    [HttpGet("revenue")]
    public async Task<ActionResult<List<RevenuePointDto>>> Revenue(
        [FromQuery] DateTime? from, [FromQuery] DateTime? to,
        [FromQuery] RevenueGrouping groupBy = RevenueGrouping.Day, CancellationToken ct = default) =>
        Ok(await _reports.GetRevenueSeriesAsync(from, to, groupBy, ct));

    [HttpGet("top-products")]
    public async Task<ActionResult<List<TopProductDto>>> TopProducts(
        [FromQuery] DateTime? from, [FromQuery] DateTime? to,
        [FromQuery, Range(1, 50)] int top = 10, CancellationToken ct = default) =>
        Ok(await _reports.GetTopProductsAsync(from, to, top, ct));

    [HttpGet("revenue-by-category")]
    public async Task<ActionResult<List<CategoryRevenueDto>>> RevenueByCategory(
        [FromQuery] DateTime? from, [FromQuery] DateTime? to, CancellationToken ct) =>
        Ok(await _reports.GetRevenueByCategoryAsync(from, to, ct));
}
