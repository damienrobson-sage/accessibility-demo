import Box from "carbon-react/lib/components/box";
import Icon from "carbon-react/lib/components/icon";
import Image from "carbon-react/lib/components/image";
import { Menu, MenuItem } from "carbon-react/lib/components/menu";
import NavigationBar from "carbon-react/lib/components/navigation-bar";
import { BRAND_NAME } from "../../../constants";

function Navbar() {
  return (
    <NavigationBar navigationType="black" padding={"0.25rem"} position="sticky">
      <Box display="flex" justifyContent="space-between" width="100%">
        <Box display="flex" alignItems="center" gap={1} id="navbar-brand">
          <Image
            src="/synergise-logo.svg"
            height={40}
            // A11Y-FAIL (1.1.1 Non-text Content): alt text is a filename, not a meaningful description.
            alt="synergise-logo.svg"
            marginLeft={"32px"}
          />
          {BRAND_NAME}
        </Box>
        <Box display="flex" alignItems="center" gap={1} id="navbar-links">
          {/* A11Y-FAIL (4.1.2 Name, Role, Value / 2.4.4 Link Purpose): Help, profile and settings links are icon-only with no accessible name. */}
          <Menu menuType="black">
            <MenuItem href="#">
              <Icon type="help" />
            </MenuItem>
            <MenuItem href="#">
              <Icon type="person" />
            </MenuItem>
            <MenuItem href="/settings">
              <Icon type="settings" />
            </MenuItem>
          </Menu>
        </Box>
      </Box>
    </NavigationBar>
  );
}

export default Navbar;
