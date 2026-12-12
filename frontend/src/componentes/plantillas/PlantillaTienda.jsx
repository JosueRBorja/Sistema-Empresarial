import { useCallback, useEffect, useState } from "react";
import { Recycle, LogOut, X, CheckCircle2, ArrowRight, ShoppingBag, Package, UserRound, Moon, Sun, House, LayoutGrid, ArrowLeftRight } from "lucide-react";
import MagnifyingDock from "../atomos/MagnifyingDock";
import RollingCounter from "../atomos/RollingCounter";
import { readPreference, writePreference } from "../../utilidades/preferenciasTienda";
import Catalog from "../../paginas/Tienda";
import Button from "../atomos/Boton";
import Modal from "../organismos/Modal";
import PurchaseHistory from "../organismos/HistorialCompras";
import Profile from "../organismos/Perfil";
import { ResourcePhoto } from "../moleculas/IlustracionProducto";
import Collections from "../organismos/Recolecciones";

// La tienda tiene su propia composición. El menú de departamentos queda para el personal.
export default function CustomerStorefront({ user, onAccess, onLogout, onUserUpdated, showTradeinGuide }) {
  const [profile, setProfile] = useState(false);
  const [collection, setCollection] = useState(false);
  const [history, setHistory] = useState(false);
  const [message, setMessage] = useState("");
  const [carritoAbierto, abrirCarrito] = useState(false);
  const [cantidadCarrito, actualizarCantidad] = useState(0);
  const [carritoFlotante, setCarritoFlotante] = useState(false);

  useEffect(() => {
    const update = () => setCarritoFlotante(window.scrollY > 180);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  const themeKey = user && `awstore:theme:${user.id}`;
  const [appearance, setAppearance] = useState(null);
  const theme = themeKey ? (appearance?.key === themeKey ? appearance.value : readPreference(themeKey, "light")) : "light";
  function navigateTo(id) {
    const section = document.getElementById(id);
    if (!section) return;
    if (window.location.hash !== "#" + id) window.history.pushState(null, "", "#" + id);
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: "start" });
  }

  const alignCircularSection = useCallback(() => {
    // El catálogo está antes del programa circular y cambia su posición al cargar.
    if (window.location.hash === "#programa-circular") {
      document.getElementById("programa-circular")?.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, []);

  function changeTheme(value) {
    setAppearance({ key: themeKey, value });
    writePreference(themeKey, value);
  }

  return (
    <div className="storefront storefront-renewed" data-store-theme={theme} data-floating-cart={carritoFlotante}>
      <a className="store-skip" href="#productos">Ir a los productos</a>
      <header className="store-header">
        <nav className="store-nav-left" aria-label="Información de tienda">
          <a href={user ? "#tienda" : "#inicio"}>{user ? "Tienda" : "Inicio"}</a>
          <a href="#programa-circular">Programa circular</a>
        </nav>
        <a className="store-brand" href={user ? "#tienda" : "#inicio"}>
          <span>
            <Recycle size={25} />
          </span>
          <strong>
            AW<span className="marca-color">Store</span>
            <small>Tecnología circular</small>
          </strong>
        </a>
        <nav className="store-nav-right" aria-label="Navegación de tienda">
          {user ? (
            <>
              <button className="store-header-desktop" onClick={() => setHistory(true)}>Mis compras</button>
              <button className="store-header-desktop" onClick={() => setCollection(true)}>Entregar equipo</button>
              <button className="profile-trigger" aria-label="Abrir mi perfil" onClick={() => setProfile(true)}><ResourcePhoto record={user} kind="users" className="avatar" /></button>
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
              <button className="store-header-desktop" onClick={() => onAccess("login")}>Iniciar sesión</button>
              <button onClick={() => onAccess("register")}>Regístrate</button>
            </>
          )}
          <button
            className="cart-nav-link"
            onClick={() => abrirCarrito(true)}
            aria-label={`Abrir carrito con ${cantidadCarrito} productos`}
          >
            <ShoppingBag size={17} aria-hidden="true" /> Carrito <span className="store-cart-count"><RollingCounter value={cantidadCarrito} /></span>
          </button>
        </nav>
      </header>
      <main className="store-main" id="tienda" tabIndex={-1}>
        {user && <nav className="customer-shortcuts" aria-label="Acciones de mi cuenta">
          <strong>Mi cuenta</strong>
          <Button type="button" variant="secondary" onClick={() => setHistory(true)}><Package size={17} aria-hidden="true" /> Mis compras</Button>
          <a className="button button--secondary" href="#programa-circular"><Recycle size={17} aria-hidden="true" /> Programa circular</a>
          <Button type="button" variant="ghost" onClick={() => setProfile(true)}><UserRound size={17} aria-hidden="true" /> Editar perfil</Button>
        </nav>}
        {showTradeinGuide && <section className="tradein-entry" id="plan-canje" tabIndex={-1} aria-labelledby="tradein-entry-title">
          <ArrowLeftRight size={26} aria-hidden="true" />
          <div>
            <h1 id="tradein-entry-title">Plan canje</h1>
            <p>Elige un producto y añádelo al carrito. Al continuar con tu compra, abre <strong>Plan canje de este pedido</strong> para registrar el equipo usado.</p>
            <a href="#productos" className="button button--primary">Elegir un producto <ArrowRight size={16} aria-hidden="true" /></a>
          </div>
        </section>}
        <Catalog
          onCatalogReady={alignCircularSection}
          hideHero={showTradeinGuide}
          key={user?.id ?? "visitor"}
          user={user}
          onRegister={() => onAccess("register")}
          clients={[]}
          notify={setMessage}
          onOrders={() => setHistory(true)}
          onLoginRequired={() => onAccess("register")}
          cartOpen={carritoAbierto}
          onCloseCart={() => abrirCarrito(false)}
          onCartCount={actualizarCantidad}
        />
      </main>
      <section className="circular-story" id="programa-circular" tabIndex={-1} aria-labelledby="circular-title">
        <div className="circular-intro">
          <span className="eyebrow">PROGRAMA CIRCULAR</span>
          <h2 id="circular-title">Dale una segunda vida a tu equipo</h2>
          <p>
            Entrega la tecnología que ya no usas. Evaluamos sus piezas para
            reutilizar las que aún sirven y separar los materiales reciclables.
          </p>
          <Button type="button" className="circular-action" onClick={() => user ? setCollection(true) : onAccess("register")}>
            {user ? "Solicitar entrega en tienda" : "Crear cuenta para participar"} <ArrowRight size={17} aria-hidden="true" />
          </Button>
        </div>
        <ol className="circular-steps" aria-label="Cómo funciona el programa">
          <li><span>01</span><div><strong>Solicita la entrega en tienda</strong><p>Indica qué equipo vas a llevar y espera la aprobación de Ventas.</p></div></li>
          <li><span>02</span><div><strong>Evaluamos el equipo</strong><p>Un técnico revisa y clasifica sus piezas.</p></div></li>
          <li><span>03</span><div><strong>Registramos su destino</strong><p>El historial muestra qué pasó con el equipo.</p></div></li>
        </ol>
      </section>
      <footer className="store-footer">
        <strong>AWStore</strong>
        <nav aria-label="Enlaces del pie de página">
          <a href="#productos">Explorar productos</a>
          <a href="#programa-circular">Reciclar un equipo</a>
        </nav>
      </footer>
      <MagnifyingDock items={[
        { id: "home", label: "Inicio", Icon: House, action: () => { if (user) navigateTo("tienda"); else window.location.hash = "inicio"; } },
        { id: "catalog", label: "Catálogo", Icon: LayoutGrid, action: () => navigateTo("productos") },
        { id: "circular", label: "Reciclar", Icon: Recycle, action: () => navigateTo("programa-circular") },
        { id: "cart", label: "Carrito", Icon: ShoppingBag, badge: cantidadCarrito, action: () => abrirCarrito(true) },
        { id: "account", label: user ? "Perfil" : "Acceder", Icon: UserRound, action: () => user ? setProfile(true) : onAccess("login") },
      ]} />
      {profile && user && <Modal title="Mi perfil" onClose={() => setProfile(false)}>
        <Profile user={user} onUpdated={onUserUpdated} />
        <fieldset className="store-appearance">
          <legend>Apariencia</legend>
          <Button type="button" variant="secondary" aria-pressed={theme === "light"} onClick={() => changeTheme("light")}><Sun size={17} aria-hidden="true" /> Claro</Button>
          <Button type="button" variant="secondary" aria-pressed={theme === "dark"} onClick={() => changeTheme("dark")}><Moon size={17} aria-hidden="true" /> Oscuro</Button>
          <small>Preferencia guardada para tu cuenta en este navegador.</small>
        </fieldset>
      </Modal>}
      {collection && user && <Modal title="Entrega de equipos en tienda" onClose={() => setCollection(false)}><Collections user={user} /></Modal>}
      {history && user && (
        <Modal title="Mis compras y cuotas" onClose={() => setHistory(false)}>
          <PurchaseHistory user={user} notify={setMessage} />
        </Modal>
      )}
      {carritoFlotante && (
        <button className="button button--primary floating-cart" type="button"
          aria-label={`Abrir carrito flotante con ${cantidadCarrito} productos`}
          onClick={() => abrirCarrito(true)}>
          <ShoppingBag size={19} aria-hidden="true" />
          Carrito <span className="floating-cart-count"><RollingCounter value={cantidadCarrito} /></span>
        </button>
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
