import {
  VerticalMenu,
  VerticalMenuItem,
} from "carbon-react/lib/components/vertical-menu";

function LeftNav() {
  return (
    <VerticalMenu aria-label="Default vertical menu">
      <VerticalMenuItem iconType="home" href="/" title="Dashboard" />
      <VerticalMenuItem iconType="contacts" href="/contacts" title="Contacts" />
      <VerticalMenuItem
        iconType="business"
        href="/companies"
        title="Companies"
      />
      <VerticalMenuItem
        iconType="chart_bar"
        href="/pipeline"
        title="Sales pipeline"
      />
      <VerticalMenuItem
        iconType="bullet_list"
        href="/projects"
        title="Projects"
      />
      <VerticalMenuItem
        iconType="people"
        href="/settings"
        title="Team settings"
      />
    </VerticalMenu>
  );
}

export default LeftNav;
