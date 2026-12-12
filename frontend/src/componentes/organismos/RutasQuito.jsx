import { useEffect, useState } from "react";
import { api } from "../../servicios/api";
import { mapsUrl } from "../../utilidades/mapas.mjs";
import RouteResult from "./ResultadoRuta";

export default function QuitoRoutes() {
  const [places, setPlaces] = useState(null);
  const [destination, setDestination] = useState("");
  const [viaWorkshop, setViaWorkshop] = useState(false);
  const [route, setRoute] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api("/network/quito-places").then(data => {
      if (active) {
        setPlaces(data);
        setDestination(data.destinations[0].id);
      }
    }).catch(err => {
      if (active) setError(err.status === 404 ? "El backend local no tiene habilitadas las rutas de Quito. Reinicia el backend y recarga esta página." : err.message);
    });
    return () => { active = false; };
  }, []);

  const target = places?.destinations.find(place => place.id === destination);
  const itinerary = target && mapsUrl("dir", {
    origin: places.base.location,
    destination: target.location,
    travelmode: "driving",
    ...(viaWorkshop && { waypoints: places.workshop.location }),
  });

  async function calculate(event) {
    event.preventDefault();
    setBusy(true);
    setRoute(null);
    setError("");
    try {
      const query = new URLSearchParams({ destination, via_workshop: viaWorkshop });
      setRoute(await api("/network/quito-route?" + query));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return <section className="routing-demo">
    <h3>Rutas con tráfico en Quito</h3>
    <p>Sal desde la UIDE, campus matriz Quito, hacia un punto municipal que recibe residuos electrónicos.</p>
    {places && <form onSubmit={calculate} onChange={() => { setError(""); setRoute(null); }}>
      <fieldset disabled={busy}>
        <legend>Itinerario desde la UIDE</legend>
        <label className="field">
          <span>Destino de reciclaje</span>
          <select value={destination} onChange={event => setDestination(event.target.value)}>
            {places.destinations.map(place => <option key={place.id} value={place.id}>{place.name}</option>)}
          </select>
        </label>
        <p>{target?.location}</p>
        <label>
          <input type="checkbox" checked={viaWorkshop} onChange={event => setViaWorkshop(event.target.checked)} />
          {" "}Pasar por el taller en Urb. Los Retoños, La Armenia
        </label>
        <p><button type="submit" className="button" disabled={!target}>
          {busy ? "Consultando Google Maps…" : "Consultar tiempo con tráfico"}
        </button></p>
      </fieldset>
      {itinerary && <a href={itinerary} target="_blank" rel="noreferrer">Abrir itinerario completo en Google Maps</a>}
    </form>}
    {error && <p className="error" role="alert">{error}</p>}
    {route && <><p>Estimación de Google Maps para salir ahora.</p><RouteResult route={route} /></>}
  </section>;
}
