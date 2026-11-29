"use client";
import * as React from "react";
import { cn } from "@/lib/utils";
import {
  useMotionTemplate,
  useMotionValue,
  motion,
  useReducedMotion,
} from "motion/react";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    const radius = 100; // change this to increase the radius of the hover effect
    const [visible, setVisible] = React.useState(false);
    const shouldReduceMotion = useReducedMotion();

    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    function handleMouseMove({
      currentTarget,
      clientX,
      clientY,
    }: React.MouseEvent<HTMLDivElement>) {
      const { left, top } = currentTarget.getBoundingClientRect();

      mouseX.set(clientX - left);
      mouseY.set(clientY - top);
    }

    const activeRadius = visible && !shouldReduceMotion ? `${radius}px` : "0px";

    return (
      <motion.div
        style={{
          background: useMotionTemplate`
        radial-gradient(
          ${activeRadius} circle at ${mouseX}px ${mouseY}px,
          #d2ff00,
          transparent 80%
        )
      `,
        }}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        className="group/input rounded-xl p-[1.5px] transition duration-300"
      >
        <input
          type={type}
          className={cn(
            `flex h-10 w-full rounded-[10px] border border-subtle bg-app px-3 py-2 text-sm text-ink-primary transition duration-300 file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-ink-muted focus-visible:ring-[2px] focus-visible:ring-brand focus-visible:border-brand focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50`,
            className,
          )}
          ref={ref}
          {...props}
        />
      </motion.div>
    );
  },
);
Input.displayName = "Input";

export { Input };
