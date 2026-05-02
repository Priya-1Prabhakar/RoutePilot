import { NavLink, Outlet } from "react-router-dom";
import "./Layout.css";

const nav = [
  { to: "/",          icon: "📊", label: "Dashboard"       },
  { to: "/map",       icon: "🗺️", label: "Live Map"        },
  { to: "/orders",    icon: "📦", label: "Orders"          },
  { to: "/routes",    icon: "🛣️", label: "Route Optimizer" },
  { to: "/warehouse", icon: "🏭", label: "Warehouse"       },
  { to: "/drivers",   icon: "🧑‍✈️", label: "Drivers"        },
  { to: "/analytics", icon: "📈", label: "Analytics"       },
];

export default function Layout() {
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo"><span>🚚</span> SmartChain</div>
        <nav>
          {nav.map(n => (
            <NavLink key={n.to} to={n.to} end={n.to === "/"} className={({ isActive }) => "nav-item" + (isActive ? " active" : "")} data-testid={`nav-${n.label.toLowerCase().replace(/\s/g,"-")}`}>
              <span className="icon">{n.icon}</span> {n.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="main">
        <header className="topbar">
          <h1 id="page-title">SmartChain</h1>
          <div className="topbar-right">
            <span className="notif" data-testid="notifications-btn">🔔 <span className="badge">3</span></span>
            <span className="date">Thu, Apr 30 2026</span>
            <div className="avatar" data-testid="user-avatar">PM</div>
          </div>
        </header>
        <div className="content-area">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
