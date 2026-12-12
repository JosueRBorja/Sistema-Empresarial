export default function RollingCounter({ value }) {
  return <span className="rolling-counter" aria-label={String(value)}>
    <span key={value} aria-hidden="true">{value}</span>
  </span>;
}
