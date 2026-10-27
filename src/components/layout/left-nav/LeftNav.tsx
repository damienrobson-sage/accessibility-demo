import {
  VerticalMenu,
  VerticalMenuItem,
} from "carbon-react/lib/components/vertical-menu";

function LeftNav() {
  return (
    <VerticalMenu aria-label="Default vertical menu">
      <VerticalMenuItem iconType="home" href="/" title="Dashboard" />
      <VerticalMenuItem iconType="contacts" href="/contacts" title="Contacts" />
    </VerticalMenu>
  );
}

export default LeftNav;
