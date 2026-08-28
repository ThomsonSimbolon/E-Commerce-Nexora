/**
 * Generate a URL-friendly slug from a string
 */
export const generateSlug = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};

/**
 * Generate a unique order number like ORD-20260825-XXXX
 */
export const generateOrderNumber = (): string => {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ORD-${dateStr}-${random}`;
};

/**
 * Generate a unique invoice number like INV-20260825-XXXX
 */
export const generateInvoiceNumber = (): string => {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `INV-${dateStr}-${random}`;
};

/**
 * Format number as Indonesian Rupiah
 */
export const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
};

/**
 * Parse pagination params from query string
 */
export const parsePagination = (query: any): { page: number; limit: number; offset: number } => {
  const page = Math.max(1, parseInt(query.page || '1', 10));
  const limit = Math.min(100, Math.max(1, parseInt(query.limit || '12', 10)));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

/**
 * Calculate coupon discount
 */
export const calculateCouponDiscount = (
  couponType: 'percentage' | 'fixed' | 'free_shipping',
  couponValue: number,
  subtotal: number,
  shippingCost: number
): number => {
  switch (couponType) {
    case 'percentage':
      return Math.min(subtotal, (subtotal * couponValue) / 100);
    case 'fixed':
      return Math.min(subtotal, couponValue);
    case 'free_shipping':
      return shippingCost;
    default:
      return 0;
  }
};
