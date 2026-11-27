import type {
  CartItem,
  CollectionTag,
  ContactInquiry,
  CustomerUser,
  DeliveryZone,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  ProductCategory,
  PromoCampaign,
} from '../types/store.ts';

let customerToken: string | null = null;
let adminToken: string | null = null;

export function setCustomerToken(token: string | null): void {
  customerToken = token;
}

export function setAdminToken(token: string | null): void {
  adminToken = token;
}

export function hasCustomerToken(): boolean {
  return Boolean(customerToken);
}

export function hasAdminToken(): boolean {
  return Boolean(adminToken);
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, { ...options, headers });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const storeApi = {
  getStorefront(): Promise<{ products: Product[]; campaigns: PromoCampaign[] }> {
    return requestJson('/api/storefront');
  },

  submitReview(
    productId: string,
    payload: { author: string; city: string; rating: number; comment: string }
  ): Promise<{ product: Product }> {
    return requestJson(
      `/api/products/${encodeURIComponent(productId)}/reviews`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      customerToken
    );
  },

  validatePromo(
    code: string,
    subtotal: number
  ): Promise<{ code: string; discountPercent: number; discountAmount: number }> {
    return requestJson('/api/promo/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal }),
    });
  },

  placeOrder(payload: {
    customerName: string;
    phone: string;
    email?: string;
    address: string;
    city: string;
    deliveryZone: DeliveryZone;
    paymentMethod: PaymentMethod;
    walletSenderNumber?: string;
    walletTrxId?: string;
    promoCode?: string;
    notes?: string;
    items: CartItem[];
  }): Promise<{ order: Order; products: Product[] }> {
    return requestJson(
      '/api/orders',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      customerToken
    );
  },

  trackOrder(code: string, phone: string): Promise<{ order: Order }> {
    const qs = new URLSearchParams({ code, phone });
    return requestJson(`/api/orders/track?${qs.toString()}`);
  },

  submitContact(payload: {
    name: string;
    phone: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<{ inquiry: ContactInquiry }> {
    return requestJson('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  registerCustomer(payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    city: string;
    address: string;
  }): Promise<{ token: string; user: CustomerUser; orders: Order[] }> {
    return requestJson('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  loginCustomer(payload: {
    email: string;
    password: string;
  }): Promise<{ token: string; user: CustomerUser; orders: Order[] }> {
    return requestJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getCustomerProfile(): Promise<{ user: CustomerUser; orders: Order[] }> {
    return requestJson('/api/customer/me', {}, customerToken);
  },

  syncWishlist(wishlistIds: string[]): Promise<{ user: CustomerUser }> {
    return requestJson(
      '/api/customer/wishlist',
      {
        method: 'PUT',
        body: JSON.stringify({ wishlistIds }),
      },
      customerToken
    );
  },

  getAdminStatus(): Promise<{
    needsSetup: boolean;
    isAuthenticated: boolean;
    usingEnvPasscode: boolean;
  }> {
    return requestJson('/api/admin/status', {}, adminToken);
  },

  setupAdmin(passcode: string): Promise<{ token: string }> {
    return requestJson('/api/admin/setup', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    });
  },

  loginAdmin(passcode: string): Promise<{ token: string }> {
    return requestJson('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    });
  },

  getAdminDashboard(): Promise<{
    products: Product[];
    orders: Order[];
    campaigns: PromoCampaign[];
    customers: CustomerUser[];
    inquiries: ContactInquiry[];
  }> {
    return requestJson('/api/admin/dashboard', {}, adminToken);
  },

  createProduct(payload: {
    name: string;
    category: ProductCategory;
    collections: CollectionTag[];
    price: number;
    originalPrice: number;
    stock: number;
    sizes: string[];
    fabric: string;
    care: string;
    description: string;
    imageUrl: string;
  }): Promise<{ product: Product; products: Product[] }> {
    return requestJson(
      '/api/admin/products',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      adminToken
    );
  },

  updateProduct(
    id: string,
    payload: { price?: number; originalPrice?: number; stock?: number; name?: string }
  ): Promise<{ product: Product; products: Product[] }> {
    return requestJson(
      `/api/admin/products/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
      adminToken
    );
  },

  deleteProduct(id: string): Promise<{ products: Product[] }> {
    return requestJson(
      `/api/admin/products/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      adminToken
    );
  },

  updateOrder(
    id: string,
    payload: { status?: OrderStatus; paymentStatus?: PaymentStatus }
  ): Promise<{ order: Order; orders: Order[] }> {
    return requestJson(
      `/api/admin/orders/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
      adminToken
    );
  },

  saveCampaign(payload: {
    bannerText: string;
    code: string;
    discountPercent: number;
    minSpend: number;
    bannerActive: boolean;
  }): Promise<{ campaigns: PromoCampaign[] }> {
    return requestJson(
      '/api/admin/campaigns',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      adminToken
    );
  },

  toggleCampaign(
    id: string,
    payload: { active?: boolean; bannerActive?: boolean }
  ): Promise<{ campaigns: PromoCampaign[] }> {
    return requestJson(
      `/api/admin/campaigns/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
      adminToken
    );
  },
};
