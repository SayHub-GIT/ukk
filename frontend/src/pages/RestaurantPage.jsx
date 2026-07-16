import { Minus, Plus, X, ArrowRight, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getRestaurantMenus, createRestaurantOrder, payRestaurantOrder } from "../services/restaurantService";
import StatusMessage from "../components/StatusMessage";
import { getImageUrl, withImageFallback, FALLBACK_HOTEL_IMAGE } from "../utils/imageUrl";
import { formatCurrency } from "../utils/formatCurrency";

const fallbackImages = [
  FALLBACK_HOTEL_IMAGE,
  FALLBACK_HOTEL_IMAGE,
  FALLBACK_HOTEL_IMAGE,
];

export default function RestaurantPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [qty, setQty] = useState(1);
  const [checkingOut, setCheckingOut] = useState(false);
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState("info");

  const loadMenus = async () => {
    try {
      setLoading(true);
      const res = await getRestaurantMenus();
      const available = (res.data || []).filter(
        (m) => m.is_available === 1 || m.is_available === true
      );
      setMenus(available);
    } catch {
      setError("Gagal memuat menu restoran.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMenus();
  }, []);

  const openDetail = (menu) => {
    // Check if stock is available
    if (menu.stock <= 0) {
      return;
    }
    setSelectedMenu(menu);
    setQty(1);
  };

  const handleBuyNow = async () => {
    // Check if online before processing
    if (!navigator.onLine) {
      setTone("error");
      setMessage("Checkout membutuhkan koneksi internet. Koneksi terputus.");
      return;
    }

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (!selectedMenu) return;

    // Validate quantity against stock
    if (qty > selectedMenu.stock) {
      setTone("error");
      setMessage(`Stok ${selectedMenu.name} tidak mencukupi. Tersedia: ${selectedMenu.stock}, diminta: ${qty}.`);
      return;
    }

    setCheckingOut(true);
    setMessage("");
    try {
      const items = [{
        menu_id: selectedMenu.id,
        quantity: qty,
      }];

      const orderRes = await createRestaurantOrder({ items });
      if (!orderRes.success) {
        setTone("error");
        setMessage(orderRes.message || "Gagal membuat pesanan.");
        setCheckingOut(false);
        return;
      }

      const payRes = await payRestaurantOrder(orderRes.data.id);
      if (!payRes.success || !payRes.data?.snap_token) {
        setTone("error");
        setMessage(payRes.message || "Gagal memproses pembayaran.");
        setCheckingOut(false);
        return;
      }

      // Open Midtrans Snap
      if (window.snap) {
        window.snap.pay(payRes.data.snap_token, {
          onSuccess: () => {
            setSelectedMenu(null);
            navigate("/my-restaurant-orders");
          },
          onPending: () => {
            setSelectedMenu(null);
            navigate("/my-restaurant-orders");
          },
          onError: () => {
            setTone("error");
            setMessage("Pembayaran gagal. Silakan coba lagi.");
          },
          onClose: () => {
            // user closed popup
          },
        });
      } else {
        // Fallback: redirect to Midtrans page
        window.location.href = payRes.data.redirect_url;
      }
    } catch (err) {
      setTone("error");
      setMessage(err.response?.data?.message || "Gagal checkout.");
    } finally {
      setCheckingOut(false);
    }
  };

  const imageUrl = (path, index) =>
    getImageUrl(path, fallbackImages[index % fallbackImages.length]);

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Dining</p>
          <h1>Restaurant Menu</h1>
        </div>
      </div>

      {error && <StatusMessage tone="error">{error}</StatusMessage>}
      {message && <StatusMessage tone={tone}>{message}</StatusMessage>}

      {loading ? (
        <div className="suite-grid">
          {[1, 2, 3].map((i) => (
            <article className="suite-card skeleton-card" key={i}>
              <div className="image-skeleton" />
              <div className="suite-card-body">
                <div className="skeleton-stack">
                  <span className="skeleton-line short" />
                  <span className="skeleton-line" />
                  <span className="skeleton-line medium" />
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : menus.length === 0 ? (
        <div className="empty-state">
          <p>Belum ada menu tersedia.</p>
        </div>
      ) : (
        <div className="menu-grid">
          {menus.map((menu, index) => (
            <article className="menu-card" key={menu.id}>
              <img
                alt={menu.name}
                loading="lazy"
                onError={(e) => withImageFallback(e, fallbackImages[index % fallbackImages.length])}
                src={imageUrl(menu.image, index)}
              />
              <div>
                <span>{menu.category}</span>
                <h3>{menu.name}</h3>
                <p>
                  {menu.description ||
                    `Premium ${menu.category} selection from Aurevia restaurant.`}
                </p>
                <strong>{formatCurrency(menu.price)}</strong>
                
                {/* Stock display */}
                <div style={{ 
                  marginTop: 8, 
                  padding: "4px 8px", 
                  borderRadius: 8, 
                  fontSize: "0.85rem",
                  backgroundColor: menu.stock > 0 ? "var(--success-bg, #e8f5e9)" : "var(--error-bg, #ffebee)",
                  color: menu.stock > 0 ? "var(--success, #2e7d32)" : "var(--error, #c62828)",
                  display: "inline-block"
                }}>
                  {menu.stock > 0 ? `Stock: ${menu.stock} portions` : "Out of Stock"}
                </div>
                
                <button
                  className="primary-button full"
                  onClick={() => openDetail(menu)}
                  style={{ 
                    marginTop: 8,
                    opacity: menu.stock <= 0 ? 0.5 : 1,
                    cursor: menu.stock <= 0 ? "not-allowed" : "pointer"
                  }}
                  disabled={menu.stock <= 0}
                >
                  Order
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail / Quantity Modal */}
      {selectedMenu && (
        <div className="success-modal" onClick={() => setSelectedMenu(null)}>
          <div
            className="success-card booking-detail-card"
            onClick={(e) => e.stopPropagation()}
            style={{ textAlign: "left" }}
          >
            <div className="content-card-heading">
              <div>
                <p className="eyebrow">{selectedMenu.category}</p>
                <h2>{selectedMenu.name}</h2>
              </div>
              <button className="ghost-button small" onClick={() => setSelectedMenu(null)}>
                <X size={16} />
              </button>
            </div>

            {selectedMenu.image && (
              <img
                alt={selectedMenu.name}
                src={imageUrl(selectedMenu.image, 0)}
                style={{
                  width: "100%",
                  height: 200,
                  objectFit: "cover",
                  borderRadius: 16,
                  marginBottom: 16,
                }}
                onError={(e) => withImageFallback(e, fallbackImages[0])}
              />
            )}

            <p style={{ color: "var(--muted)", marginBottom: 16 }}>
              {selectedMenu.description || "Premium dining selection."}
            </p>
            <p style={{ fontWeight: 900, fontSize: "1.2rem", marginBottom: 16 }}>
              {formatCurrency(selectedMenu.price)}
            </p>

            {/* Stock display in modal */}
            <div style={{ 
              marginBottom: 16,
              padding: "8px 12px",
              borderRadius: 8,
              fontSize: "0.9rem",
              backgroundColor: selectedMenu.stock > 0 ? "var(--success-bg, #e8f5e9)" : "var(--error-bg, #ffebee)",
              color: selectedMenu.stock > 0 ? "var(--success, #2e7d32)" : "var(--error, #c62828)",
              display: "inline-block"
            }}>
              {selectedMenu.stock > 0 ? `Stock: ${selectedMenu.stock} portions` : "Out of Stock"}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                marginBottom: 16,
              }}
            >
              <button
                className="ghost-button"
                onClick={() => setQty(Math.max(1, qty - 1))}
                disabled={qty <= 1 || qty > selectedMenu.stock}
              >
                <Minus size={16} />
              </button>
              <span style={{ fontSize: "1.2rem", fontWeight: 900, minWidth: 40, textAlign: "center" }}>
                {qty}
              </span>
              <button 
                className="ghost-button" 
                onClick={() => setQty(qty + 1)}
                disabled={qty >= selectedMenu.stock}
              >
                <Plus size={16} />
              </button>
            </div>

            <p style={{ color: "var(--gold-dark)", fontWeight: 900, marginBottom: 16 }}>
              Subtotal: {formatCurrency(selectedMenu.price * qty)}
            </p>

            <button 
              className="primary-button full" 
              onClick={handleBuyNow}
              disabled={checkingOut || qty > selectedMenu.stock}
            >
              {checkingOut ? (
                <>
                  <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} />
                  Processing...
                </>
              ) : (
                <>
                  Buy Now
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}