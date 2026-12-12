import { CheckCircle2, Clock3, PackageCheck, Recycle, Truck, Wrench, XCircle } from "lucide-react";
import { statusLabels } from "../../utilidades/formato";

const statusIcons = {
  PENDIENTE: Clock3, SOLICITADA: Clock3, RECEPCIONADO: PackageCheck,
  EN_EVALUACION: Wrench, EN_TRANSITO: Truck, EN_TRASLADO: Truck, EN_TRATAMIENTO: Wrench, ENTREGADO: Truck, REUTILIZABLE: Recycle,
  REPARABLE: Wrench, RECICLABLE: Recycle, CONFIRMADO: CheckCircle2,
  APROBADO: CheckCircle2, PAGADO: CheckCircle2, CERRADO: CheckCircle2,
  RECHAZADO: XCircle, CANCELADO: XCircle,
};

export default function Badge({ value }) {
  const Icon = statusIcons[value];
  return (
    <span className={`badge badge--${value?.toLowerCase()}`}>
      {Icon && <Icon size={14} aria-hidden="true" />}
      {statusLabels[value] || value}
    </span>
  );
}
