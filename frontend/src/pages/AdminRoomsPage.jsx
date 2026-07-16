import { ArrowLeft } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getRooms, deleteRoom, createRoom, updateRoom } from "../services/roomService";
import { getRoomTypes } from "../services/roomTypeService";
import { getAllBookings } from "../services/bookingService";
import StatusMessage from "../components/StatusMessage";
import { formatCurrency } from "../utils/formatCurrency";

const PER_PAGE = 10;

const emptyForm = {
  room_type_id: "",
  room_number: "",
  floor: "",
  price_override: "",
  room_status: "available",
  notes: "",
};

// Valid room statuses for admin (Occupied is excluded - only system can set it)
const ADMIN_ROOM_STATUSES = ["available", "maintenance"];

export default function AdminRoomsPage() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [roomTypes, setRoomTypes] = useState([]);
  const [activeBookingRoomIds, setActiveBookingRoomIds] = useState(new Set());
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortKey, setSortKey] = useState("room_number");
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState("info");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getRooms(),
      getRoomTypes(),
      getAllBookings(),
    ])
      .then(([roomsRes, typesRes, bookingsRes]) => {
        setRooms(roomsRes.data || []);
        setRoomTypes(typesRes.data || []);
        const activeIds = new Set(
          (bookingsRes.data || [])
            .filter((b) => ["pending", "confirmed", "checked_in"].includes(b.booking_status))
            .map((b) => Number(b.room_id))
        );
        setActiveBookingRoomIds(activeIds);
      })
      .catch(() => {
        setTone("error");
        setMessage("Gagal memuat data.");
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const sortIcon = (key) => {
    if (sortKey !== key) return " ↕";
    return sortDir === "asc" ? " ↑" : " ↓";
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    let result = rooms.filter((r) => {
      if (!r.room_number.toLowerCase().includes(q)) return false;
      if (filterType !== "all" && String(r.room_type_id) !== filterType) return false;
      if (filterStatus !== "all" && r.room_status !== filterStatus) return false;
      return true;
    });

    result.sort((a, b) => {
      let va = a[sortKey] ?? "";
      let vb = b[sortKey] ?? "";
      if (sortKey === "room_number") {
        va = String(va).padStart(10, "0");
        vb = String(vb).padStart(10, "0");
      }
      if (sortKey === "base_price" || sortKey === "price_override") {
        va = Number(va) || 0;
        vb = Number(vb) || 0;
      }
      if (typeof va === "string") {
        return sortDir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
      }
      return sortDir === "asc" ? va - vb : vb - va;
    });

    return result;
  }, [rooms, search, filterType, filterStatus, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  const refreshData = () => {
    setLoading(true);
    Promise.all([
      getRooms(),
      getRoomTypes(),
      getAllBookings(),
    ])
      .then(([roomsRes, typesRes, bookingsRes]) => {
        setRooms(roomsRes.data || []);
        setRoomTypes(typesRes.data || []);
        const activeIds = new Set(
          (bookingsRes.data || [])
            .filter((b) => ["pending", "confirmed", "checked_in"].includes(b.booking_status))
            .map((b) => Number(b.room_id))
        );
        setActiveBookingRoomIds(activeIds);
      })
      .catch(() => {
        setTone("error");
        setMessage("Gagal memuat data.");
      })
      .finally(() => setLoading(false));
  };

  const handleDelete = async (room) => {
    if (activeBookingRoomIds.has(Number(room.id))) {
      setTone("error");
      setMessage(`Kamar ${room.room_number} memiliki booking aktif. Tidak bisa dihapus.`);
      return;
    }
    if (!confirm(`Hapus kamar ${room.room_number}?`)) return;
    try {
      await deleteRoom(room.id);
      setTone("success");
      setMessage(`Kamar ${room.room_number} berhasil dihapus.`);
      refreshData();
    } catch (err) {
      setTone("error");
      setMessage(err.response?.data?.message || "Gagal menghapus kamar.");
    }
  };

  const normalizeForm = (data) => {
    const copy = { ...data };
    if (copy.price_override === "" || copy.price_override === null || copy.price_override === undefined) {
      copy.price_override = null;
    }
    return copy;
  };

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (room) => {
    setEditing(room);
    setForm({
      room_type_id: room.room_type_id || "",
      room_number: room.room_number || "",
      floor: room.floor || "",
      price_override: room.price_override || "",
      room_status: room.room_status || "available",
      notes: room.notes || "",
    });
    setShowModal(true);
  };

  const hasStatusConflict = (newStatus) => {
    if (!editing) return false;
    const hasActive = activeBookingRoomIds.has(Number(editing.id));
    return hasActive && newStatus === "available" && (editing.room_status === "booked" || editing.room_status === "occupied");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (hasStatusConflict(form.room_status)) {
      setTone("error");
      setMessage(`Kamar ${editing.room_number} memiliki booking aktif. Tidak bisa diubah ke Available.`);
      return;
    }
    setSaving(true);
    const payload = normalizeForm(form);
    try {
      if (editing) {
        await updateRoom(editing.id, payload);
        setTone("success");
        setMessage(`Kamar ${form.room_number} berhasil diupdate.`);
      } else {
        await createRoom(payload);
        setTone("success");
        setMessage(`Kamar ${form.room_number} berhasil ditambahkan.`);
      }
      setShowModal(false);
      refreshData();
    } catch (err) {
      setTone("error");
      setMessage(err.response?.data?.message || "Gagal menyimpan kamar.");
    } finally {
      setSaving(false);
    }
  };

  const statusBadgeClass = (s) => {
    if (s === "available") return "paid";
    if (s === "booked" || s === "occupied") return "";
    if (s === "maintenance") return "failed";
    return "";
  };

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="ghost-button small" type="button" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <p className="eyebrow">Staff Panel</p>
            <h1>Room Management</h1>
          </div>
        </div>
      </div>

      <StatusMessage tone={tone}>{message}</StatusMessage>

      <div className="table-toolbar" style={{ flexWrap: "wrap" }}>
        <input
          placeholder="Cari nomor kamar..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          style={{ width: 260 }}
        />
        <select
          value={filterType}
          onChange={(e) => { setFilterType(e.target.value); setPage(1); }}
          style={{ width: 200, minHeight: 48, borderRadius: 16, border: "1px solid var(--line)", padding: "0 15px" }}
        >
          <option value="all">All Types</option>
          {roomTypes.map((rt) => (
            <option key={rt.id} value={String(rt.id)}>{rt.name}</option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
          style={{ width: 180, minHeight: 48, borderRadius: 16, border: "1px solid var(--line)", padding: "0 15px" }}
        >
          <option value="all">All Status</option>
          <option value="available">Available</option>
          <option value="booked">Booked</option>
          <option value="occupied">Occupied</option>
          <option value="maintenance">Maintenance</option>
        </select>
        <button className="primary-button" onClick={openAdd}>+ Add Room</button>
      </div>

      <div className="content-card" style={{ padding: 0 }}>
        {loading ? (
          <div className="skeleton-list" style={{ padding: 20 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div className="skeleton-row" key={i} />
            ))}
          </div>
        ) : (
          <>
            <div className="table-card desktop-table">
              <table>
                <thead>
                  <tr>
                    <th style={{ cursor: "pointer" }} onClick={() => toggleSort("room_number")}>
                      Room{sortIcon("room_number")}
                    </th>
                    <th>Type</th>
                    <th style={{ cursor: "pointer" }} onClick={() => toggleSort("floor")}>
                      Floor{sortIcon("floor")}
                    </th>
                    <th>Capacity</th>
                    <th style={{ cursor: "pointer" }} onClick={() => toggleSort("base_price")}>
                      Base Price{sortIcon("base_price")}
                    </th>
                    <th style={{ cursor: "pointer" }} onClick={() => toggleSort("price_override")}>
                      Override{sortIcon("price_override")}
                    </th>
                    <th style={{ cursor: "pointer" }} onClick={() => toggleSort("room_status")}>
                      Status{sortIcon("room_status")}
                    </th>
                    <th>Notes</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {paged.map((room) => (
                    <tr key={room.id}>
                      <td><strong>{room.room_number}</strong></td>
                      <td>{room.room_type_name}</td>
                      <td>{room.floor}</td>
                      <td>{room.capacity} persons</td>
                      <td>{formatCurrency(room.base_price)}</td>
                      <td>{room.price_override ? formatCurrency(room.price_override) : <span style={{ color: "var(--muted)" }}>—</span>}</td>
                      <td>
                        <span className={`badge ${statusBadgeClass(room.room_status)}`}>
                          {room.room_status}
                        </span>
                        {activeBookingRoomIds.has(Number(room.id)) && (
                          <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)", marginTop: 2 }}>active booking</span>
                        )}
                      </td>
                      <td style={{ maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: room.notes ? undefined : "var(--muted)" }}>
                        {room.notes || "—"}
                      </td>
                      <td>
                        <div className="row-actions">
                          <button className="ghost-button small" onClick={() => openEdit(room)}>Edit</button>
                          <button className="ghost-button small" onClick={() => handleDelete(room)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {paged.length === 0 && (
                    <tr>
                      <td colSpan={9} style={{ textAlign: "center", padding: 32, color: "var(--muted)" }}>
                        Tidak ada kamar ditemukan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 10, padding: "14px 20px", borderTop: "1px solid var(--line)" }}>
                <button className="ghost-button small" disabled={safePage <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
                <span style={{ color: "var(--muted)", fontWeight: 700, fontSize: "0.9rem" }}>Page {safePage} of {totalPages}</span>
                <button className="ghost-button small" disabled={safePage >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
              </div>
            )}
          </>
        )}
      </div>

      {showModal && (
        <div className="success-modal" onClick={() => setShowModal(false)}>
          <div className="success-card booking-detail-card" onClick={(e) => e.stopPropagation()} style={{ textAlign: "left", maxHeight: "90vh", overflowY: "auto" }}>
            <div className="content-card-heading">
              <div>
                <p className="eyebrow">{editing ? "Edit Room" : "Add Room"}</p>
                <h2>{editing ? `Edit ${editing.room_number}` : "Room Baru"}</h2>
              </div>
              <button className="ghost-button small" onClick={() => setShowModal(false)}>Close</button>
            </div>

            <form onSubmit={handleSave} className="form-stack" style={{ marginTop: 16 }}>
              {editing && (
                <div className="status-message info" style={{ marginBottom: 8 }}>
                  Current status: <strong>{editing.room_status}</strong>
                  {activeBookingRoomIds.has(Number(editing.id)) && (
                    <span style={{ display: "block", marginTop: 4 }}>⚠ Room has active booking — cannot change to Available.</span>
                  )}
                </div>
              )}

              <label>
                <span>Room Type</span>
                <select value={form.room_type_id} onChange={(e) => setForm({ ...form, room_type_id: e.target.value })} required>
                  <option value="">Pilih tipe kamar...</option>
                  {roomTypes.map((rt) => (
                    <option key={rt.id} value={rt.id}>
                      {rt.name} ({formatCurrency(rt.base_price)}/night &middot; {rt.capacity} persons)
                    </option>
                  ))}
                </select>
              </label>

              <div className="form-grid">
                <label><span>Room Number</span><input type="text" value={form.room_number} onChange={(e) => setForm({ ...form, room_number: e.target.value })} required /></label>
                <label>
                  <span>Floor</span>
                  <select value={form.floor} onChange={(e) => setForm({ ...form, floor: e.target.value })} required>
                    <option value="">Pilih lantai...</option>
                    {Array.from({ length: 29 }, (_, i) => i + 1).map((f) => (
                      <option key={f} value={f}>Floor {f}</option>
                    ))}
                  </select>
                </label>
              </div>

              <label>
                <span>Price Override (Rp) <span style={{ fontWeight: 400, color: "var(--muted)" }}>— optional</span></span>
                <input type="number" value={form.price_override} onChange={(e) => setForm({ ...form, price_override: e.target.value })} min={0} />
              </label>

              <label>
                <span>Status</span>
                <select value={form.room_status} onChange={(e) => setForm({ ...form, room_status: e.target.value })}>
                  {ADMIN_ROOM_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>
                {editing && hasStatusConflict(form.room_status) && (
                  <span style={{ color: "var(--red)", fontSize: "0.85rem", fontWeight: 700 }}>
                    Cannot set to Available while room has active bookings.
                  </span>
                )}
              </label>

              <label><span>Notes</span><input type="text" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>

              <div className="row-actions" style={{ marginTop: 8 }}>
                <button type="submit" className="primary-button full" disabled={saving}>
                  {saving ? "Menyimpan..." : editing ? "Update Room" : "Create Room"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}