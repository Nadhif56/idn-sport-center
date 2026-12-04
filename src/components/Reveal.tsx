"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  animation?: string;
  delayMs?: number;
  className?: string;
  style?: CSSProperties;
};

/**
 * Triggers an Animate.css entrance animation once when the element enters the viewport.
 */
export default function Reveal({
  children,
  animation = "animate__fadeInUp",
  delayMs = 0,
  className = "",
  style,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -16px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const stateClass = visible ? `animate__animated ${animation}` : "reveal-pending";
  const mergedStyle: CSSProperties | undefined =
    visible && delayMs > 0 ? { ...style, animationDelay: `${delayMs}ms` } : style;

  return (
    <div
      ref={ref}
      className={`${stateClass}${className ? ` ${className}` : ""}`}
      style={mergedStyle}
    >
      {children}
    </div>
  );
}
