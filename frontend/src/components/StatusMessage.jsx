export default function StatusMessage({ tone = "info", children }) {
  if (!children) return null;

  return <div className={`status-message ${tone}`}>{children}</div>;
}
