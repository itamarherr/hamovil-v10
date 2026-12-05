import { NavLink } from "react-router-dom";
import {
  House,
  ListChecks,
  ShoppingCart,
  Wallet,
  Lightbulb,
} from "lucide-react";

const links = [
  { path: "/", label: "בית", Icon: House },
  { path: "/tasks", label: "משימות", Icon: ListChecks },
  { path: "/shopping", label: "קניות", Icon: ShoppingCart },
  { path: "/budget", label: "תקציב", Icon: Wallet },
  { path: "/ideas", label: "רעיונות", Icon: Lightbulb },
];

export default function BottomNav() {
  return (
    <nav className="bottom-nav">
      {links.map(({ path, label, Icon }) => (
        <NavLink key={path} to={path} end>
          <Icon size={23} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
