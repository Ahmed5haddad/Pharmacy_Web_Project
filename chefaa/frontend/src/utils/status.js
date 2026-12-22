export const STATUS_LABEL = {
  PendingApproval: 'Pending approval',
  Confirmed: 'Confirmed',
  OutForDelivery: 'Out for delivery',
  Delivered: 'Delivered',
  Cancelled: 'Cancelled',
}

export const DELIVERY_STEPS = ['PendingApproval', 'Confirmed', 'OutForDelivery', 'Delivered']

// action = backend endpoint: POST /api/admin/orders/{id}/{action}
export const ADMIN_ACTIONS = {
  PendingApproval: [
    { label: 'Approve', action: 'approve' },
    { label: 'Reject', action: 'reject', danger: true },
  ],
  Confirmed: [{ label: 'Send out for delivery', action: 'dispatch' }],
  OutForDelivery: [{ label: 'Mark delivered', action: 'deliver' }],
  Delivered: [],
  Cancelled: [],
}
