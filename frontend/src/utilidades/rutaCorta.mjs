export function shortestRoute(nodes, edges, source, destination) {
  const active = new Set(nodes.filter(node => node.active).map(node => node.id));
  if (!active.has(source) || !active.has(destination) || source === destination) return null;

  const outgoing = new Map([...active].map(id => [id, []]));
  for (const edge of edges) {
    if (active.has(edge.source_id) && active.has(edge.target_id) && Number.isFinite(edge.distance_km) && edge.distance_km > 0) {
      outgoing.get(edge.source_id).push(edge);
    }
  }
  const distances = new Map([[source, 0]]);
  const previous = new Map();
  const pending = new Set(active);
  while (pending.size) {
    let nearest;
    for (const id of pending) {
      if (distances.has(id) && (nearest === undefined || distances.get(id) < distances.get(nearest))) nearest = id;
    }
    if (nearest === undefined) return null;
    if (nearest === destination) break;
    pending.delete(nearest);
    for (const edge of outgoing.get(nearest)) {
      const candidate = distances.get(nearest) + edge.distance_km;
      if (candidate < (distances.get(edge.target_id) ?? Infinity)) {
        distances.set(edge.target_id, candidate);
        previous.set(edge.target_id, edge);
      }
    }
  }

  const legs = [];
  for (let id = destination; id !== source;) {
    const edge = previous.get(id);
    legs.unshift(edge);
    id = edge.source_id;
  }
  return { legs, distance: distances.get(destination) };
}
