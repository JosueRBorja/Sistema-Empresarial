import { useState } from "react";
import { ArrowDown, ArrowLeftRight, ArrowUpRight, ClipboardCheck, Cpu, PackageCheck, Recycle, Search, ShoppingBag, ShoppingCart, Store, Wallet, Wrench } from "lucide-react";

const journeys = [
  {
    id: "compra", label: "Comprar tecnología", Icon: ShoppingBag,
    example: "Quiero comparar dos portátiles y elegir cómo recibir mi compra.",
    steps: [
      { Icon: Search, title: "Compara en el catálogo", text: "Explora sin cuenta. Usa las categorías y los filtros para comparar precios, condición y existencias." },
      { Icon: ShoppingCart, title: "Arma tu carrito", text: "Añade los productos, revisa el total e inicia sesión para continuar. Elige retiro en tienda o entrega a domicilio." },
      { Icon: ClipboardCheck, title: "Consulta el pedido", text: "Revisa el estado en Mis compras. Si pides crédito, allí podrás consultar la decisión y las cuotas." },
    ],
    href: "#productos", action: "Explorar el catálogo",
  },
  {
    id: "entrega", label: "Entregar un equipo", Icon: Recycle,
    example: "Tengo un monitor que ya no uso y quiero entregarlo al programa circular.",
    steps: [
      { Icon: Store, title: "Solicita la entrega", text: "Desde el Programa circular, entra con tu cuenta e indica qué equipo vas a llevar." },
      { Icon: PackageCheck, title: "Llévalo cuando esté aprobado", text: "Ventas revisa la solicitud. Cuando figure como aprobada, lleva el equipo a la tienda." },
      { Icon: Wrench, title: "Sigue el diagnóstico", text: "Consulta la recepción, el diagnóstico y el destino en Seguimiento de equipos." },
    ],
    href: "#programa-circular", action: "Ir al programa circular",
  },
  {
    id: "canje", label: "Hacer un canje", Icon: ArrowLeftRight,
    example: "Voy a comprar un equipo y quiero vincular mi portátil usado al pedido.",
    steps: [
      { Icon: ShoppingCart, title: "Incluye el equipo en el pedido", text: "Abre Plan canje en el carrito e indica la marca y el modelo del equipo usado." },
      { Icon: Wrench, title: "Espera el diagnóstico", text: "Una vez confirmado el pedido, Ventas registra la recepción del equipo y Taller evalúa si corresponde generar saldo." },
      { Icon: Wallet, title: "Consulta el saldo del canje", text: "Revisa el estado en Mis compras. Si se genera saldo, podrás aplicarlo a una próxima compra." },
    ],
    href: "#plan-canje", action: "Abrir el Plan canje",
  },
];

export default function Home({ onAccess }) {
  const [journey, setJourney] = useState(journeys[0]);
  return <div className="company-home" id="inicio">
    <a className="company-skip" href="#presentacion">Ir al contenido</a>
    <header className="company-header company-width">
      <a className="company-brand" href="#inicio" aria-label="AWStore, inicio">
        <span><Recycle size={23} aria-hidden="true" /></span> AWStore
      </a>
      <nav aria-label="Navegación principal">
        <a href="#nosotros">Acerca de nosotros</a>
        <a href="#como-funciona">Cómo funciona</a>
      </nav>
      <button className="company-login" type="button" onClick={() => onAccess("login")}>Iniciar sesión</button>
      <a href="#productos" className="company-cta company-cta--header">Ir a la tienda <ArrowUpRight size={17} aria-hidden="true" /></a>
    </header>

    <main id="presentacion">
      <div className="company-ambient" aria-hidden="true">
        <span className="company-orbit company-orbit--gold" />
        <span className="company-orbit company-orbit--wine" />
        <span className="company-orbit company-orbit--blue" />
      </div>
      <section className="company-hero company-width" aria-labelledby="company-title">
        <div className="company-intro company-scroll-story">
          <p className="company-tag"><Recycle size={16} aria-hidden="true" /> Tecnología circular</p>
          <h1 id="company-title">La tecnología merece <em>otra vida.</em></h1>
          <p>En AWStore encuentras equipos nuevos y reacondicionados. También puedes entregar los que ya no usas y seguir su recorrido.</p>
          <div className="company-actions">
            <a href="#productos" className="company-cta">Explorar la tienda <ArrowUpRight size={19} aria-hidden="true" /></a>
            <a href="#nosotros" className="company-quiet">Conoce AWStore <ArrowDown size={17} aria-hidden="true" /></a>
          </div>
          <small>Puedes explorar la tienda sin cuenta.</small>
        </div>
        <div className="company-visual company-scroll-story">
        <span className="company-chip company-chip--reuse" aria-hidden="true"><Recycle size={30} /></span>
        <span className="company-chip company-chip--circuit" aria-hidden="true"><Cpu size={24} /></span>
        <figure className="company-photo">
          <img src={import.meta.env.BASE_URL + "portada/taller-awstore.webp"} alt="Un técnico revisa los componentes de una computadora portátil en un taller" width="1122" height="1402" fetchPriority="high" />
          <figcaption>Ilustración del trabajo en taller</figcaption>
        </figure>
        </div>
      </section>

      <section className="company-about" id="nosotros" tabIndex={-1} aria-labelledby="company-about-title">
        <div className="company-width company-about-grid company-scroll-story">
          <h2 id="company-about-title">Acerca de nosotros</h2>
          <div>
            <p>AWStore es un proyecto académico de comercio y economía circular con base principal en la UIDE, campus matriz Quito. Reunimos en un solo lugar la compra de tecnología, la recepción de equipos en desuso y el seguimiento de sus componentes.</p>
            <p>Cuando recibimos un equipo, el taller lo evalúa para decidir qué puede reutilizarse o repararse y qué debe destinarse a reciclaje o disposición final.</p>
          </div>
        </div>
      </section>

      <section className="company-width company-process" id="como-funciona" tabIndex={-1} aria-labelledby="company-process-title">
        <h2 id="company-process-title">¿Qué quieres hacer?</h2>
        <div className="company-journey-options" role="group" aria-label="Elige un recorrido">
          {journeys.map(({ id, label, Icon }) => (
            <button key={id} type="button" aria-pressed={journey.id === id} aria-controls="company-journey"
              onClick={() => setJourney(journeys.find(item => item.id === id))}>
              <Icon size={20} aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
        <div id="company-journey" aria-label={journey.label}>
          <p className="company-journey-example" role="status">{journey.example}</p>
          <ol key={journey.id}>
            {journey.steps.map(({ Icon, title, text }) => <li className="company-scroll-story" key={title}>
              <span><Icon size={25} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>)}
          </ol>
          <a className="company-cta" href={journey.href}>{journey.action} <ArrowUpRight size={18} aria-hidden="true" /></a>
        </div>
      </section>

      <section className="company-width company-faq" aria-labelledby="company-faq-title">
        <h2 id="company-faq-title">Antes de empezar</h2>
        <details>
          <summary>¿Cuándo necesito una cuenta?</summary>
          <p>Puedes ver el catálogo, consultar las fichas y armar tu carrito como visitante. Inicia sesión para registrar un pedido, solicitar una entrega o consultar tu historial.</p>
        </details>
        <details>
          <summary>¿En qué se diferencian la entrega y el Plan canje?</summary>
          <p>La entrega en tienda es una solicitud independiente para el Programa circular. El Plan canje se registra dentro de una compra y puede generar saldo después del diagnóstico. Si ya registraste un equipo en uno de estos recorridos, consulta allí su estado.</p>
        </details>
        <details>
          <summary>¿Se realizan cobros reales?</summary>
          <p>AWStore es una demostración académica. Los pagos y el crédito se simulan, y el proceso de compra no solicita datos bancarios.</p>
        </details>
      </section>
    </main>

    <footer className="company-footer company-width">
      <strong>AWStore</strong>
      <a href="#nosotros">Acerca de nosotros</a>
      <a href="#productos">Tienda</a>
    </footer>
  </div>;
}
