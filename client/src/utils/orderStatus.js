export const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export const STATUS_FLOW = {
  pending: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: []
};

export const statusLabel = (status) => status.charAt(0).toUpperCase() + status.slice(1);

export const statusIcon = (status) =>
  ({ pending: '🕐', processing: '📦', shipped: '🚚', delivered: '✅', cancelled: '✖️' })[status] || '•';
