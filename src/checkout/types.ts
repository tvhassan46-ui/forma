export type DeliveryMethodId = 'standard' | 'whiteGlove';

export type CheckoutCustomer = {
  email: string;
  phone: string;
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
};

export type OrderRequestLine = {
  productId: string;
  name: string;
  color: string;
  material: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type OrderRequest = {
  reference: string;
  createdAt: string;
  status: 'request_saved';
  currency: 'MAD';
  customer: CheckoutCustomer;
  deliveryMethod: DeliveryMethodId;
  lines: OrderRequestLine[];
  subtotal: number;
  delivery: number;
  total: number;
  payment: {
    provider: string;
    status: 'not_connected';
  };
};

export type CheckoutResult = {
  ok: true;
  reference: string;
  request: OrderRequest;
};

/**
 * Adapter contract for a future payment / order provider (for example CMI,
 * Stripe or a custom order API). The demo ships with the local request
 * provider only; no payment is ever simulated as completed.
 */
export type CheckoutProvider = {
  id: string;
  label: string;
  isConfigured: () => boolean;
  submitOrderRequest: (request: OrderRequest) => Promise<CheckoutResult>;
};
