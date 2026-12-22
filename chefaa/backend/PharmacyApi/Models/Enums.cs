namespace PharmacyApi.Models;

public enum UserRole { Customer = 0, Admin = 1 }

public enum OrderStatus { PendingApproval = 0, Confirmed = 1, OutForDelivery = 2, Delivered = 3, Cancelled = 4 }
