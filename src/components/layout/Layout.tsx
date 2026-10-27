import LeftNav from "./left-nav/LeftNav";
import Navbar from "./navbar/Navbar";
import Router from "./router/Router";

import styles from "./Layout.module.css";

function Layout() {
  return (
    <div className={styles["app-container"]}>
      <header className={styles["top-nav"]}>
        <Navbar />
      </header>
      <div className={styles["main-body"]}>
        <aside id="left-nav" className={styles["sidebar"]}>
          <LeftNav />
        </aside>
        {/* A11Y-FAIL (WCAG 1.3.1 Info and Relationships / 2.4.1 Bypass Blocks): <main> landmark replaced with a plain div. */}
        <div id="main-content" className={styles["content-area"]}>
          <Router />
        </div>
      </div>
    </div>
  );
}

export default Layout;
