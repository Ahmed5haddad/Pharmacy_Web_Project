namespace PharmacyApi.Common;

public class AppException(int statusCode, string message) : Exception(message)
{
    public int StatusCode { get; } = statusCode;
    public static AppException NotFound(string m) => new(404, m);
    public static AppException BadRequest(string m) => new(400, m);
    public static AppException Conflict(string m) => new(409, m);
    public static AppException Unprocessable(string m) => new(422, m);
    public static AppException Unauthorized(string m) => new(401, m);
}
