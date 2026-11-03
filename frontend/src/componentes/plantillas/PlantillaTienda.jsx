import { useState } from "react";
import {
  Recycle,
  UserRound,
  LogOut,
  LockKeyhole,
  ShoppingBag,
  X,
  CheckCircle2,
} from "lucide-react";
import Catalog from "../../paginas/Tienda";
import Button from "../atomos/Boton";
import Modal from "../organismos/Modal";
import PurchaseHistory from "../organismos/HistorialCompras";

// La tienda tiene su propia composición. El menú de departamentos queda para el personal.
export default function CustomerStorefront({ user, onAccess, onLogout }) {
  const [history, setHistory] = useState(false);
  const [message, setMessage] = useState("");
  return (
    <div className="storefront">
      <header className="store-header">
        <a className="store-brand" href="#tienda">
          <span>
            <Recycle size={25} />
          </span>
          <strong>
            BabyTech<small>by EcoRAEE</small>
          </strong>
        </a>
        <nav aria-label="Navegación de tienda">
          {user ? (
            <>
              <span className="store-greeting">
                <UserRound size={16} /> Hola, {user.name.split(" ")[0]}
              </span>
              <Button variant="secondary" onClick={() => setHistory(true)}>
                <ShoppingBag size={16} /> Mis compras
              </Button>
              <Button
                variant="ghost"
                aria-label="Cerrar sesión"
                onClick={async () => {
                  try {
                    await onLogout();
                  } catch (err) {
                    setMessage(err.message);
                  }
                }}
              >
                <LogOut size={17} />
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => onAccess("login")}>
                Iniciar sesión
              </Button>
              <Button onClick={() => onAccess("register")}>Regístrate</Button>
              <button
                className="advanced-access"
                onClick={() => onAccess("staff")}
              >
                <LockKeyhole size={14} /> Acceso avanzado
              </button>
            </>
          )}
        </nav>
      </header>
      <main className="store-main" id="tienda">
        <Catalog
          user={user}
          clients={[]}
          notify={setMessage}
          onOrders={() => setHistory(true)}
          onLoginRequired={() => onAccess("register")}
        />
      </main>
      <footer className="store-footer">
        <span>BabyTech & Mobility · Una nueva aventura, una segunda vida.</span>
        <span>Compra en línea · Retiro en tienda o entrega</span>
      </footer>
      {history && user && (
        <Modal title="Mis compras y cuotas" onClose={() => setHistory(false)}>
          <PurchaseHistory user={user} notify={setMessage} />
        </Modal>
      )}
      {message && (
        <div className="toast" role="status">
          <CheckCircle2 size={18} />
          {message}
          <button
            aria-label="Cerrar notificación"
            onClick={() => setMessage("")}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
