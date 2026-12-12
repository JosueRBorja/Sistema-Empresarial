import { useEffect, useState } from "react";
import { Laptop, Monitor, Headphones, Keyboard, Mouse, Cpu, Cable, Router, Tablet, UserRound } from "lucide-react";

const catalogPhotos = new Set([
  "AW-LAP-14", "AW-AUD-01", "AW-MON-27", "AW-KEY-01", "AW-RE-14", "AW-MOU-01", "AW-SSD-1T", "AW-HUB-07", "AW-ROU-06", "AW-TAB-10",
]);

export function ResourcePhoto({ record, kind = "products", className = "resource-photo" }) {
  const [failedSources, setFailedSources] = useState([]);
  const filename = record?.photo_filename;
  const reference = kind === "products" && catalogPhotos.has(record?.sku)
    ? import.meta.env.BASE_URL + "fotos-catalogo/" + record.sku + ".webp"
    : null;
  const uploaded = filename ? `/api/photos/${kind}/${record.id}?v=${encodeURIComponent(filename)}` : null;
  const source = [uploaded, reference].find(url => url && !failedSources.includes(url));
  const isReference = Boolean(source && source === reference);

  useEffect(() => setFailedSources([]), [uploaded, reference]);
  const category = `${record?.category || ""} ${record?.name || record?.model || ""}`.toLowerCase();
  const Icon = kind === "users" ? UserRound : /monitor/.test(category) ? Monitor : /audio|audífono/.test(category) ? Headphones : /teclado|keyboard/.test(category) ? Keyboard : /mouse/.test(category) ? Mouse : /redes|router/.test(category) ? Router : /tablet/.test(category) ? Tablet : /componente|ssd|batería/.test(category) ? Cpu : /accesorio|hub/.test(category) ? Cable : Laptop;
  return <div className={className}>
    {source ? <img src={source} alt={isReference ? `Foto de referencia para ${record.name}` : kind === "users" ? `Foto de ${record.name}` : record.name || record.model} loading="lazy" decoding="async" onError={() => setFailedSources(previous => [...previous, source])} /> : <div className="tech-placeholder" role="img" aria-label={kind === "users" ? "Avatar predeterminado" : `Ilustración de ${record?.category || "equipo tecnológico"}`}><Icon strokeWidth={1.2} /><span>{kind === "users" ? record?.name?.slice(0, 2).toUpperCase() : record?.category || "AWStore"}</span></div>}
  </div>;
}

export default function IlustracionProducto({ producto }) {
  return <ResourcePhoto record={producto} className="product-illustration" />;
}
