namespace PharmacyApi.Common;

/// <summary>Inclusive [from, to] calendar dates converted to a half-open [Start, EndExclusive) range.</summary>
public readonly record struct DateRange(DateTime Start, DateTime EndExclusive)
{
    public DateTime LastDay => EndExclusive.AddDays(-1);

    public static DateRange Resolve(DateTime? from, DateTime? to, int defaultDays = 30)
    {
        var end = (to ?? DateTime.UtcNow).Date;
        var start = (from ?? end.AddDays(-(defaultDays - 1))).Date;
        if (start > end) throw AppException.BadRequest("'from' must be on or before 'to'.");
        return new DateRange(start, end.AddDays(1));
    }
}
