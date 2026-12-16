import { useState, useMemo, useEffect } from 'react';
import { ArrowLeft, Search, Truck, ShieldCheck, RefreshCw } from 'lucide-react';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { WilayasSection } from './components/WilayasSection';
import { OrdersModal } from './components/OrdersModal';
import {
  CATEGORIES,
  HERO_IMAGE,
  PRODUCTS,
  type Product,
  type ProductCategory,
} from './data/products';
import {
  addOrUpdateCartItem,
  calculateCartCount,
  updateCartItemQuantity,
  type CartItem,
  type OrderRecord,
} from './utils/store';

const CART_STORAGE_KEY = 'khutwa_cart_v1';
const ORDERS_STORAGE_KEY = 'khutwa_orders_v1';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => loadFromStorage(CART_STORAGE_KEY, []));
  const [orders, setOrders] = useState<OrderRecord[]>(() => loadFromStorage(ORDERS_STORAGE_KEY, []));
  const [showAnnouncement, setShowAnnouncement] = useState(true);

  // Filters
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  // Modals / Drawers
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [defaultWilayaCode, setDefaultWilayaCode] = useState('16');

  // Subtle transient feedback banner when item is added
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((product) => {
      const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [activeCategory, searchQuery, sortBy]);

  const cartCount = calculateCartCount(cart);

  function handleAddToCart(product: Product, size: number, colorName: string) {
    setCart((prev) =>
      addOrUpdateCartItem(prev, {
        productId: product.id,
        name: product.name,
        image: product.image,
        price: product.price,
        size,
        colorName,
      })
    );
    setSelectedProduct(null);
    setToast(`تمت إضافة «${product.name}» (مقاس ${size}) إلى السلة`);
  }

  function handleBuyNow(product: Product, size: number, colorName: string) {
    setCart((prev) =>
      addOrUpdateCartItem(prev, {
        productId: product.id,
        name: product.name,
        image: product.image,
        price: product.price,
        size,
        colorName,
      })
    );
    setSelectedProduct(null);
    setCheckoutOpen(true);
  }

  function handleUpdateQty(key: string, delta: number) {
    setCart((prev) => updateCartItemQuantity(prev, key, delta));
  }

  function handleRemoveItem(key: string) {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }

  function handleOrderConfirmed(order: OrderRecord) {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  }

  function handleSelectWilayaForOrder(code: string) {
    setDefaultWilayaCode(code);
    if (cart.length > 0) {
      setCheckoutOpen(true);
    } else {
      const el = document.getElementById('collection');
      el?.scrollIntoView({ behavior: 'smooth' });
      setToast(`تم اختيار الولاية رقم ${code}. اختر حذاءك الآن لإتمام الطلب.`);
    }
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FAFAF9] text-[#18181B]">
      <Header
        cartCount={cartCount}
        ordersCount={orders.length}
        showAnnouncement={showAnnouncement}
        onDismissAnnouncement={() => setShowAnnouncement(false)}
        onOpenCart={() => setCartOpen(true)}
        onOpenOrders={() => setOrdersOpen(true)}
      />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-14 md:pt-12 md:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center gap-6">
              <p className="text-xs font-medium text-[#52525B]">
                الجزائر · توصيل متوفر إلى 69 ولاية
              </p>
              <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-extrabold leading-[1.15] tracking-tight text-[#18181B] [text-wrap:balance]">
                أحذية مصممة للراحة والأناقة في كل خطوة
              </h1>
              <p className="text-base text-[#52525B] leading-relaxed max-w-md">
                تشكيلة مختارة من الأحذية الرياضية واليومية والجلدية الرسمية، تُشحن بسرعة إلى المكتب أو لباب المنزل في جميع ولايات الجزائر الـ 69 مع الدفع عند الاستلام.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href="#collection"
                  className="inline-flex items-center gap-2 bg-[#18181B] hover:bg-[#27272A] text-white font-semibold px-6 py-3 rounded-lg text-sm transition-colors whitespace-nowrap"
                >
                  <span>تصفح التشكيلة</span>
                  <ArrowLeft className="w-4 h-4" />
                </a>
                <a
                  href="#delivery"
                  className="text-sm font-medium text-[#18181B] hover:text-[#1D4ED8] underline underline-offset-4 transition-colors whitespace-nowrap py-2"
                >
                  أسعار التوصيل لـ 69 ولاية
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative overflow-hidden rounded-2xl bg-[#EAEAE6] h-full min-h-[280px] sm:min-h-[380px] lg:min-h-[440px]">
                <img
                  src={HERO_IMAGE}
                  alt="زوج أحذية جلدية بيضاء وفحمية من متجر خطوة معروضة على قاعدة إسمنتية"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center lg:h-full"
                />
              </div>
            </div>
          </div>

          {/* Full-width quiet trust strip */}
          <div className="mt-10 pt-8 border-t border-[#E4E4E7] grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
            <div className="flex items-start gap-3">
              <Truck className="w-5 h-5 text-[#18181B] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#18181B]">توصيل شامل لـ 69 ولاية</p>
                <p className="text-[#52525B] text-xs mt-0.5">بما فيها الولايات الجديدة (59–69) للمكتب أو المنزل</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#18181B] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#18181B]">الدفع عند الاستلام</p>
                <p className="text-[#52525B] text-xs mt-0.5">تأكد من المقاس والجودة قبل تسديد المبلغ</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <RefreshCw className="w-5 h-5 text-[#18181B] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#18181B]">استبدال سهل للمقاس</p>
                <p className="text-[#52525B] text-xs mt-0.5">إمكانية تغيير المقاس خلال 48 ساعة من الاستلام</p>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Collection */}
        <section id="collection" className="scroll-mt-28 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20 border-t border-[#E4E4E7]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#18181B]">
                التشكيلة المختارة
              </h2>
              <p className="text-sm text-[#52525B] mt-2">
                اضغط على أي موديل لاختيار المقاس واللون والطلب مباشرة.
              </p>
            </div>
            <p className="text-xs text-[#52525B] tabular-nums shrink-0">
              {filteredProducts.length} موديلات متوفرة
            </p>
          </div>

          {/* Interactive Filters Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10">
            <div className="flex items-center gap-1 p-1 bg-[#F4F4F5] rounded-lg overflow-x-auto">
              {CATEGORIES.map((category) => {
                const active = activeCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setActiveCategory(category.id)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active ? 'bg-white text-[#18181B] shadow-sm' : 'text-[#52525B] hover:text-[#18181B]'
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <div className="relative">
                <Search className="w-4 h-4 text-[#71717A] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <label htmlFor="product-search" className="sr-only">ابحث عن حذاء</label>
                <input
                  id="product-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن موديل..."
                  className="w-full sm:w-56 pr-9 pl-3 py-2 text-sm border border-[#E4E4E7] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                />
              </div>

              <label htmlFor="product-sort" className="sr-only">ترتيب المنتجات</label>
              <select
                id="product-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
                className="px-3 py-2 text-sm border border-[#E4E4E7] rounded-lg bg-white text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              >
                <option value="featured">الأكثر تميزاً</option>
                <option value="price-asc">السعر: من الأقل إلى الأعلى</option>
                <option value="price-desc">السعر: من الأعلى إلى الأقل</option>
              </select>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="py-16 text-center bg-white border border-[#E4E4E7] rounded-xl">
              <p className="font-display text-lg font-bold text-[#18181B]">لم نعثر على نتائج مطابقة</p>
              <p className="text-sm text-[#52525B] mt-1">جرّب مسح البحث أو اختيار فئة أخرى.</p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                className="mt-4 px-4 py-2 text-sm font-medium bg-[#18181B] text-white rounded-lg hover:bg-[#27272A] transition-colors cursor-pointer"
              >
                عرض جميع الأحذية
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10 md:gap-x-8">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={(p) => setSelectedProduct(p)}
                />
              ))}
            </div>
          )}
        </section>

        {/* 69 Wilayas Delivery Pricing Section */}
        <WilayasSection onSelectWilayaForOrder={handleSelectWilayaForOrder} />
      </main>

      {/* Footer */}
      <footer className="bg-[#18181B] text-[#E4E4E7] border-t border-[#27272A]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-[#27272A]">
            <div>
              <p className="font-display text-2xl font-extrabold text-white mb-2">خطوة</p>
              <p className="text-sm text-[#A1A1AA] leading-relaxed max-w-xs">
                متجر أحذية جزائري يقدم موديلات مختارة بعناية مع خدمة التوصيل للمكتب أو المنزل في 69 ولاية.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-white mb-3">روابط سريعة</p>
              <ul className="space-y-2 text-sm text-[#A1A1AA]">
                <li><a href="#collection" className="hover:text-white transition-colors">التشكيلة الكاملة</a></li>
                <li><a href="#delivery" className="hover:text-white transition-colors">أسعار التوصيل (69 ولاية)</a></li>
                <li>
                  <button
                    type="button"
                    onClick={() => setOrdersOpen(true)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    متابعة طلباتي
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-white mb-3">طرق التوصيل والدفع</p>
              <p className="text-sm text-[#A1A1AA] leading-relaxed">
                الدفع نقداً عند الاستلام (COD) في جميع الولايات الـ 69، سواء عند الاستلام من مكتب التوصيل أو أمام باب المنزل.
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A1A1AA]">
            <p>© {new Date().getFullYear()} خطوة للأحذية — الجزائر. جميع الحقوق محفوظة.</p>
            <p>الدفع عند الاستلام · 69 ولاية</p>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        items={cart}
        existingOrdersCount={orders.length}
        defaultWilayaCode={defaultWilayaCode}
        onClose={() => setCheckoutOpen(false)}
        onOrderConfirmed={handleOrderConfirmed}
      />

      <OrdersModal
        open={ordersOpen}
        orders={orders}
        onClose={() => setOrdersOpen(false)}
        onClearOrders={() => setOrders([])}
      />

      {/* Quiet Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#18181B] text-white text-sm font-medium px-5 py-3 rounded-xl shadow-lg max-w-[92vw] text-center"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
