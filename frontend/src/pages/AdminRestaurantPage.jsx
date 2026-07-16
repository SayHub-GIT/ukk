import { ArrowLeft, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getRestaurantMenus,
  createRestaurantMenu,
  updateRestaurantMenu,
  deleteRestaurantMenu,
} from "../services/restaurantService";
import StatusMessage from "../components/StatusMessage";
import { getImageUrl } from "../utils/imageUrl";
import { formatCurrency } from "../utils/formatCurrency";

const emptyForm = {
  name: "",
  category: "food",
  description: "",
  price: "",
  stock: "",
  is_available: 1,
};

export default function AdminRestaurantPage() {
  const navigate = useNavigate();
  const [menus, setMenus] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState("info");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    getRestaurantMenus()
      .then((res) => setMenus(res.data || []))
      .catch(() => {
        setTone("error");
        setMessage("Gagal memuat menu restoran.");
      });
  }, []);

  const loadMenus = () => {
    getRestaurantMenus()
      .then((res) => setMenus(res.data || []))
      .catch(() => {
        setTone("error");
        setMessage("Gagal memuat menu restoran.");
      });
  };

  const handleDelete = async (id) => {
    if (!confirm("Hapus menu ini?")) return;
    try {
      await deleteRestaurantMenu(id);
      setTone("success");
      setMessage("Menu berhasil dihapus.");
      loadMenus();
    } catch {
      setTone("error");
      setMessage("Gagal menghapus menu.");
    }
  };

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setImageFile(null);
    setShowModal(true);
  };

  const openEdit = (menu) => {
    setEditing(menu);
    setForm({
      name: menu.name || "",
      category: menu.category || "food",
      description: menu.description || "",
      price: menu.price || "",
      stock: menu.stock || "",
      is_available: menu.is_available,
    });
    setImageFile(null);
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = new FormData();
    payload.append("name", form.name);
    payload.append("category", form.category);
    payload.append("description", form.description);
    payload.append("price", form.price);
    payload.append("stock", form.stock);
    payload.append("is_available", form.is_available);
    if (imageFile) {
      payload.append("image", imageFile);
    }

    try {
      if (editing) {
        await updateRestaurantMenu(editing.id, payload);
        setTone("success");
        setMessage("Menu berhasil diupdate.");
      } else {
        await createRestaurantMenu(payload);
        setTone("success");
        setMessage("Menu berhasil ditambahkan.");
      }
      setShowModal(false);
      loadMenus();
    } catch (err) {
      setTone("error");
      setMessage(err.response?.data?.message || "Gagal menyimpan menu.");
    }
  };

  const filteredMenus = menus.filter((m) =>
    m.name?.toLowerCase().includes(search.toLowerCase())
  );

  const imageUrl = (path) => getImageUrl(path, "");

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="ghost-button small" type="button" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <p className="eyebrow">Staff Panel</p>
            <h1>Restaurant Menu</h1>
          </div>
        </div>
        <button className="ghost-button" type="button" onClick={() => navigate("/admin/restaurant-orders")}>
          <ShoppingBag size={16} />
          View Orders
        </button>
      </div>

      <StatusMessage tone={tone}>{message}</StatusMessage>

      <div className="table-toolbar">
        <input
          placeholder="Cari menu..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="primary-button" onClick={openAdd}>
          + Add Menu
        </button>
      </div>

      <div className="content-card">
        <div className="table-card desktop-table">
          <table className="admin-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Available</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredMenus.map((menu, index) => (
                <tr key={menu.id}>
                  <td>{index + 1}</td>
                  <td>
                    {menu.image ? (
                      <img
                        src={imageUrl(menu.image)}
                        alt={menu.name}
                        style={{ width: 48, height: 48, borderRadius: 8, objectFit: "cover" }}
                      />
                    ) : (
                      "-"
                    )}
                  </td>
                  <td><strong>{menu.name}</strong></td>
                  <td>{menu.category}</td>
                  <td>{formatCurrency(menu.price)}</td>
                  <td>{menu.stock ?? "-"}</td>
                  <td>
                    <span className={`badge ${menu.is_available ? "paid" : "failed"}`}>
                      {menu.is_available ? "Yes" : "No"}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="ghost-button small" onClick={() => openEdit(menu)}>
                        Edit
                      </button>
                      <button className="ghost-button small" onClick={() => handleDelete(menu.id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredMenus.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: "center", color: "var(--muted)" }}>
                    Tidak ada menu ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="success-modal" onClick={() => setShowModal(false)}>
          <div
            className="success-card booking-detail-card"
            onClick={(e) => e.stopPropagation()}
            style={{ textAlign: "left" }}
          >
            <div className="content-card-heading">
              <div>
                <p className="eyebrow">{editing ? "Edit Menu" : "Add Menu"}</p>
                <h2>{editing ? `Edit ${editing.name}` : "Menu Baru"}</h2>
              </div>
              <button className="ghost-button small" onClick={() => setShowModal(false)}>
                Close
              </button>
            </div>

            <form onSubmit={handleSave} className="form-stack" style={{ marginTop: 16 }}>
              <label>
                <span>Name</span>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </label>

              <label>
                <span>Category</span>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option value="food">Food</option>
                  <option value="drink">Drink</option>
                  <option value="dessert">Dessert</option>
                </select>
              </label>

              <label>
                <span>Description</span>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </label>

              <label>
                <span>Price (Rp)</span>
                <input
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </label>

              <label>
                <span>Stock</span>
                <input
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                />
              </label>

              <label>
                <span>Image</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files[0] || null)}
                />
              </label>

              <label>
                <span>Available</span>
                <select
                  value={form.is_available}
                  onChange={(e) => setForm({ ...form, is_available: Number(e.target.value) })}
                >
                  <option value={1}>Yes</option>
                  <option value={0}>No</option>
                </select>
              </label>

              <div className="row-actions" style={{ marginTop: 8 }}>
                <button type="submit" className="primary-button full">
                  {editing ? "Update Menu" : "Create Menu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
