# Entity-relationship diagram
```mermaid
erDiagram
  Users ||--o{ Orders : places
  Users |o--o{ Orders : reviews
  Categories ||--o{ Products : classifies
  Orders ||--|{ OrderItems : contains
  Products ||--o{ OrderItems : "ordered as"
  Users { int UserId PK
    string FullName
    string Email UK
    string PasswordHash
    string Role
    string PhoneNumber
    datetime CreatedAt }
  Categories { int CategoryId PK
    string Name UK
    string Description
    bool RequiresPrescription }
  Products { int ProductId PK
    int CategoryId FK
    string Name
    string ActiveIngredient
    decimal Price
    int StockQuantity
    string ImageUrl }
  Orders { int OrderId PK
    int CustomerId FK
    int ReviewedByUserId FK
    string DeliveryAddress
    string PrescriptionNote
    decimal TotalPrice
    string Status
    string StatusNote
    datetime CreatedAt
    datetime ConfirmedAt
    datetime DispatchedAt
    datetime DeliveredAt
    datetime CancelledAt }
  OrderItems { int OrderItemId PK
    int OrderId FK
    int ProductId FK
    int Quantity
    decimal UnitPrice }
```
Deletes are restricted, except OrderItems, which are removed with their order.
