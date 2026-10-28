import {
  VerticalMenu,
  VerticalMenuItem,
} from "carbon-react/lib/components/vertical-menu";
import { useMediaQuery } from "../../../hooks/useMediaQuery";

import styles from "./LeftNav.module.css";

const items = [
  { iconType: "home", href: "/", title: "Dashboard" },
  { iconType: "contacts", href: "/contacts", title: "Contacts" },
  { iconType: "business", href: "/companies", title: "Companies" },
  { iconType: "chart_bar", href: "/pipeline", title: "Sales pipeline" },
  { iconType: "bullet_list", href: "/projects", title: "Projects" },
  { iconType: "people", href: "/settings", title: "Team settings" },
] as const;

function LeftNav() {
  const isExpanded = useMediaQuery("(min-width: 768px)");

  return (
    <div
      className={`${styles.container}${isExpanded ? "" : ` ${styles.collapsed}`}`}
    >
      <VerticalMenu
        aria-label="Default vertical menu"
        width={isExpanded ? "320px" : "64px"}
      >
        {items.map(({ iconType, href, title }) => (
          <VerticalMenuItem
            key={href}
            component="a"
            iconType={iconType}
            href={href}
            title={isExpanded ? title : ""}
            // A11Y-FAIL (4.1.2 Name, Role, Value): menu item has no accessible name.
            aria-label={undefined}
            px={isExpanded ? 5 : 3}
          />
        ))}
      </VerticalMenu>
    </div>
  );
}

export default LeftNav;
