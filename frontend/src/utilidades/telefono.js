export function normalizePhone(value, prefix = "") {
  const entered = value.trim();
  if (!entered) return "";
  let compact = entered.replace(/[ ().-]/g, "");
  if (prefix && !/^[0-9]+$/.test(compact)) return null;
  if (prefix === "+593") compact = compact.replace(/^0(?=[0-9]{8,9}$)/, "");
  const full = prefix + compact;
  return /^(?:\+[1-9][0-9]{6,14}|[0-9]{7,15})$/.test(full) ? full : null;
}
