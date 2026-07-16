const statusConfig = {
  available: { label: "Available", className: "available" },
  booked: { label: "Booked", className: "booked" },
  maintenance: { label: "Maintenance", className: "maintenance" },
  cleaning: { label: "Cleaning", className: "cleaning" },
};

export default function RoomStatusBadge({ status }) {
  const config = statusConfig[status] || { label: status || "Unknown", className: "default" };

  return <span className={`room-status-badge ${config.className}`}>{config.label}</span>;
}
