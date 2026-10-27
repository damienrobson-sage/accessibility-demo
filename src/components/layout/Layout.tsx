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
        <main id="main-content" className={styles["content-area"]}>
          <Router />
        </main>
      </div>
    </div>
  );
}

export default Layout;
