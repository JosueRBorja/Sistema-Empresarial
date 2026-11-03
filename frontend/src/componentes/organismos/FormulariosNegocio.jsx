import { useState } from "react";
import Field from "../moleculas/CampoFormulario";
import Button from "../atomos/Boton";
import { api } from "../../servicios/api";

export function ProductForm({ initial, onSaved, onCancel }) {
  const [values, setValues] = useState(
    initial
      ? { ...initial, price: (initial.price_cents / 100).toFixed(2) }
      : {
          sku: "",
          name: "",
          description: "",
          category: "Carritos",
          condition: "NUEVO",
          price: "",
        },
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const field = (key) => ({
    value: values[key],
    onChange: (e) => setValues({ ...values, [key]: e.target.value }),
  });
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { sku, name, description, category, condition } = values;
      await api(`/products${initial ? `/${initial.id}` : ""}`, {
        method: initial ? "PUT" : "POST",
        body: {
          sku,
          name,
          description,
          category,
          condition,
          price_cents: Math.round(Number(values.price) * 100),
        },
      });
      onSaved(
        "Producto guardado. Las existencias se registran mediante movimientos.",
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit}>
      <div className="form-grid">
        <Field
          label="SKU"
          required
          minLength={3}
          maxLength={40}
          {...field("sku")}
        />
        <Field
          label="Nombre"
          required
          minLength={3}
          maxLength={100}
          {...field("name")}
        />
      </div>
      <Field
        label="Descripción"
        as="textarea"
        maxLength={600}
        {...field("description")}
      />
      <div className="form-grid">
        <Field
          label="Categoría"
          required
          minLength={3}
          maxLength={60}
          {...field("category")}
        />
        <Field label="Condición" as="select" {...field("condition")}>
          <option value="NUEVO">Nuevo</option>
          <option value="REACONDICIONADO">Reacondicionado</option>
        </Field>
      </div>
      <Field
        label="Precio final (USD)"
        type="number"
        required
        min="0.01"
        max="1000000"
        step="0.01"
        {...field("price")}
      />
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button disabled={busy}>
          {busy ? "Guardando…" : "Guardar producto"}
        </Button>
      </div>
    </form>
  );
}

export function StockForm({ product, onSaved, onCancel }) {
  const [quantity, setQuantity] = useState("1");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api(`/products/${product.id}/stock`, {
        method: "POST",
        body: { quantity: Number(quantity), reason },
      });
      onSaved("Existencias actualizadas.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit}>
      <p className="form-description">
        {product.name} · Existencias actuales: {product.stock}. Usa una cantidad
        positiva para una entrada o negativa para una salida.
      </p>
      <Field
        label="Cantidad del movimiento"
        type="number"
        required
        min="-10000"
        max="10000"
        step="1"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
      />
      <Field
        label="Motivo"
        required
        minLength={5}
        maxLength={250}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button disabled={busy}>
          {busy ? "Guardando…" : "Guardar movimiento"}
        </Button>
      </div>
    </form>
  );
}
