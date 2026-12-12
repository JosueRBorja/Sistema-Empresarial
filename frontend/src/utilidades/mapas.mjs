export function mapsUrl(action, params) {
  return "https://www.google.com/maps/" + action + "/?" + new URLSearchParams({ api: "1", ...params });
}
