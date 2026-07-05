import { Menu } from "@/types/menu";

const menuData: Menu[] = [
  {
    id: 1,
    title: "Dashboard",
    path: "/dashboard",
    newTab: false,
    requiresAuth: true, // New property to indicate this menu item requires authentication
  },
  {
    id: 2,
    title: "Gerenciar Usuários",
    path: "/dashboard/usuarios",
    newTab: false,
    requiresAuth: true,
    clienteOnly: true, // Only for CLIENTE role
  },
  {
    id: 3,
    title: "Backoffice",
    path: "/backoffice",
    newTab: false,
    requiresAuth: true,
  },
];

export default menuData;
