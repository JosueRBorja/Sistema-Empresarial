import { useState } from "react";
import {
  Recycle,
  ArrowRight,
  ArrowLeft,
  Leaf,
  LockKeyhole,
} from "lucide-react";
import Field from "../componentes/moleculas/CampoFormulario";
import Button from "../componentes/atomos/Boton";
import { api } from "../servicios/api";

export default function Access({ initialMode = "register", onLogin, onBack }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const staff = mode === "staff";
  function changeMode(value) {
    setMode(value);
    setError("");
    setPassword("");
  }
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body =
        mode === "register"
          ? { name, email, password }
          : { email, password, portal: staff ? "staff" : "client" };
      onLogin(
        await api(`/auth/${mode === "register" ? "register" : "login"}`, {
          method: "POST",
          body,
        }),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login-layout">
      <section className="login-story">
        <div className="login-brand">
          <Recycle size={32} /> EcoRAEE <span>× BabyTech</span>
        </div>
        <div>
          <span className="eyebrow">
            MOVILIDAD INFANTIL · ECONOMÍA CIRCULAR
          </span>
          <h1>
            {staff ? (
              <>
                Un equipo conectado.
                <br />
                Un mejor servicio.
              </>
            ) : (
              <>
                Regístrate.
                <br />
                Tu aventura empieza aquí.
              </>
            )}
          </h1>
          <p>
            {staff
              ? "Cada área tiene su espacio: ventas, taller, inventario, finanzas y administración."
              : "Descubre productos para los más pequeños y dale una segunda vida a los equipos que ya no usas."}
          </p>
          <div className="login-values">
            <span>
              <Leaf size={19} /> Productos nuevos y reacondicionados
            </span>
            <span>
              <LockKeyhole size={19} /> Una cuenta propia para tus compras
            </span>
          </div>
        </div>
        <small>BabyTech & Mobility · Quito</small>
        <div className="login-circle" />
      </section>
      <section className="login-content">
        <div className="login-card">
          <Button variant="ghost" onClick={onBack}>
            <ArrowLeft size={16} /> Volver a la tienda
          </Button>
          <span className="eyebrow access-eyebrow">
            {staff ? "ACCESO AVANZADO · PERSONAL" : "BIENVENIDO A BABYTECH"}
          </span>
          <h2>
            {staff
              ? "Acceso del personal"
              : mode === "register"
                ? "Crea tu cuenta"
                : "Hola de nuevo"}
            <span>.</span>
          </h2>
          <p>
            {staff
              ? "Ingresa el correo y la contraseña asignados por administración."
              : mode === "register"
                ? "Tu nombre, correo y una contraseña. Así de sencillo."
                : "Entra para finalizar tu compra o consultar tus cuotas."}
          </p>
          {!staff && (
            <div className="access-tabs">
              <button
                className={mode === "register" ? "selected" : ""}
                onClick={() => changeMode("register")}
              >
                Registrarme
              </button>
              <button
                className={mode === "login" ? "selected" : ""}
                onClick={() => changeMode("login")}
              >
                Ya tengo cuenta
              </button>
            </div>
          )}
          <form onSubmit={submit}>
            {mode === "register" && (
              <Field
                label="Tu nombre"
                autoComplete="name"
                required
                minLength={3}
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            )}
            <Field
              label="Correo electrónico"
              type="email"
              autoComplete="username"
              required
              maxLength={120}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Field
              label="Contraseña"
              type="password"
              autoComplete={
                mode === "register" ? "new-password" : "current-password"
              }
              required
              minLength={mode === "register" ? 8 : 1}
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {mode === "register" && (
              <p className="section-hint">
                Usa al menos 8 caracteres. No necesitas una cuenta creada por
                administración.
              </p>
            )}
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <Button disabled={busy}>
              {busy
                ? "Un momento…"
                : mode === "register"
                  ? "Registrarme y continuar"
                  : "Entrar"}
              <ArrowRight size={17} />
            </Button>
          </form>
          <div className="access-footer">
            {staff ? (
              <button onClick={() => changeMode("login")}>
                Soy cliente · entrar a la tienda
              </button>
            ) : (
              <>
                <Button variant="secondary" onClick={onBack}>
                  Visítanos · ver productos sin cuenta
                </Button>
                <button onClick={() => changeMode("staff")}>
                  Acceso avanzado para empleados
                </button>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
