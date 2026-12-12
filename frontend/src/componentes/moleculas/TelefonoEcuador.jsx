import Field from "./CampoFormulario";

export function nationalPhone(value = "") {
  const compact = value.replace(/[^0-9+]/g, "");
  const national = compact.replace(/^\+593|^593(?=[0-9]{9}$)/, "").replace(/\+/g, "");
  return national.replace(/^0(?=[0-9]{9}$)/, "");
}

export default function EcuadorPhone({ label = "Teléfono", value, onChange, required }) {
  return <Field
    label={label}
    prefix="+593"
    type="tel"
    inputMode="numeric"
    autoComplete="tel-national"
    pattern="[0-9]{9}"
    title="Ingresa 9 dígitos después de +593"
    placeholder="991234567"
    showExceptionHint={false}
    required={required}
    value={value}
    onChange={event => onChange(nationalPhone(event.target.value))}
  />;
}
