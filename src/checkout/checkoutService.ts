import type { CheckoutProvider, DeliveryMethodId, OrderRequest } from './types';

export const FREE_DELIVERY_THRESHOLD = 8000;
export const DELIVERY_FEES: Record<DeliveryMethodId, number> = {
  standard: 350,
  whiteGlove: 650,
};

export function getDeliveryFee(method: DeliveryMethodId, subtotal: number): number {
  if (subtotal <= 0) return 0;
  if (method === 'standard') return subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEES.standard;
  return DELIVERY_FEES.whiteGlove;
}

export function createReference(now = new Date()): string {
  const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `FRM-${date}-${suffix}`;
}

const REQUESTS_KEY = 'forma-order-requests-v1';

/**
 * Local-only provider used by the demonstration checkout. It saves the order
 * request in this browser and never marks it as paid.
 */
export const localOrderRequestProvider: CheckoutProvider = {
  id: 'local-request',
  label: 'Local order request (no payment)',
  isConfigured: () => true,
  async submitOrderRequest(request: OrderRequest) {
    const existing = readRequests();
    existing.unshift(request);
    try {
      window.localStorage.setItem(REQUESTS_KEY, JSON.stringify(existing.slice(0, 20)));
    } catch {
      throw new Error('Local storage is unavailable.');
    }
    return { ok: true, reference: request.reference, request };
  },
};

function readRequests(): OrderRequest[] {
  try {
    const raw = window.localStorage.getItem(REQUESTS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as OrderRequest[]) : [];
  } catch {
    return [];
  }
}

/**
 * Single place to switch providers when a real payment integration is added.
 */
export function getCheckoutProvider(): CheckoutProvider {
  return localOrderRequestProvider;
}
