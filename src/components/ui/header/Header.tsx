import { useEffect, useRef } from "react";
import styles from "./Header.module.css";

const Header = ({
  title = "Dashboard",
  subtitle,
  onTitleChange,
  height = "270px",
  className = "",
}: {
  title?: string;
  subtitle?: string;
  onTitleChange?: (title: string) => void;
  height?: string;
  className?: string;
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!context) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let canvasHeight = 0;
    let frame = 0;
    let time = 0;
    let lastTimestamp: number | null = null;
    let inView = true;

    function draw() {
      context?.clearRect(0, 0, width, canvasHeight);

      const amplitude = Math.min(canvasHeight * 0.2, 55);
      const segments = Math.max(100, Math.min(240, Math.ceil(width / 5)));
      context!.lineWidth = 0.75;

      for (let strand = 0; strand < 30; strand += 1) {
        const spread = strand / 29;
        context?.beginPath();
        for (let point = 0; point <= segments; point += 1) {
          const x = (point / segments) * width;
          const u = point / segments;
          const envelope = 0.35 + 0.65 * Math.sin(Math.PI * u) ** 2;
          const wave =
            Math.sin(u * 18 - time * 0.65 + spread * 1.9) * 0.48 +
            Math.sin(u * 33 + time * 0.4 + spread * 2.6) * 0.3 +
            Math.cos(u * 51 - time * 0.28 + spread * 1.3) * 0.16;
          const y =
            canvasHeight * 0.55 +
            wave * amplitude * envelope +
            Math.sin(u * 12 + time * 0.3 + spread * 4) * amplitude * 0.3 +
            (spread - 0.5) * amplitude * 0.5;
          if (point === 0) context?.moveTo(x, y);
          else context?.lineTo(x, y);
        }
        context!.strokeStyle = `rgba(153, 255, 234, ${0.08 + Math.sin(spread * Math.PI) * 0.17})`;
        context?.stroke();
      }
    }

    function animate(timestamp: number) {
      if (lastTimestamp !== null) {
        time += Math.min((timestamp - lastTimestamp) / 1000, 0.05);
      }
      lastTimestamp = timestamp;
      draw();
      frame = window.requestAnimationFrame(animate);
    }

    function syncAnimation() {
      window.cancelAnimationFrame(frame);
      lastTimestamp = null;
      draw();
      if (!document.hidden && inView) {
        // if (!motion.matches && !document.hidden && inView) {
        frame = window.requestAnimationFrame(animate);
      }
    }

    const resizeObserver = new ResizeObserver(() => {
      const bounds = canvas?.getBoundingClientRect();
      width = bounds?.width ?? 0;
      canvasHeight = bounds?.height ?? 0;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(width * ratio);
      canvas!.height = Math.round(canvasHeight * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    });
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncAnimation();
    });
    resizeObserver.observe(canvas!);
    intersectionObserver.observe(canvas!);
    motion.addEventListener("change", syncAnimation);
    document.addEventListener("visibilitychange", syncAnimation);
    syncAnimation();

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      motion.removeEventListener("change", syncAnimation);
      document.removeEventListener("visibilitychange", syncAnimation);
    };
  }, []);

  return (
    <header
      className={`${styles.header} ${className}`}
      style={{ minHeight: height }}
    >
      <div className={styles.glow} aria-hidden="true" />
      <canvas ref={canvasRef} className={styles.waves} aria-hidden="true" />
      <div className={styles.content}>
        {onTitleChange ? (
          <h1 className={styles.title}>
            <input
              className={styles.titleInput}
              aria-label={title}
              value={title}
              onChange={(event) => onTitleChange(event.target.value)}
              spellCheck={false}
            />
          </h1>
        ) : (
          <h1 className={styles.title}>{title}</h1>
        )}
        {subtitle && (
          <>
            <hr />
            <p className={styles.subtitle}>{subtitle}</p>
          </>
        )}
      </div>
    </header>
  );
};
export default Header;
