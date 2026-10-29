import React, { useState } from "react";
import styles from "./Tooltip.module.css";

export default function Tooltip({
  text,
  tooltipContent,
}: {
  text: string | React.ReactNode;
  tooltipContent: React.ReactNode;
}) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div
      className={styles.container}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      <div className={styles.trigger}>{text}</div>

      {isVisible && <div className={styles.tooltip}>{tooltipContent}</div>}
    </div>
  );
}
