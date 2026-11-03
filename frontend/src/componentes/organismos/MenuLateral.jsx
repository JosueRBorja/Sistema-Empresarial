import {
  LayoutDashboard,
  PackagePlus,
  Wrench,
  Boxes,
  Route,
  Users,
  Recycle,
  ArrowUpRight,
  Leaf,
  ShoppingBag,
  Package,
  Wallet,
  ShieldCheck,
} from "lucide-react";
import { pagesByRole } from "../../utilidades/permisos";

const links = [
  ["dashboard", "Vista general", LayoutDashboard],
  ["catalog", "Catálogo de productos", ShoppingBag],
  ["orders", "Pedidos y créditos", Wallet],
  ["products", "Productos y bodega", Package],
  ["devices", "Recepción RAEE", PackagePlus],
  ["workshop", "Taller y diagnóstico", Wrench],
  ["inventory", "Inventario circular", Boxes],
  ["trace", "Trazabilidad", Route],
  ["clients", "Clientes y remitentes", Users],
  ["users", "Usuarios y permisos", ShieldCheck],
];

export default function Sidebar({ page, onNavigate, user }) {
  return (
    <aside className="sidebar">
      <a
        className="brand"
        aria-label="EcoRAEE · Inicio"
        href="#dashboard"
        onClick={(e) => {
          e.preventDefault();
          onNavigate(pagesByRole[user.role][0]);
        }}
      >
        <span className="brand-icon">
          <Recycle size={27} />
        </span>
        <span>
          EcoRAEE<span className="brand-caption">CLOUD / BABYTECH</span>
        </span>
      </a>
      <div className="workspace-label">ESPACIO DE TRABAJO</div>
      <nav aria-label="Navegación principal">
        {links
          .filter(([id]) => pagesByRole[user.role].includes(id))
          .map(([id, label, Icon]) => (
            <button
              key={id}
              aria-label={label}
              title={label}
              className={`nav-link ${page === id ? "active" : ""}`}
              aria-current={page === id ? "page" : undefined}
              onClick={() => onNavigate(id)}
            >
              <Icon size={19} />
              <span>{label}</span>
              {page === id && <span className="nav-dot" />}
            </button>
          ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="circular-note">
          <Leaf size={22} />
          <h3>
            Una segunda vida.
            <br />
            Un mejor futuro.
          </h3>
          <p>Transformamos residuos en nuevas posibilidades.</p>
          <ArrowUpRight size={19} />
        </div>
        <div className="sidebar-footer">
          <span className="online-dot" /> Entorno local <span>v0.2</span>
        </div>
      </div>
    </aside>
  );
}
