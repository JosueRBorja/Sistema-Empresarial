import { useState } from "react";
import Button from "../atomos/Boton";
import Field from "../moleculas/CampoFormulario";
import { api } from "../../servicios/api";
import { mapsUrl } from "../../utilidades/mapas.mjs";
import RouteDemo from "./DemostracionRutas";
import QuitoRoutes from "./RutasQuito";
import RouteResult from "./ResultadoRuta";

export default function RoutePlanner({ nodes, edges, editable, onSaved }) {
  const [route, setRoute] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [centerId, setCenterId] = useState("");
  const [edgeId, setEdgeId] = useState("");

  const center = nodes.find(node => node.id === Number(centerId));
  const edge = edges.find(item => item.id === Number(edgeId));
  const nodeOptions = items => items.map(node => <option key={node.id} value={node.id}>{node.name}</option>);

  const submit = action => async event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    setMessage("");
    setRoute(null);
    try {
      await action(data);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  };

  async function save(path, body, success) {
    await api(path, { method: "PUT", body });
    onSaved();
    setMessage(success);
  }

  return <section className="panel padded business-section">
    <h2>Planificación de rutas</h2>
    <p>Calcula el camino de menor duración con los tiempos estimados de las conexiones dirigidas.</p>
    <div className="network-grid">
      <form className="network-card" onChange={() => setRoute(null)} onSubmit={submit(async data => {
        const query = new URLSearchParams({ source_id: data.get("source"), target_id: data.get("target") });
        setRoute(await api("/network/route?" + query));
      })}>
        <fieldset disabled={busy}>
          <legend>Buscar una ruta</legend>
          <Field label="Origen de la ruta" name="source" as="select" required>
            <option value="">Selecciona un centro</option>{nodeOptions(nodes.filter(node => node.active))}
          </Field>
          <Field label="Destino de la ruta" name="target" as="select" required>
            <option value="">Selecciona un centro</option>{nodeOptions(nodes.filter(node => node.active))}
          </Field>
          <Button>Calcular ruta</Button>
        </fieldset>
      </form>
      {editable && <form className="network-card" onSubmit={submit(data => save(
        "/network/locations/" + center.id, { location: data.get("location").trim() }, "Ubicación guardada."
      ))}>
        <fieldset disabled={busy}>
          <legend>Ubicación del centro</legend>
          <Field label="Centro" as="select" required value={centerId} onChange={event => setCenterId(event.target.value)}>
            <option value="">Selecciona un centro</option>{nodeOptions(nodes)}
          </Field>
          {center && <Field key={center.id + ":" + center.map_location} label="Dirección completa o latitud, longitud"
            name="location" required minLength={3} maxLength={150} defaultValue={center.map_location || ""} />}
          {center?.map_location && <p><a href={mapsUrl("search", { query: center.map_location })} target="_blank" rel="noreferrer">Ver ubicación en Google Maps</a></p>}
          <Button disabled={!center}>Guardar ubicación</Button>
        </fieldset>
      </form>}
      {editable && <form className="network-card" onSubmit={submit(data => save(
        "/network/weights/" + edge.id, { minutes: Number(data.get("minutes")) }, "Duración guardada."
      ))}>
        <fieldset disabled={busy}>
          <legend>Duración de la conexión</legend>
          <Field label="Conexión dirigida" as="select" required value={edgeId} onChange={event => setEdgeId(event.target.value)}>
            <option value="">Selecciona una conexión</option>
            {edges.map(item => <option key={item.id} value={item.id}>{item.source_name} → {item.target_name}</option>)}
          </Field>
          {edge && <Field key={edge.id + ":" + edge.minutes} label="Duración estimada (min)" name="minutes"
            type="number" min={1} max={10080} step={1} required defaultValue={edge.minutes ?? ""} />}
          <Button disabled={!edge}>Guardar duración</Button>
        </fieldset>
      </form>}
    </div>
    {message && <p role="status">{message}</p>}
    {error && <p className="error" role="alert">{error}</p>}
    {route && <RouteResult route={route} />}
    <QuitoRoutes />
    <RouteDemo />
  </section>;
}
