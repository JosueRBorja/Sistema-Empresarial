import { useId, useState } from "react";
import { ArrowRight, Check, CreditCard, Heart, Search, Undo2, X } from "lucide-react";

export function LabelInput({ value, onChange }) {
  const id = useId();
  return <div className="store-search">
    <Search size={19} aria-hidden="true" />
    <div>
      <label htmlFor={id}>Buscar productos</label>
      <input id={id} type="search" value={value} onChange={event => onChange(event.target.value)}
        placeholder="Ej. laptop, monitor o audio" />
    </div>
    {value && <button type="button" aria-label="Borrar búsqueda" onClick={() => onChange("")}><X size={17} /></button>}
  </div>;
}

export function Like({ active, name, onClick }) {
  return <button className="store-like" type="button" onClick={onClick} aria-pressed={active}
    aria-label={(active ? "Quitar de favoritos: " : "Guardar en favoritos: ") + name}>
    <Heart size={20} fill={active ? "currentColor" : "none"} aria-hidden="true" />
  </button>;
}

export function SlideToConfirm({ confirmed, onConfirm, disabled }) {
  const [position, setPosition] = useState(0);
  const id = useId();
  return <div className="slide-confirm" data-confirmed={confirmed}>
    <div className="slide-confirm-heading">
      <span className="slide-confirm-icon">{confirmed ? <Check size={19} aria-hidden="true" /> : <CreditCard size={19} aria-hidden="true" />}</span>
      <div>
        <strong>{confirmed ? "Todo listo para registrar el pedido" : "Confirma el pago de prueba"}</strong>
        <small id={id + "-hint"}>{confirmed ? "Usa el botón de compra para finalizar." : "Desliza el control hasta la marca."}</small>
      </div>
    </div>
    <label className="sr-only" htmlFor={id}>Desliza hasta el final para confirmar el pago de prueba</label>
    <div className="slide-confirm-track">
      <input id={id} type="range" min="0" max="100" value={confirmed ? 100 : position}
        aria-describedby={id + "-hint"} disabled={disabled || confirmed}
        style={{ "--confirm-progress": (confirmed ? 100 : position) + "%" }}
        onChange={event => {
          const next = Number(event.target.value);
          setPosition(next === 100 ? 0 : next);
          if (next === 100) onConfirm(true);
        }}
        onPointerUp={() => setPosition(0)} onPointerCancel={() => setPosition(0)} />
      <span className="slide-confirm-target" aria-hidden="true">{confirmed ? <Check size={16} /> : <ArrowRight size={16} />}</span>
    </div>
    <div className="slide-confirm-footer">
      <small>Sin cobros reales</small>
      <button type="button" disabled={disabled} onClick={() => { setPosition(0); onConfirm(!confirmed); }}>
        {confirmed ? <><Undo2 size={15} aria-hidden="true" /> Deshacer</> : "Confirmar sin deslizar"}
      </button>
    </div>
  </div>;
}
