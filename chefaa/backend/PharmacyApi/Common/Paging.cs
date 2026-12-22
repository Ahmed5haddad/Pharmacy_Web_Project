namespace PharmacyApi.Common;

public record PagedResult<T>(IReadOnlyList<T> Items, int Page, int PageSize, int TotalCount)
{
    public int TotalPages => (int)Math.Ceiling(TotalCount / (double)PageSize);
}

public class PageQuery
{
    private int _page = 1, _size = 10;
    public int Page { get => _page; set => _page = Math.Max(1, value); }
    public int PageSize { get => _size; set => _size = Math.Clamp(value, 1, 50); }
}
