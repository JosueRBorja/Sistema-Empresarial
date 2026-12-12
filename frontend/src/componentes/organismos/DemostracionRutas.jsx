import { useState } from "react";
import { ArrowRight, Play } from "lucide-react";
import { api } from "../../servicios/api";
import Button from "../atomos/Boton";
import Field from "../moleculas/CampoFormulario";
import RouteResult from "./ResultadoRuta";

const examples = [
  ["via-taller", "A → C con escala en el taller"],
  ["sin-regreso", "C → A sin conexión de regreso"],
  ["con-regreso", "C → A con conexión de regreso"],
  ["via-directa", "A → C con un trayecto directo más rápido"],
];

export default function RouteDemo() {
  const [scenario, setScenario] = useState(examples[0][0]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function run(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      setResult(await api("/network/route-demo?" + new URLSearchParams({ scenario })));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setLoading(false);
    }
  }

  const stopsById = new Map(result?.centers.map(center => [center.id, center.name]));
  const selectedLegs = new Set(result?.route?.legs.map(leg => leg.source_id + ":" + leg.target_id));

  return <section className="routing-demo" aria-labelledby="routing-demo-title">
    <h3 id="routing-demo-title">Demostración con ubicaciones de Quito</h3>
    <p>Los centros son vértices. Cada flecha conecta dos centros en un solo sentido y su peso son los minutos estimados. Dijkstra compara la suma de minutos. Los tiempos del ejemplo son sintéticos y la simulación no modifica la red.</p>
    <form className="routing-demo-form" onSubmit={run}>
      <Field label="Escenario de demostración" as="select" value={scenario} disabled={loading}
        onChange={event => { setScenario(event.target.value); setResult(null); setError(""); }}>
        {examples.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </Field>
      <Button disabled={loading}><Play size={17} aria-hidden="true" /> {loading ? "Calculando…" : "Ejecutar escenario"}</Button>
    </form>
    {error && <p className="error" role="alert">{error}</p>}
    {result && <div aria-live="polite">
      <h4>{result.source.name} → {result.target.name}</h4>
      <ul className="routing-arcs" aria-label="Conexiones dirigidas del escenario">
        {result.edges.map(({ source_id, target_id, minutes }) => {
          const leg = source_id + ":" + target_id;
          return <li key={leg} data-selected={selectedLegs.has(leg)}>
            <span>{stopsById.get(source_id)} <ArrowRight size={15} aria-label="hacia" /> {stopsById.get(target_id)}</span>
            <strong>{minutes} min</strong>
            {selectedLegs.has(leg) && <small>Tramo elegido</small>}
          </li>;
        })}
      </ul>
      {result.route ? <RouteResult route={result.route} /> : <p><strong>No hay camino dirigido.</strong> Desde el origen no existe una secuencia de flechas que llegue al destino.</p>}
    </div>}
  </section>;
}
