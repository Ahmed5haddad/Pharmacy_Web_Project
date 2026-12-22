namespace PharmacyApi.Services;

public interface IReportService
{
    Task<DashboardDto> GetDashboardAsync(int days, CancellationToken ct = default);
    Task<SalesSummaryDto> GetSummaryAsync(DateTime? from, DateTime? to, CancellationToken ct = default);
    Task<List<RevenuePointDto>> GetRevenueSeriesAsync(DateTime? from, DateTime? to, RevenueGrouping groupBy, CancellationToken ct = default);
    Task<List<TopProductDto>> GetTopProductsAsync(DateTime? from, DateTime? to, int top, CancellationToken ct = default);
    Task<List<CategoryRevenueDto>> GetRevenueByCategoryAsync(DateTime? from, DateTime? to, CancellationToken ct = default);
}
