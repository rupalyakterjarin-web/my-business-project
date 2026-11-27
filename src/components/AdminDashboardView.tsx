import { Lock, LogOut, Plus, Save, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  COLLECTION_TAGS,
  PRODUCT_CATEGORIES,
  STUDIO_IMAGE_ASSETS,
} from '../data/seedCatalog.ts';
import { setAdminToken, storeApi } from '../services/api.ts';
import type {
  CollectionTag,
  ContactInquiry,
  CustomerUser,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductCategory,
  PromoCampaign,
} from '../types/store.ts';

interface AdminDashboardViewProps {
  onStorefrontRefresh: () => void;
}

type AdminTab = 'products' | 'orders' | 'campaigns' | 'customers';

const IMAGE_PRESETS = [
  { label: 'Three-Piece Muslin', url: STUDIO_IMAGE_ASSETS.threePiece },
  { label: 'Dhakai Jamdani Saree', url: STUDIO_IMAGE_ASSETS.saree },
  { label: 'Blush Linen Kurti', url: STUDIO_IMAGE_ASSETS.kurti },
  { label: 'Pakistani Festive Suit', url: STUDIO_IMAGE_ASSETS.pakistani },
  { label: 'Rose Silk Anarkali / Gown', url: STUDIO_IMAGE_ASSETS.anarkali },
  { label: 'Linen Co-ord / Western', url: STUDIO_IMAGE_ASSETS.western },
  { label: 'Modest Satin & Hijab', url: STUDIO_IMAGE_ASSETS.modest },
  { label: 'Hero Couture Look', url: STUDIO_IMAGE_ASSETS.hero },
];

export function AdminDashboardView({ onStorefrontRefresh }: AdminDashboardViewProps) {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<AdminTab>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [campaigns, setCampaigns] = useState<PromoCampaign[]>([]);
  const [customers, setCustomers] = useState<CustomerUser[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [feedback, setFeedback] = useState('');

  // Inline edits state
  const [priceEdits, setPriceEdits] = useState<Record<string, { price: string; stock: string }>>({});

  // New Product form
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<ProductCategory>('Three-piece collections');
  const [newCollections, setNewCollections] = useState<CollectionTag[]>(['New arrivals']);
  const [newPrice, setNewPrice] = useState('3500');
  const [newOriginalPrice, setNewOriginalPrice] = useState('4200');
  const [newStock, setNewStock] = useState('15');
  const [newSizes, setNewSizes] = useState('S, M, L, XL');
  const [newFabric, setNewFabric] = useState('Pure Cotton-Silk Blend');
  const [newDescription, setNewDescription] = useState('');
  const [newImageUrl, setNewImageUrl] = useState(STUDIO_IMAGE_ASSETS.threePiece);
  const [creatingProduct, setCreatingProduct] = useState(false);

  // Campaign form
  const [campBanner, setCampBanner] = useState('');
  const [campCode, setCampCode] = useState('');
  const [campDiscount, setCampDiscount] = useState('15');
  const [campMinSpend, setCampMinSpend] = useState('2500');
  const [campBannerActive, setCampBannerActive] = useState(true);

  const loadDashboard = async () => {
    const data = await storeApi.getAdminDashboard();
    setProducts(data.products);
    setOrders(data.orders);
    setCampaigns(data.campaigns);
    setCustomers(data.customers);
    setInquiries(data.inquiries);
    const initEdits: Record<string, { price: string; stock: string }> = {};
    for (const p of data.products) {
      initEdits[p.id] = { price: String(p.price), stock: String(p.stock) };
    }
    setPriceEdits(initEdits);
  };

  useEffect(() => {
    const init = async () => {
      try {
        const status = await storeApi.getAdminStatus();
        setNeedsSetup(status.needsSetup);
        setIsAuthenticated(status.isAuthenticated);
        if (status.isAuthenticated) {
          await loadDashboard();
        }
      } catch {
        setAuthError('Unable to check admin status.');
      } finally {
        setCheckingAuth(false);
      }
    };
    void init();
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = needsSetup
        ? await storeApi.setupAdmin(passcodeInput)
        : await storeApi.loginAdmin(passcodeInput);
      setAdminToken(res.token);
      setNeedsSetup(false);
      setIsAuthenticated(true);
      setPasscodeInput('');
      await loadDashboard();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingProduct(true);
    setFeedback('');
    try {
      const parsedSizes = newSizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await storeApi.createProduct({
        name: newName.trim(),
        category: newCategory,
        collections: newCollections,
        price: Number(newPrice),
        originalPrice: Number(newOriginalPrice || newPrice),
        stock: Number(newStock),
        sizes: parsedSizes.length > 0 ? parsedSizes : ['S', 'M', 'L'],
        fabric: newFabric.trim(),
        care: 'Gentle hand wash or dry clean.',
        description: newDescription.trim(),
        imageUrl: newImageUrl.trim(),
      });
      setProducts(res.products);
      setPriceEdits((prev) => ({
        ...prev,
        [res.product.id]: {
          price: String(res.product.price),
          stock: String(res.product.stock),
        },
      }));
      setNewName('');
      setNewDescription('');
      setFeedback(`Added "${res.product.name}" to live storefront.`);
      onStorefrontRefresh();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Failed to upload product.');
    } finally {
      setCreatingProduct(false);
    }
  };

  const handleSaveProductRow = async (productId: string) => {
    const edit = priceEdits[productId];
    if (!edit) return;
    setFeedback('');
    try {
      const res = await storeApi.updateProduct(productId, {
        price: Number(edit.price),
        stock: Number(edit.stock),
      });
      setProducts(res.products);
      setFeedback(`Updated price & inventory for ${res.product.name}.`);
      onStorefrontRefresh();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDeleteProduct = async (productId: string, name: string) => {
    setFeedback('');
    try {
      const res = await storeApi.deleteProduct(productId);
      setProducts(res.products);
      setFeedback(`Removed "${name}".`);
      onStorefrontRefresh();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleOrderChange = async (
    orderId: string,
    payload: { status?: OrderStatus; paymentStatus?: PaymentStatus }
  ) => {
    setFeedback('');
    try {
      const res = await storeApi.updateOrder(orderId, payload);
      setOrders(res.orders);
      setFeedback(`Order ${res.order.orderCode} updated.`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Order update failed.');
    }
  };

  const handleSaveCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    try {
      const res = await storeApi.saveCampaign({
        bannerText: campBanner.trim(),
        code: campCode.trim().toUpperCase(),
        discountPercent: Number(campDiscount),
        minSpend: Number(campMinSpend),
        bannerActive: campBannerActive,
      });
      setCampaigns(res.campaigns);
      setCampBanner('');
      setCampCode('');
      setFeedback('Promotional campaign saved and published.');
      onStorefrontRefresh();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to save campaign.');
    }
  };

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);
  const lowStockCount = products.filter((p) => p.stock <= 5).length;

  if (checkingAuth) {
    return (
      <section className="max-w-[1000px] mx-auto px-4 py-20 text-center text-sm text-[#6D5D54]">
        Verifying admin session...
      </section>
    );
  }

  if (!isAuthenticated) {
    return (
      <section className="max-w-[460px] mx-auto px-4 py-16">
        <form
          onSubmit={handleAuthSubmit}
          className="bg-[#F2ECE4] border border-[#DDD3C6] p-8 space-y-5"
        >
          <div className="flex items-center gap-2.5 text-[#261C17]">
            <Lock className="w-5 h-5 text-[#B99156]" />
            <h1 className="font-display text-3xl font-semibold">
              {needsSetup ? 'Claim Store Admin Access' : 'Atelier Admin Sign In'}
            </h1>
          </div>

          <p className="text-xs leading-relaxed text-[#5B4D45]">
            {needsSetup
              ? 'First-run setup: choose a private admin passcode (min 6 characters) to protect Nooréa Dhaka’s inventory, orders, and pricing controls.'
              : 'Enter your store admin passcode to manage products, prices, orders, and promotional campaigns.'}
          </p>

          <input
            type="password"
            required
            minLength={6}
            placeholder={needsSetup ? 'Create Admin Passcode (min 6 chars)' : 'Enter Admin Passcode'}
            value={passcodeInput}
            onChange={(e) => setPasscodeInput(e.target.value)}
            className="w-full px-4 py-3 bg-[#FAF7F2] border border-[#DDD3C6] text-sm text-[#261C17] focus:outline-none focus:border-[#261C17]"
          />

          {authError && <p className="text-xs font-medium text-red-700">{authError}</p>}

          <button
            type="submit"
            className="w-full py-3 bg-[#261C17] text-[#FAF7F2] text-sm font-medium hover:bg-[#3B2C24] transition-colors cursor-pointer"
          >
            {needsSetup ? 'Set Passcode & Open Dashboard' : 'Unlock Admin Dashboard'}
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E3D9CD]">
        <div>
          <p className="text-xs tracking-[0.14em] uppercase text-[#8A7366]">
            Rayerbag Operations Console
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#261C17]">
            Nooréa Store Admin
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setAdminToken(null);
            setIsAuthenticated(false);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 border border-[#DDD3C6] text-xs font-medium text-[#261C17] hover:bg-[#F2ECE4] self-start cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Lock Admin</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="bg-[#F2ECE4] border border-[#DDD3C6] p-5">
          <p className="text-xs text-[#6D5D54]">Gross Revenue</p>
          <p className="font-display text-3xl font-semibold text-[#261C17] mt-1">
            ৳{totalRevenue.toLocaleString()}
          </p>
        </div>
        <div className="bg-[#F2ECE4] border border-[#DDD3C6] p-5">
          <p className="text-xs text-[#6D5D54]">Total Orders</p>
          <p className="font-display text-3xl font-semibold text-[#261C17] mt-1">
            {orders.length}
          </p>
        </div>
        <div className="bg-[#F2ECE4] border border-[#DDD3C6] p-5">
          <p className="text-xs text-[#6D5D54]">Active Products</p>
          <p className="font-display text-3xl font-semibold text-[#261C17] mt-1">
            {products.length}
          </p>
          <p className="text-[11px] text-[#9A743E] mt-1">{lowStockCount} low stock (≤ 5)</p>
        </div>
        <div className="bg-[#F2ECE4] border border-[#DDD3C6] p-5">
          <p className="text-xs text-[#6D5D54]">Customers &amp; Inquiries</p>
          <p className="font-display text-3xl font-semibold text-[#261C17] mt-1">
            {customers.length} / {inquiries.length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E3D9CD] pb-3">
        {(
          [
            { id: 'products', label: 'Products & Pricing' },
            { id: 'orders', label: `Orders (${orders.length})` },
            { id: 'campaigns', label: 'Promo Campaigns' },
            { id: 'customers', label: 'Customers & Messages' },
          ] as { id: AdminTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              tab === t.id
                ? 'bg-[#261C17] text-[#FAF7F2]'
                : 'bg-[#F2ECE4] text-[#5B4D45] hover:text-[#261C17]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="p-3.5 bg-[#F2ECE4] border border-[#B99156] text-xs font-medium text-[#261C17]">
          {feedback}
        </div>
      )}

      {/* TAB 1: PRODUCTS & QUICK PRICE EDIT */}
      {tab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Upload New Product */}
          <form
            onSubmit={handleCreateProduct}
            className="lg:col-span-4 bg-[#F2ECE4] border border-[#DDD3C6] p-6 space-y-4 h-fit"
          >
            <div className="flex items-center gap-2 text-[#261C17]">
              <Plus className="w-4 h-4 text-[#B99156]" />
              <h2 className="font-display text-2xl font-semibold">Upload New Product</h2>
            </div>

            <input
              type="text"
              required
              placeholder="Product Title *"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#DDD3C6] text-xs text-[#261C17]"
            />

            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as ProductCategory)}
              className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#DDD3C6] text-xs text-[#261C17]"
            >
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <div className="flex flex-wrap gap-2 text-xs">
              {COLLECTION_TAGS.map((tag) => {
                const checked = newCollections.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      setNewCollections((prev) =>
                        checked ? prev.filter((x) => x !== tag) : [...prev, tag]
                      )
                    }
                    className={`px-2.5 py-1 border cursor-pointer ${
                      checked
                        ? 'bg-[#261C17] text-[#FAF7F2] border-[#261C17]'
                        : 'bg-[#FAF7F2] text-[#5B4D45] border-[#DDD3C6]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] text-[#6D5D54] mb-1">Sale Price ৳</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  className="w-full px-2.5 py-2 bg-[#FAF7F2] border border-[#DDD3C6] text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#6D5D54] mb-1">Regular ৳</label>
                <input
                  type="number"
                  min={1}
                  value={newOriginalPrice}
                  onChange={(e) => setNewOriginalPrice(e.target.value)}
                  className="w-full px-2.5 py-2 bg-[#FAF7F2] border border-[#DDD3C6] text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#6D5D54] mb-1">Stock</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={newStock}
                  onChange={(e) => setNewStock(e.target.value)}
                  className="w-full px-2.5 py-2 bg-[#FAF7F2] border border-[#DDD3C6] text-xs tabular-nums"
                />
              </div>
            </div>

            <input
              type="text"
              placeholder="Sizes (comma separated: S, M, L, XL)"
              value={newSizes}
              onChange={(e) => setNewSizes(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#DDD3C6] text-xs"
            />

            <input
              type="text"
              placeholder="Fabric (e.g. Pure Cotton Muslin)"
              value={newFabric}
              onChange={(e) => setNewFabric(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#DDD3C6] text-xs"
            />

            <div>
              <label className="block text-[10px] text-[#6D5D54] mb-1">Studio Image Preset</label>
              <select
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#DDD3C6] text-xs"
              >
                {IMAGE_PRESETS.map((preset) => (
                  <option key={preset.label} value={preset.url}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            <textarea
              rows={2}
              placeholder="Description..."
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#DDD3C6] text-xs"
            />

            <button
              type="submit"
              disabled={creatingProduct}
              className="w-full py-2.5 bg-[#261C17] text-[#FAF7F2] text-xs font-medium hover:bg-[#3B2C24] cursor-pointer"
            >
              {creatingProduct ? 'Publishing...' : 'Publish to Storefront'}
            </button>
          </form>

          {/* Product Inventory & Quick Price Editor */}
          <div className="lg:col-span-8 overflow-x-auto border border-[#DDD3C6] bg-[#FAF7F2]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F2ECE4] border-b border-[#DDD3C6] text-[#6D5D54]">
                <tr>
                  <th className="p-3 font-semibold">Product</th>
                  <th className="p-3 font-semibold">Category</th>
                  <th className="p-3 font-semibold">Price (৳)</th>
                  <th className="p-3 font-semibold">Stock</th>
                  <th className="p-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E0D5]">
                {products.map((p) => {
                  const edit = priceEdits[p.id] || {
                    price: String(p.price),
                    stock: String(p.stock),
                  };
                  return (
                    <tr key={p.id}>
                      <td className="p-3">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 object-cover bg-[#E6DDD2] shrink-0"
                          />
                          <div>
                            <p className="font-semibold text-[#261C17]">{p.name}</p>
                            <p className="text-[11px] text-[#7A665A] tabular-nums">{p.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-[#5B4D45]">{p.category}</td>
                      <td className="p-3">
                        <input
                          type="number"
                          min={1}
                          value={edit.price}
                          onChange={(e) =>
                            setPriceEdits((prev) => ({
                              ...prev,
                              [p.id]: { ...edit, price: e.target.value },
                            }))
                          }
                          className="w-24 px-2 py-1 bg-[#F2ECE4] border border-[#DDD3C6] tabular-nums"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          min={0}
                          value={edit.stock}
                          onChange={(e) =>
                            setPriceEdits((prev) => ({
                              ...prev,
                              [p.id]: { ...edit, stock: e.target.value },
                            }))
                          }
                          className="w-16 px-2 py-1 bg-[#F2ECE4] border border-[#DDD3C6] tabular-nums"
                        />
                      </td>
                      <td className="p-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void handleSaveProductRow(p.id)}
                            title="Save price & stock"
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#261C17] text-[#FAF7F2] hover:bg-[#3B2C24] cursor-pointer"
                          >
                            <Save className="w-3 h-3" />
                            <span>Save</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteProduct(p.id, p.name)}
                            title="Delete product"
                            className="p-1.5 text-[#8A7366] hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ORDERS */}
      {tab === 'orders' && (
        <div className="overflow-x-auto border border-[#DDD3C6] bg-[#FAF7F2]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F2ECE4] border-b border-[#DDD3C6] text-[#6D5D54]">
              <tr>
                <th className="p-3 font-semibold">Order</th>
                <th className="p-3 font-semibold">Customer &amp; Address</th>
                <th className="p-3 font-semibold">Payment &amp; TrxID</th>
                <th className="p-3 font-semibold">Total</th>
                <th className="p-3 font-semibold">Payment Status</th>
                <th className="p-3 font-semibold">Fulfillment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9E0D5]">
              {orders.map((ord) => (
                <tr key={ord.id}>
                  <td className="p-3 tabular-nums">
                    <p className="font-semibold text-[#261C17]">{ord.orderCode}</p>
                    <p className="text-[11px] text-[#7A665A]">
                      {new Date(ord.createdAt).toLocaleDateString()}
                    </p>
                  </td>
                  <td className="p-3">
                    <p className="font-medium text-[#261C17]">{ord.customerName}</p>
                    <p className="text-[#5B4D45] tabular-nums">{ord.phone}</p>
                    <p className="text-[11px] text-[#7A665A]">
                      {ord.deliveryZone} · {ord.address}
                    </p>
                  </td>
                  <td className="p-3">
                    <p className="font-semibold text-[#261C17]">{ord.paymentMethod}</p>
                    {ord.walletTrxId && (
                      <p className="text-[11px] text-[#5B4D45] tabular-nums">
                        {ord.walletSenderNumber} · TrxID: {ord.walletTrxId}
                      </p>
                    )}
                  </td>
                  <td className="p-3 font-semibold text-[#261C17] tabular-nums">
                    ৳{ord.total.toLocaleString()}
                  </td>
                  <td className="p-3">
                    <select
                      value={ord.paymentStatus}
                      onChange={(e) =>
                        void handleOrderChange(ord.id, {
                          paymentStatus: e.target.value as PaymentStatus,
                        })
                      }
                      className="px-2 py-1 bg-[#F2ECE4] border border-[#DDD3C6]"
                    >
                      <option value="Pending COD">Pending COD</option>
                      <option value="Verification Pending">Verification Pending</option>
                      <option value="Paid">Paid</option>
                    </select>
                  </td>
                  <td className="p-3">
                    <select
                      value={ord.status}
                      onChange={(e) =>
                        void handleOrderChange(ord.id, {
                          status: e.target.value as OrderStatus,
                        })
                      }
                      className="px-2 py-1 bg-[#F2ECE4] border border-[#DDD3C6]"
                    >
                      <option value="Placed">Placed</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: CAMPAIGNS */}
      {tab === 'campaigns' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSaveCampaign}
            className="lg:col-span-5 bg-[#F2ECE4] border border-[#DDD3C6] p-6 space-y-4 h-fit"
          >
            <h2 className="font-display text-2xl font-semibold text-[#261C17]">
              Create Promotional Campaign
            </h2>
            <input
              type="text"
              required
              placeholder="Top Announcement Headline *"
              value={campBanner}
              onChange={(e) => setCampBanner(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#DDD3C6] text-xs"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                required
                placeholder="Code (EID20)"
                value={campCode}
                onChange={(e) => setCampCode(e.target.value)}
                className="px-3 py-2 bg-[#FAF7F2] border border-[#DDD3C6] text-xs uppercase"
              />
              <input
                type="number"
                required
                min={1}
                max={80}
                placeholder="% Off"
                value={campDiscount}
                onChange={(e) => setCampDiscount(e.target.value)}
                className="px-3 py-2 bg-[#FAF7F2] border border-[#DDD3C6] text-xs tabular-nums"
              />
              <input
                type="number"
                min={0}
                placeholder="Min ৳"
                value={campMinSpend}
                onChange={(e) => setCampMinSpend(e.target.value)}
                className="px-3 py-2 bg-[#FAF7F2] border border-[#DDD3C6] text-xs tabular-nums"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-[#261C17] cursor-pointer">
              <input
                type="checkbox"
                checked={campBannerActive}
                onChange={(e) => setCampBannerActive(e.target.checked)}
              />
              <span>Display as live top announcement bar</span>
            </label>
            <button
              type="submit"
              className="w-full py-2.5 bg-[#261C17] text-[#FAF7F2] text-xs font-medium cursor-pointer"
            >
              Publish Campaign
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {campaigns.map((c) => (
              <div
                key={c.id}
                className="p-5 bg-[#FAF7F2] border border-[#DDD3C6] flex items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1">
                  <p className="font-semibold text-[#261C17] tabular-nums">
                    {c.code} · {c.discountPercent}% OFF (Min ৳{c.minSpend.toLocaleString()})
                  </p>
                  <p className="text-[#5B4D45]">{c.bannerText}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await storeApi.toggleCampaign(c.id, {
                        bannerActive: !c.bannerActive,
                      });
                      setCampaigns(res.campaigns);
                      onStorefrontRefresh();
                    }}
                    className={`px-3 py-1.5 border cursor-pointer ${
                      c.bannerActive
                        ? 'bg-[#261C17] text-[#FAF7F2] border-[#261C17]'
                        : 'bg-[#F2ECE4] text-[#261C17] border-[#DDD3C6]'
                    }`}
                  >
                    {c.bannerActive ? 'Live Banner' : 'Set Banner'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await storeApi.toggleCampaign(c.id, {
                        active: !c.active,
                      });
                      setCampaigns(res.campaigns);
                      onStorefrontRefresh();
                    }}
                    className="px-3 py-1.5 border border-[#DDD3C6] bg-[#F2ECE4] cursor-pointer"
                  >
                    {c.active ? 'Active' : 'Paused'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CUSTOMERS & INQUIRIES */}
      {tab === 'customers' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="border border-[#DDD3C6] bg-[#FAF7F2] p-5 space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#261C17]">
              Registered Customers ({customers.length})
            </h2>
            {customers.length === 0 ? (
              <p className="text-xs text-[#6D5D54]">No registered customer accounts yet.</p>
            ) : (
              <div className="space-y-2.5 text-xs">
                {customers.map((u) => (
                  <div key={u.id} className="p-3 bg-[#F2ECE4] border border-[#E3D9CD]">
                    <p className="font-semibold text-[#261C17]">{u.name}</p>
                    <p className="text-[#5B4D45]">{u.email} · {u.phone}</p>
                    <p className="text-[#7A665A]">{u.address || u.city}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border border-[#DDD3C6] bg-[#FAF7F2] p-5 space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#261C17]">
              Boutique Inquiries ({inquiries.length})
            </h2>
            {inquiries.length === 0 ? (
              <p className="text-xs text-[#6D5D54]">No customer messages received yet.</p>
            ) : (
              <div className="space-y-2.5 text-xs">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="p-3 bg-[#F2ECE4] border border-[#E3D9CD] space-y-1">
                    <p className="font-semibold text-[#261C17]">
                      {inq.name} · <span className="tabular-nums">{inq.phone}</span>
                    </p>
                    <p className="text-[#9A743E] font-medium">{inq.subject}</p>
                    <p className="text-[#4A3D36]">{inq.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
