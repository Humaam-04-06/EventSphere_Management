import { useEffect, useRef } from "react";
import { useMotionValue, useSpring, useTransform } from "motion/react";

export function AnimatedNumber({
  value,
  className,
  springOptions = {
    mass: 0.8,
    stiffness: 75,
    damping: 15,
  },
}) {
  const ref = useRef(null);
  const motionVal = useMotionValue(0);
  const springVal = useSpring(motionVal, springOptions);
  const displayVal = useTransform(springVal, (current) =>
    Math.round(current).toLocaleString()
  );

  useEffect(() => {
    motionVal.set(value);
  }, [motionVal, value]);

  useEffect(() => {
    const unsubscribe = displayVal.on("change", (latest) => {
      if (ref.current) {
        ref.current.textContent = latest;
      }
    });
    return () => unsubscribe();
  }, [displayVal]);

  return <span ref={ref} className={className}>{value.toLocaleString()}</span>;
}
