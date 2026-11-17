import { useState } from "react";
import Button from "../atomos/Boton";
import Field from "../moleculas/CampoFormulario";
import { api } from "../../servicios/api";

function FormActions({ busy, onCancel }) {
  return (
    <div className="form-actions">
      <Button type="button" variant="secondary" onClick={onCancel}>
        Cancelar
      </Button>
      <Button disabled={busy}>
        {busy ? "Guardando…" : "Guardar registro"}
      </Button>
    </div>
  );
}

export function ClientForm({ initial, onSaved, onCancel }) {
  const [values, setValues] = useState(
    initial || { name: "", document: "", phone: "", address: "" },
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const change = (key) => (e) =>
    setValues({ ...values, [key]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { name, document, phone, address } = values;
      await api(`/clients${initial ? `/${initial.id}` : ""}`, {
        method: initial ? "PUT" : "POST",
        body: { name, document, phone, address },
      });
      onSaved("Contacto guardado correctamente.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit}>
      <p className="form-description">
        Utiliza información ficticia para explorar la demostración local.
      </p>
      <Field
        label="Nombre del cliente o remitente"
        required
        minLength={3}
        maxLength={100}
        value={values.name}
        onChange={change("name")}
      />
      <div className="form-grid">
        <Field
          label="Identificador de prueba"
          placeholder="DEMO-003"
          required
          minLength={3}
          maxLength={30}
          value={values.document}
          onChange={change("document")}
        />
        <Field
          label="Teléfono"
          maxLength={25}
          value={values.phone}
          onChange={change("phone")}
        />
      </div>
      <Field
        label="Dirección o sector"
        maxLength={200}
        value={values.address}
        onChange={change("address")}
      />
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <FormActions busy={busy} onCancel={onCancel} />
    </form>
  );
}

export function DeviceForm({ initial, clients, onSaved, onCancel }) {
  const [values, setValues] = useState(
    initial || {
      model: "",
      category: "Vehículo infantil",
      client_id: "",
      notes: "",
    },
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const change = (key) => (e) =>
    setValues({ ...values, [key]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { model, category, client_id, notes } = values;
      await api(`/devices${initial ? `/${initial.id}` : ""}`, {
        method: initial ? "PUT" : "POST",
        body: { model, category, client_id: Number(client_id), notes },
      });
      onSaved(
        initial
          ? "Recepción actualizada."
          : "Equipo recibido. Su código de trazabilidad se generó automáticamente.",
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit}>
      <p className="form-description">
        Cada equipo inicia un expediente con identificación única e historial de
        movimientos.
      </p>
      <Field
        label="Nombre o modelo del equipo"
        placeholder="Ej. Carrito eléctrico Adventure 12V"
        required
        minLength={3}
        maxLength={100}
        value={values.model}
        onChange={change("model")}
      />
      <div className="form-grid">
        <Field
          as="select"
          label="Categoría"
          value={values.category}
          onChange={change("category")}
        >
          <option>Vehículo infantil</option>
          <option>Artículo eléctrico infantil</option>
          <option>Batería</option>
          <option>Otro equipo eléctrico</option>
        </Field>
        <Field
          as="select"
          label="Cliente / remitente"
          required
          value={values.client_id}
          onChange={change("client_id")}
        >
          <option value="">Selecciona un contacto</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Field>
      </div>
      {!clients.length && (
        <p className="error">
          Primero registra una ficha en Clientes y remitentes.
        </p>
      )}
      <Field
        as="textarea"
        label="Observaciones de recepción"
        rows={3}
        maxLength={1000}
        placeholder="Condición visible, accesorios recibidos…"
        value={values.notes}
        onChange={change("notes")}
      />
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <FormActions busy={busy || !clients.length} onCancel={onCancel} />
    </form>
  );
}
