import { RefreshCw, FileDown, Search } from "lucide-react";
import { useCallback, useEffect, useState, useMemo } from "react";
import { getDashboardStats } from "../services/dashboardService";
import { getAllBookings } from "../services/bookingService";
import { getRooms } from "../services/roomService";
import { getAllRestaurantOrders } from "../services/restaurantService";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatters";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const heroImage = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=85";

export default function ManagerDashboardPage() {
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [restaurantOrders, setRestaurantOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [statsRes, bookingRes, roomRes, orderRes] = await Promise.all([
        getDashboardStats(),
        getAllBookings(),
        getRooms(),
        getAllRestaurantOrders(),
      ]);
      setStats(statsRes.data);
      setBookings(bookingRes.data || []);
      setRooms(roomRes.data || []);
      setRestaurantOrders(orderRes.data || []);
    } catch (err) {
      if (!navigator.onLine) {
        setError("Tidak dapat mengambil data server. Hubungkan kembali ke server.");
      } else {
        setError(err.response?.data?.message || "Gagal memuat data dashboard.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const recentBookings = bookings.slice(0, 10);
  const recentOrders = restaurantOrders.slice(0, 10);
  const availableRooms = rooms.filter((r) => r.room_status === "available").length;
  const occupiedRooms = rooms.filter((r) => r.room_status === "occupied").length;
  const maintenanceRooms = rooms.filter((r) => r.room_status === "maintenance").length;
  const totalRooms = rooms.length;
  const occupancyRate = totalRooms > 0 ? ((occupiedRooms / totalRooms) * 100).toFixed(1) : 0;

  const filteredBookings = useMemo(() => {
    const q = search.toLowerCase();
    return bookings.filter((b) => {
      const matchesSearch =
        !q ||
        [b.booking_code, b.full_name, b.email]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(q);
      return matchesSearch;
    });
  }, [bookings, search]);

  const exportBookingsPDF = () => {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;
    let yPos = margin;

    // Header with logo area
    doc.setFillColor(212, 175, 55);
    doc.rect(0, 0, pageWidth, 20, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("AUREVIA GRAND PALACE", margin, 13);

    yPos = 30;

    // Report title
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("LAPORAN BOOKING HOTEL", pageWidth / 2, yPos, { align: "center" });

    yPos += 8;
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("Laporan Data Booking Hotel", pageWidth / 2, yPos, { align: "center" });

    yPos += 6;
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    const now = new Date();
    doc.text(`Tanggal Export: ${formatDate(now.toISOString())} ${now.toLocaleTimeString()}`, pageWidth / 2, yPos, { align: "center" });

    yPos += 10;

    // Statistics summary
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Ringkasan Statistik:", margin, yPos);
    yPos += 5;

    autoTable(doc, {
      startY: yPos,
      margin: { left: margin, right: margin },
      head: [["Total Booking", "Pending", "Confirmed", "Checked In", "Checked Out", "Cancelled"]],
      body: [[
        stats?.booking?.total_booking || 0,
        stats?.booking?.pending_booking || 0,
        stats?.booking?.confirmed_booking || 0,
        stats?.booking?.checked_in || 0,
        stats?.booking?.checked_out || 0,
        stats?.booking?.cancelled_booking || 0,
      ]],
      theme: "grid",
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [212, 175, 55], textColor: 255 },
    });

    yPos = doc.lastAutoTable.finalY + 10;

    // Revenue summary
    doc.setFont("helvetica", "bold");
    doc.text("Ringkasan Pendapatan:", margin, yPos);
    yPos += 5;

    const totalRevenue = (Number(stats?.payment?.revenue) || 0) + (Number(stats?.restaurant?.revenue) || 0);
    autoTable(doc, {
      startY: yPos,
      margin: { left: margin, right: margin },
      head: [["Hotel Revenue", "Restaurant Revenue", "Total Revenue"]],
      body: [[
        formatCurrency(stats?.payment?.revenue || 0),
        formatCurrency(stats?.restaurant?.revenue || 0),
        formatCurrency(totalRevenue),
      ]],
      theme: "grid",
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [212, 175, 55], textColor: 255 },
    });

    yPos = doc.lastAutoTable.finalY + 10;

    // Room occupancy
    doc.setFont("helvetica", "bold");
    doc.text("Occupancy Rate:", margin, yPos);
    yPos += 5;

    autoTable(doc, {
      startY: yPos,
      margin: { left: margin, right: margin },
      head: [["Total Room", "Available", "Occupied", "Maintenance", "Occupancy %"]],
      body: [[
        totalRooms,
        availableRooms,
        occupiedRooms,
        maintenanceRooms,
        `${occupancyRate}%`,
      ]],
      theme: "grid",
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [212, 175, 55], textColor: 255 },
    });

    yPos = doc.lastAutoTable.finalY + 10;

    // Main table
    doc.setFont("helvetica", "bold");
    doc.text("Data Booking Terbaru:", margin, yPos);
    yPos += 5;

    const tableData = filteredBookings.map((b) => [
      b.booking_code,
      b.full_name || "-",
      b.room_number || "-",
      formatDate(b.check_in),
      formatDate(b.check_out),
      b.booking_status,
      formatCurrency(b.total_price),
    ]);

    autoTable(doc, {
      startY: yPos,
      margin: { left: margin, right: margin },
      head: [["Kode Booking", "Tamu", "Kamar", "Check In", "Check Out", "Status", "Total"]],
      body: tableData,
      theme: "grid",
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [212, 175, 55], textColor: 255 },
      alternateRowStyles: { fillColor: [245, 245, 245] },
    });

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      doc.text(`Halaman ${i} dari ${pageCount}`, pageWidth / 2, doc.internal.pageSize.getHeight() - 8, { align: "center" });
      doc.text("Aurevia Grand Palace - Hotel Management System", pageWidth / 2, doc.internal.pageSize.getHeight() - 4, { align: "center" });
    }

    doc.save("laporan-booking-hotel.pdf");
  };

  const exportRestaurantPDF = () => {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;
    let yPos = margin;

    // Header with logo area
    doc.setFillColor(212, 175, 55);
    doc.rect(0, 0, pageWidth, 20, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("AUREVIA GRAND PALACE", margin, 13);

    yPos = 30;

    // Report title
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("LAPORAN RESTAURANT", pageWidth / 2, yPos, { align: "center" });

    yPos += 8;
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("Laporan Data Order Restoran", pageWidth / 2, yPos, { align: "center" });

    yPos += 6;
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    const now = new Date();
    doc.text(`Tanggal Export: ${formatDate(now.toISOString())} ${now.toLocaleTimeString()}`, pageWidth / 2, yPos, { align: "center" });

    yPos += 10;

    // Statistics summary
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Ringkasan Statistik:", margin, yPos);
    yPos += 5;

    autoTable(doc, {
      startY: yPos,
      margin: { left: margin, right: margin },
      head: [["Total Order", "Revenue Restaurant", "Revenue Hari Ini", "Revenue Bulan Ini"]],
      body: [[
        stats?.restaurant?.total_orders || 0,
        formatCurrency(stats?.restaurant?.revenue || 0),
        formatCurrency(stats?.restaurant?.revenue_today || 0),
        formatCurrency(stats?.restaurant?.revenue_month || 0),
      ]],
      theme: "grid",
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [212, 175, 55], textColor: 255 },
    });

    yPos = doc.lastAutoTable.finalY + 10;

    // Main table
    doc.setFont("helvetica", "bold");
    doc.text("Data Order Restoran Terbaru:", margin, yPos);
    yPos += 5;

    const tableData = restaurantOrders.map((o) => [
      o.order_code,
      o.full_name || "-",
      formatCurrency(o.total_price),
      o.order_status,
      formatDate(o.created_at),
    ]);

    autoTable(doc, {
      startY: yPos,
      margin: { left: margin, right: margin },
      head: [["Kode Order", "Pelanggan", "Total", "Status", "Tanggal"]],
      body: tableData,
      theme: "grid",
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [212, 175, 55], textColor: 255 },
      alternateRowStyles: { fillColor: [245, 245, 245] },
    });

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      doc.text(`Halaman ${i} dari ${pageCount}`, pageWidth / 2, doc.internal.pageSize.getHeight() - 8, { align: "center" });
      doc.text("Aurevia Grand Palace - Hotel Management System", pageWidth / 2, doc.internal.pageSize.getHeight() - 4, { align: "center" });
    }

    doc.save("laporan-restaurant.pdf");
  };

  return (
    <div className="home-page">
      {/* Hero Section - Static content without API call */}
      <section className="hero-section reveal-on-scroll">
        <div className="hero-copy">
          <div className="star-label" aria-label="Five star luxury hotel">
            <span aria-hidden="true">★★★★★</span>
            Manager Dashboard
          </div>
          <p className="eyebrow">Aurevia Grand Palace</p>
          <h2>Monitor hotel performance, booking activities, restaurant revenue, and operational reports from one centralized dashboard.</h2>
          <p>
            This dashboard provides managers with real-time insights into hotel operations, 
            enabling data-driven decisions for optimal performance and guest satisfaction.
          </p>
        </div>

        <div className="hero-media" aria-label="Aurevia Grand Palace hotel ambience">
          <img
            alt="Aurevia Grand Palace - Luxury Hotel"
            src={heroImage}
          />
          <div className="rating-badge">
            <span>★★★★★</span>
            <div>
              <strong>4.9/5</strong>
              <span>Guest rating</span>
            </div>
          </div>
          <div className="availability-panel">
            <span>Manager Access</span>
            <strong>Read Only</strong>
          </div>
        </div>
      </section>

      <section className="dashboard-page">
        <div className="page-heading">
          <div>
            <p className="eyebrow">Manager Dashboard</p>
            <h1>Hotel Overview</h1>
            <p className="muted" style={{ marginTop: 8 }}>
              Ringkasan operasional hotel &mdash; read only.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="ghost-button" type="button" onClick={exportBookingsPDF}>
              <FileDown size={16} />
              Export Booking PDF
            </button>
            <button className="ghost-button" type="button" onClick={exportRestaurantPDF}>
              <FileDown size={16} />
              Export Restaurant PDF
            </button>
            <button className="ghost-button" type="button" onClick={loadAll}>
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </div>

        {error && <div className="status-message error">{error}</div>}

        {loading ? (
          <div className="skeleton-list">
            {Array.from({ length: 6 }).map((_, i) => (
              <div className="skeleton-row" key={i} />
            ))}
          </div>
        ) : (
          <>
            {/* Booking Statistics */}
            <div className="content-card">
              <div className="content-card-heading">
                <div>
                  <h2>Booking Statistics</h2>
                  <p>Ringkasan booking hotel</p>
                </div>
              </div>
              <div className="summary-grid">
                <div className="summary-card">
                  <p>Total Booking</p>
                  <strong>{stats?.booking?.total_booking || 0}</strong>
                </div>
                <div className="summary-card">
                  <p>Pending</p>
                  <strong>{stats?.booking?.pending_booking || 0}</strong>
                </div>
                <div className="summary-card">
                  <p>Confirmed</p>
                  <strong>{stats?.booking?.confirmed_booking || 0}</strong>
                </div>
                <div className="summary-card">
                  <p>Checked In</p>
                  <strong>{stats?.booking?.checked_in || 0}</strong>
                </div>
                <div className="summary-card">
                  <p>Checked Out</p>
                  <strong>{stats?.booking?.checked_out || 0}</strong>
                </div>
                <div className="summary-card">
                  <p>Cancelled</p>
                  <strong>{stats?.booking?.cancelled_booking || 0}</strong>
                </div>
              </div>
            </div>

            {/* Revenue Summary */}
            <div className="content-card">
              <div className="content-card-heading">
                <div>
                  <h2>Revenue Summary</h2>
                  <p>Pendapatan hotel & restoran</p>
                </div>
              </div>
              <div className="summary-grid">
                <div className="summary-card">
                  <p>Revenue Today</p>
                  <strong>{formatCurrency(stats?.revenue?.today || 0)}</strong>
                  <span>Hotel: {formatCurrency(stats?.revenue?.today || 0)} | Resto: {formatCurrency(stats?.restaurant?.revenue_today || 0)}</span>
                </div>
                <div className="summary-card">
                  <p>Revenue Month</p>
                  <strong>{formatCurrency(stats?.revenue?.month || 0)}</strong>
                  <span>Hotel: {formatCurrency(stats?.revenue?.month || 0)} | Resto: {formatCurrency(stats?.restaurant?.revenue_month || 0)}</span>
                </div>
                <div className="summary-card">
                  <p>Revenue Year</p>
                  <strong>{formatCurrency(stats?.revenue?.year || 0)}</strong>
                  <span>Hotel: {formatCurrency(stats?.revenue?.year || 0)} | Resto: {formatCurrency(stats?.restaurant?.revenue_year || 0)}</span>
                </div>
                <div className="summary-card revenue-card">
                  <p>Total Revenue Hotel</p>
                  <strong>{formatCurrency(stats?.payment?.revenue || 0)}</strong>
                </div>
                <div className="summary-card">
                  <p>Total Revenue Restaurant</p>
                  <strong>{formatCurrency(stats?.restaurant?.revenue || 0)}</strong>
                </div>
                <div className="summary-card">
                  <p>Total Revenue All</p>
                  <strong>{formatCurrency((Number(stats?.payment?.revenue) || 0) + (Number(stats?.restaurant?.revenue) || 0))}</strong>
                </div>
              </div>
            </div>

            {/* Room Occupancy */}
            <div className="content-card">
              <div className="content-card-heading">
                <div>
                  <h2>Room Occupancy</h2>
                  <p>Statistik kamar</p>
                </div>
              </div>
              <div className="summary-grid">
                <div className="summary-card">
                  <p>Occupancy Rate</p>
                  <strong>{occupancyRate}%</strong>
                  <span>{occupiedRooms} / {totalRooms} rooms</span>
                </div>
                <div className="summary-card">
                  <p>Available</p>
                  <strong>{availableRooms}</strong>
                </div>
                <div className="summary-card">
                  <p>Occupied</p>
                  <strong>{occupiedRooms}</strong>
                </div>
                <div className="summary-card">
                  <p>Maintenance</p>
                  <strong>{maintenanceRooms}</strong>
                </div>
              </div>
            </div>

            {/* Guest Statistics */}
            <div className="content-card">
              <div className="content-card-heading">
                <div>
                  <h2>Guest Statistics</h2>
                  <p>Data tamu</p>
                </div>
              </div>
              <div className="summary-grid">
                <div className="summary-card">
                  <p>Total Guest Terdaftar</p>
                  <strong>{stats?.customer?.total_customer || 0}</strong>
                </div>
                <div className="summary-card">
                  <p>Guest Aktif</p>
                  <strong>{stats?.guest?.active || 0}</strong>
                </div>
              </div>
            </div>

            {/* Recent Bookings */}
            <div className="content-card">
              <div className="content-card-heading">
                <div>
                  <h2>Recent Bookings</h2>
                  <p>10 booking terbaru</p>
                </div>
                <label className="search-input" style={{ margin: 0 }}>
                  <Search size={16} />
                  <input
                    type="text"
                    value={search}
                    placeholder="Cari nama, email, kode booking..."
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </label>
              </div>
              <div className="table-card desktop-table">
                <table>
                  <thead>
                    <tr>
                      <th>Booking Code</th>
                      <th>Guest</th>
                      <th>Room</th>
                      <th>Check In</th>
                      <th>Check Out</th>
                      <th>Payment Status</th>
                      <th>Booking Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentBookings.map((b) => (
                      <tr key={b.id}>
                        <td><strong>{b.booking_code}</strong></td>
                        <td>{b.full_name || "-"}</td>
                        <td>
                          {b.room_type}
                          <small>{b.room_number}</small>
                        </td>
                        <td>{formatDate(b.check_in)}</td>
                        <td>{formatDate(b.check_out)}</td>
                        <td>
                          <span className={`badge ${b.payment_status === "paid" || b.payment_status === "settlement" ? "paid" : "pending"}`}>
                            {b.payment_status || "pending"}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${b.booking_status === "cancelled" ? "failed" : b.booking_status === "confirmed" || b.booking_status === "checked_in" || b.booking_status === "checked_out" ? "paid" : ""}`}>
                            {b.booking_status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Restaurant Orders */}
            <div className="content-card">
              <div className="content-card-heading">
                <div>
                  <h2>Recent Restaurant Orders</h2>
                  <p>10 order restoran terbaru</p>
                </div>
              </div>
              <div className="table-card desktop-table">
                <table>
                  <thead>
                    <tr>
                      <th>Order Code</th>
                      <th>Guest</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Created At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((o) => (
                      <tr key={o.id}>
                        <td><strong>{o.order_code}</strong></td>
                        <td>{o.full_name || "-"}</td>
                        <td>{formatCurrency(o.total_price)}</td>
                        <td>
                          <span className={`badge ${o.order_status === "paid" ? "paid" : "pending"}`}>
                            {o.order_status}
                          </span>
                        </td>
                        <td>{formatDate(o.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}