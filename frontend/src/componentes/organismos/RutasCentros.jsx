import { useState } from "react";
import Field from "../moleculas/CampoFormulario";
import { shortestRoute } from "../../utilidades/rutaCorta.mjs";

const km = new Intl.NumberFormat("es-EC", { maximumFractionDigits: 2 });

export function mapSearch(address) {
  return `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: address })}`;
}

export function mapDirections(origin, destination, stops = []) {
  if (!origin || !destination || stops.some(stop => !stop)) return null;
  const query = new URLSearchParams({ api: "1", origin, destination, travelmode: "driving" });
  if (stops.length) query.set("waypoints", stops.join("|"));
  const url = `https://www.google.com/maps/dir/?${query}`;
  return url.length <= 2048 ? url : null;
}

export function distanceLabel(distance) {
  return distance == null ? "Por registrar" : `${km.format(distance)} km`;
}

export default function CenterRoutes({ nodes, edges }) {
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const active = nodes.filter(node => node.active);
  const activeIds = new Set(active.map(node => node.id));
  const activeEdges = edges.filter(edge => activeIds.has(edge.source_id) && activeIds.has(edge.target_id));
  const missing = activeEdges.filter(edge => edge.distance_km == null).length;
  const byId = new Map(active.map(node => [node.id, node]));
  const route = shortestRoute(active, activeEdges, Number(source), Number(destination));
  const path = route ? [byId.get(Number(source)), ...route.legs.map(edge => byId.get(edge.target_id))] : [];
  const origin = byId.get(Number(source));
  const target = byId.get(Number(destination));
  const directMap = origin?.id !== target?.id ? mapDirections(origin?.address, target?.address) : null;
  const routeMap = path.length >= 3 && path.length <= 5
    ? mapDirections(path[0].address, path.at(-1).address, path.slice(1, -1).map(node => node.address))
    : null;
  return <section className="panel padded business-section">
    <h2>Ruta más corta entre centros</h2>
    <p className="section-hint">{active.length} vértices (centros activos) · {activeEdges.length} aristas (conexiones dirigidas). La ruta se calcula por kilómetros registrados.</p>
    <div className="network-grid">
      <Field label="Origen de la ruta" as="select" value={source} onChange={event => setSource(event.target.value)}>
        <option value="">Selecciona un centro</option>
        {active.map(node => <option key={node.id} value={node.id}>{node.name}</option>)}
      </Field>
      <Field label="Destino de la ruta" as="select" value={destination} onChange={event => setDestination(event.target.value)}>
        <option value="">Selecciona un centro</option>
        {active.map(node => <option key={node.id} value={node.id} disabled={node.id === Number(source)}>{node.name}</option>)}
      </Field>
    </div>
    <div aria-live="polite">
      {missing > 0 && <p className="section-hint">{missing} conexiones sin distancia quedan fuera del cálculo. Completa sus kilómetros para comparar toda la red.</p>}
      {origin && target && origin.id === target.id && <p>Selecciona un destino distinto del origen.</p>}
      {origin && target && origin.id !== target.id && !route && <p>Los tramos con distancia registrada todavía no conectan este origen y destino.</p>}
      {route && <>
        <h3>{distanceLabel(route.distance)} · {path.length} vértices · {route.legs.length} tramos</h3>
        <ol className="network-route-stops">
          {path.map((node, index) => <li key={node.id}><strong>{node.name}</strong>{index > 0 && <span>{distanceLabel(route.legs[index - 1].distance_km)} desde el centro anterior</span>}</li>)}
        </ol>
      </>}
    </div>
    <div className="row-actions">
      {directMap && <a className="button button--secondary" href={directMap} target="_blank" rel="noreferrer">Consultar trayecto entre origen y destino en Google Maps</a>}
      {routeMap && <a className="button button--secondary" href={routeMap} target="_blank" rel="noreferrer">Ver ruta con paradas en Google Maps</a>}
    </div>
  </section>;
}
