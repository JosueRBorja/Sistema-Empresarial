// Adaptado de Magnifying Dock de Bencho (MIT, https://bencho.dev/licence).
import { useRef, useState } from "react";

export default function MagnifyingDock({ items }) {
  const bar = useRef(null);
  const touch = useRef(null);
  const [hover, setHover] = useState(null);

  // Una pulsación táctil queda capturada por la primera tecla. La barra lee
  // las coordenadas para seguir el dedo aunque cruce a otra opción.
  function nearest(event) {
    const bounds = bar.current.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) return null;
    let index = null;
    let distance = Infinity;
    bar.current.querySelectorAll(".gdock-item").forEach((item, i) => {
      const rect = item.getBoundingClientRect();
      const gap = Math.abs(event.clientX - rect.left - rect.width / 2);
      if (gap < distance) {
        distance = gap;
        index = i;
      }
    });
    return index;
  }

  return (
    <nav className="gdock" aria-label="Navegación rápida de tienda" ref={bar}
      onPointerDown={event => {
        touch.current = event.pointerType === "touch" ? event.pointerId : null;
        setHover(nearest(event));
      }}
      onPointerMove={event => {
        if (event.pointerType === "mouse" || touch.current === event.pointerId) {
          setHover(nearest(event));
        }
      }}
      onPointerUp={event => {
        if (touch.current !== event.pointerId) return;
        const index = nearest(event);
        // El navegador puede enviar un clic a la tecla inicial tras soltar.
        // Se ignora ese clic, pero los clics de teclado siguen funcionando.
        touch.current = "released";
        setHover(null);
        if (index !== null) items[index].action();
      }}
      onPointerCancel={() => { touch.current = null; setHover(null); }}
      onPointerLeave={() => setHover(null)}>
      {items.map(({ id, label, Icon, badge, action }, index) => {
        // El coseno reduce la ampliación con la distancia al dedo. Solo
        // escala el icono para que la zona táctil y el rótulo queden fijos.
        const distance = hover === null ? Infinity : Math.abs(index - hover);
        const factor = distance > 2 ? 0 : (1 + Math.cos(Math.PI * distance / 3)) / 2;
        return (
          <button className="gdock-item" type="button" key={id}
            aria-label={badge ? label + ", " + badge + " productos" : label}
            onFocus={event => { if (event.currentTarget.matches(":focus-visible")) setHover(index); }}
            onBlur={() => setHover(null)}
            onClick={event => { if (event.detail === 0 || touch.current !== "released") action(); }}>
            <span className="gdock-glyph" style={{ "--dock-scale": 1 + 0.28 * factor, "--dock-lift": -5 * factor + "px" }}>
              <Icon size={21} aria-hidden="true" />
              {badge > 0 && <span className="gdock-badge" aria-hidden="true">{badge > 99 ? "99+" : badge}</span>}
            </span>
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
