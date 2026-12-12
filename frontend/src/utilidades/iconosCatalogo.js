import { Box, Cable, Cpu, Headphones, Keyboard, Laptop, Monitor, Router, Tablet } from "lucide-react";

const icons = {
  Computadoras: Laptop,
  Audio: Headphones,
  Monitores: Monitor,
  Periféricos: Keyboard,
  Componentes: Cpu,
  Accesorios: Cable,
  Redes: Router,
  Tablets: Tablet,
};

export function categoryIcon(category) {
  return icons[category] || Box;
}
