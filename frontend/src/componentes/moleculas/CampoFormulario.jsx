import { useId } from "react";

export default function Field({
  label,
  children,
  as: Control = "input",
  ...props
}) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {props.required && <span aria-hidden="true"> *</span>}
      </label>
      <Control id={id} {...props}>
        {children}
      </Control>
    </div>
  );
}
