import { ArrowRight, MapPin } from "lucide-react";
import { mapsUrl } from "../../utilidades/mapas.mjs";

export default function RouteResult({ route }) {
  return <div className="routing-result" aria-live="polite">
    <h3>Duración estimada: {route.minutes} min</h3>
    <ol className="routing-stops">
      {route.stops.map((stop, index) => {
        const next = route.stops[index + 1];
        const minutes = route.legs[index]?.minutes;
        return <li key={stop.id}>
          <strong>{stop.name}</strong>
          {stop.location && <a href={mapsUrl("search", { query: stop.location })} target="_blank" rel="noreferrer">
            <MapPin size={15} aria-hidden="true" /> Ver ubicación
          </a>}
          {next && <p>
            <ArrowRight size={16} aria-hidden="true" /> {next.name} · {minutes} min
            {stop.location && next.location
              ? <> · <a href={mapsUrl("dir", { origin: stop.location, destination: next.location, travelmode: "driving" })}
                target="_blank" rel="noreferrer">Abrir tramo en Google Maps</a></>
              : <> · Falta una ubicación para abrir el mapa.</>}
          </p>}
        </li>;
      })}
    </ol>
  </div>;
}
