import { useState } from "react";
import { Recycle, LogOut, X, CheckCircle2 } from "lucide-react";
import Catalog from "../../paginas/Tienda";
import Button from "../atomos/Boton";
import Modal from "../organismos/Modal";
import PurchaseHistory from "../organismos/HistorialCompras";

// La tienda tiene su propia composición. El menú de departamentos queda para el personal.
export default function CustomerStorefront({ user, onAccess, onLogout }) {
  const [history, setHistory] = useState(false);
  const [message, setMessage] = useState("");
  const [carritoAbierto, abrirCarrito] = useState(false);
  const [cantidadCarrito, actualizarCantidad] = useState(0);
  return (
    <div className="storefront">
      <header className="store-header">
        <nav className="store-nav-left" aria-label="Información de tienda">
          <a href="#tienda">Tienda</a>
          <a href="#programa-circular">Plan canje</a>
          {!user && (
            <button onClick={() => onAccess("staff")}>Acceso avanzado</button>
          )}
        </nav>
        <a className="store-brand" href="#tienda">
          <span>
            <Recycle size={25} />
          </span>
          <strong>
            Baby<span className="marca-color">Tech</span>
            <small>by EcoRAEE</small>
          </strong>
        </a>
        <nav className="store-nav-right" aria-label="Navegación de tienda">
          {user ? (
            <>
              <button onClick={() => setHistory(true)}>Mi cuenta</button>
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
              <button onClick={() => onAccess("login")}>Iniciar sesión</button>
              <button onClick={() => onAccess("register")}>Regístrate</button>
            </>
          )}
          <button
            className="cart-nav-link"
            onClick={() => abrirCarrito(true)}
            aria-label={`Abrir carrito con ${cantidadCarrito} productos`}
          >
            Carrito ({cantidadCarrito})
          </button>
        </nav>
      </header>
      <main className="store-main" id="tienda">
        <Catalog
          user={user}
          clients={[]}
          notify={setMessage}
          onOrders={() => setHistory(true)}
          onLoginRequired={() => onAccess("register")}
          cartOpen={carritoAbierto}
          onCloseCart={() => abrirCarrito(false)}
          onCartCount={actualizarCantidad}
        />
      </main>
      <section className="circular-story" id="programa-circular">
        <span className="eyebrow">UNA SEGUNDA VIDA</span>
        <h2>
          Las buenas historias
          <br />
          merecen otra vuelta.
        </h2>
        <div>
          <p>
            ¿Hay un carrito que ya no usas? Con nuestro plan canje podemos
            recibirlo, evaluar sus piezas y darles un nuevo destino.
          </p>
          <p>
            Los motores útiles vuelven a rodar. Los materiales reciclables se
            separan. Y cada equipo conserva su historia.
          </p>
          {!user && (
            <button className="text-link" onClick={() => onAccess("register")}>
              Únete a la próxima aventura ↗
            </button>
          )}
        </div>
      </section>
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
