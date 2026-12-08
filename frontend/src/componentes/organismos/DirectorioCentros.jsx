import Button from "../atomos/Boton";
import Field from "../moleculas/CampoFormulario";
import { api } from "../../servicios/api";
import { distanceLabel, mapDirections, mapSearch } from "./RutasCentros";

export default function NetworkDirectory({ nodes, edges, labels, editable, busy, perform }) {
  const addresses = new Map(nodes.map(node => [node.id, node.address]));
  function save(event, path, body, message) {
    event.preventDefault();
    perform(() => api(path, { method: "PATCH", body }), message);
  }

  return <>
    <section className="panel padded business-section">
      <h2>Directorio de centros</h2>
      <div className="table-scroll"><table>
        <thead><tr><th>Centro</th><th>Dirección</th><th>Equipos en centro</th><th>Capacidad</th></tr></thead>
        <tbody>{nodes.map(node => <tr key={node.id}>
          <td><strong>{node.name}</strong><br /><small>{labels[node.kind]}{node.active ? "" : " · Inactivo"}</small></td>
          <td>
            {node.address ? <a href={mapSearch(node.address)} target="_blank" rel="noreferrer">{node.address} ↗</a> : "Dirección pendiente"}
            {editable && <details className="network-row-edit">
              <summary>Editar dirección</summary>
              <form onSubmit={event => save(event, `/centers/${node.id}/address`, { address: new FormData(event.currentTarget).get("address") }, "Dirección guardada.")}>
                <Field label="Calle, número y ciudad" name="address" defaultValue={node.address} required minLength={5} maxLength={250} />
                <p className="section-hint">Si cambia la dirección, se limpian las distancias de sus tramos para volver a medirlas.</p>
                <Button disabled={busy}>Guardar dirección</Button>
              </form>
            </details>}
          </td>
          <td>{node.inventory}</td><td>{node.capacity}</td>
        </tr>)}</tbody>
      </table></div>
    </section>
    <section className="panel padded business-section">
      <h2>Conexiones de la red</h2>
      {edges.length ? <div className="table-scroll"><table>
        <thead><tr><th>Tramo dirigido</th><th>Distancia</th><th>Capacidad mensual</th><th>Mapa</th></tr></thead>
        <tbody>{edges.map(edge => {
          const map = mapDirections(addresses.get(edge.source_id), addresses.get(edge.target_id));
          return <tr key={edge.id}><td>{edge.source_name} → {edge.target_name}</td>
            <td>{distanceLabel(edge.distance_km)}
              {editable && <details className="network-row-edit">
                <summary>Editar distancia</summary>
                <form onSubmit={event => {
                  const value = new FormData(event.currentTarget).get("distance");
                  save(event, `/network/edges/${edge.id}/distance`, { distance_km: value === "" ? null : Number(value) }, "Distancia guardada.");
                }}>
                  <Field key={edge.distance_km ?? "pending"} label="Kilómetros por carretera" name="distance" type="number" min={0.01} max={100000} step={0.01} defaultValue={edge.distance_km ?? ""} />
                  <Button disabled={busy}>Guardar distancia</Button>
                </form>
              </details>}
            </td>
            <td>{edge.capacity} equipos</td><td>{map ? <a href={map} target="_blank" rel="noreferrer">Medir en Maps ↗</a> : "Falta una dirección"}</td>
          </tr>;
        })}</tbody>
      </table></div> : <p>Aún no hay conexiones registradas.</p>}
    </section>
  </>;
}
