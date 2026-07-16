import { BedDouble, ClipboardCheck, LayoutDashboard, LogOut, Menu, ShoppingBag, UtensilsCrossed, UserRound, X, CreditCard, DoorOpen, Search, BarChart3 } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, isStaff, logout, user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";
  const isReceptionist = user?.role === "receptionist";
  const isManager = user?.role === "manager";

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  const customerLinks = [
    { to: "/", label: "Home" },
    { to: "/rooms", label: "Rooms", customerOnly: true },
    { to: "/restaurant", label: "Restaurant", customerOnly: true },
    { to: "/my-restaurant-orders", label: "My Orders", auth: true, customerOnly: true },
    { to: "/reservations", label: "Reservations", auth: true, customerOnly: true },
    { to: "/payments", label: "Payments", auth: true, customerOnly: true },
  ];

  const adminLinks = [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { to: "/admin/bookings", label: "Bookings", icon: ClipboardCheck },
    { to: "/admin/rooms", label: "Rooms", icon: BedDouble },
    { to: "/admin/restaurant", label: "Restaurant Menu", icon: UtensilsCrossed },
    { to: "/admin/restaurant-orders", label: "Restaurant Orders", icon: ShoppingBag },
    { to: "/admin/payments/transactions", label: "Payments", icon: CreditCard },
  ];

  const receptionistLinks = [
    { to: "/receptionist", label: "Dashboard", icon: LayoutDashboard },
    { to: "/receptionist/check-out", label: "Check Out", icon: DoorOpen },
    { to: "/receptionist/guests", label: "Guest Lookup", icon: Search },
  ];

  const managerLinks = [
    { to: "/manager", label: "Dashboard", icon: BarChart3 },
  ];

  const links = isAdmin ? adminLinks : isReceptionist ? receptionistLinks : isManager ? managerLinks : customerLinks;

  return (
    <header className="site-header">
      <nav className="nav-shell" aria-label="Main navigation">
        <Link className="brand" to="/" onClick={() => setOpen(false)}>
          <span>Aurevia</span>
          <small>Grand Palace</small>
        </Link>

        <button
          className="icon-button nav-toggle"
          type="button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div className={`nav-links ${open ? "is-open" : ""}`}>
          {links.map((item) => {
            if (item.auth && !isAuthenticated) return null;
            if (item.staff && !isStaff) return null;
            if (item.customerOnly && isStaff) return null;

            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} onClick={() => setOpen(false)}>
                {Icon && <Icon size={16} style={{ verticalAlign: "middle", marginRight: 4 }} />}
                {item.label}
              </NavLink>
            );
          })}

          {isAuthenticated ? (
            <div className="nav-user">
              <span>
                <UserRound size={16} />
                {user?.full_name || user?.email}
                {isStaff && (
                  <span style={{ fontSize: "0.7rem", color: "var(--gold-dark)", fontWeight: 900, textTransform: "uppercase", marginLeft: 4 }}>
                    ({user?.role})
                  </span>
                )}
              </span>
              <button className="ghost-button" type="button" onClick={handleLogout}>
                <LogOut size={16} />
                Logout
              </button>
            </div>
          ) : (
            <div className="nav-actions">
              <Link className="ghost-button" to="/login" onClick={() => setOpen(false)}>
                Login
              </Link>
              <Link className="primary-button" to="/register" onClick={() => setOpen(false)}>
                <CreditCard size={17} />
                Reserve
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}