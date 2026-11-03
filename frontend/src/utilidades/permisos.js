export const roleLabels = {
  admin: "Administrador",
  client: "Cliente",
  sales: "Ventas",
  technician: "Técnico",
  inventory: "Inventario y fabricación",
  finance: "Finanzas",
};
export const pagesByRole = {
  admin: [
    "dashboard",
    "catalog",
    "orders",
    "products",
    "devices",
    "workshop",
    "inventory",
    "trace",
    "clients",
    "users",
  ],
  client: ["catalog"],
  sales: ["orders", "catalog", "devices", "trace", "clients"],
  technician: ["workshop", "trace", "inventory"],
  inventory: ["products", "inventory", "trace"],
  finance: ["orders"],
};
export const can = (user, ...roles) =>
  user.role === "admin" || roles.includes(user.role);
