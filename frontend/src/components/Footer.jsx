import { Globe, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { Link } from "react-router-dom";

const socialLinks = [
  { icon: <Globe size={18} />, label: "Instagram" },
  { icon: <MessageCircle size={18} />, label: "Facebook" },
  { icon: <Send size={18} />, label: "LinkedIn" },
];



export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-shell">
        <div className="site-footer-brand">
          <div className="brand footer-brand">
            <span>Aurevia</span>
            <small>Grand Palace</small>
          </div>
          <p>Where timeless design meets serene hospitality in the heart of the city.</p>
        </div>

        <div className="site-footer-block">
          <h3>Contact</h3>
          <ul>
            <li>
              <MapPin size={16} />
              18 Palm Avenue, Grand District
            </li>
            <li>
              <Phone size={16} />
              +62 21 5555 0180
            </li>
            <li>
              <Mail size={16} />
              reservations@aurevia-grandpalace.com
            </li>
          </ul>
        </div>

        <div className="site-footer-block">
          <h3>Navigate</h3>
          <ul>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/rooms">Rooms</Link>
            </li>
            <li>
              <Link to="/login">Guest Login</Link>
            </li>
          </ul>
        </div>

        <div className="site-footer-block">
          <h3>Follow</h3>
          <div className="social-links">
            {socialLinks.map((item) => (
              <a href="#" key={item.label} rel="noreferrer" target="_blank">
                {item.icon}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="site-footer-bottom">
        <span>© 2026 Aurevia Grand Palace. All rights reserved.</span>
      </div>
    </footer>
  );
}
