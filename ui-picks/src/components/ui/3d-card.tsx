"use client";

import { cn } from "@/lib/utils";

import {
  type Dispatch,
  type ElementType,
  type PointerEvent,
  type ReactNode,
  type SetStateAction,
  createContext,
  useState,
  useContext,
  useRef,
  useEffect,
} from "react";

// How far the layers pop out: 0 at rest, LIFT_AMOUNT for a lifted card, 1 under the pointer
const MouseEnterContext = createContext<
  [number, Dispatch<SetStateAction<boolean>>] | undefined
>(undefined);

const LIFT_AMOUNT = 0.35;

const REDUCED_MOTION =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const CardContainer = ({
  children,
  className,
  containerClassName,
  isLifted = false,
}: {
  children?: ReactNode;
  className?: string;
  containerClassName?: string;
  /** Keep the layers popped out without hover, e.g. for a selected card on touch screens */
  isLifted?: boolean;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMouseEntered, setIsMouseEntered] = useState(false);

  // Pointer events cover mouse, pen and touch, so the tilt works on phones too
  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current || REDUCED_MOTION) return;
    const { left, top, width, height } =
      containerRef.current.getBoundingClientRect();
    const x = (e.clientX - left - width / 2) / 25;
    const y = (e.clientY - top - height / 2) / 25;
    containerRef.current.style.transform = `rotateY(${x}deg) rotateX(${-y}deg)`;
    containerRef.current.style.setProperty("--glare-x", `${((e.clientX - left) / width) * 100}%`);
    containerRef.current.style.setProperty("--glare-y", `${((e.clientY - top) / height) * 100}%`);
  };

  const handlePointerEnter = () => setIsMouseEntered(true);

  const handlePointerLeave = () => {
    setIsMouseEntered(false);
    if (!containerRef.current) return;
    containerRef.current.style.transform = `rotateY(0deg) rotateX(0deg)`;
  };
  const popAmount = REDUCED_MOTION ? 0 : isMouseEntered ? 1 : isLifted ? LIFT_AMOUNT : 0;
  return (
    <MouseEnterContext.Provider value={[popAmount, setIsMouseEntered]}>
      <div
        className={cn(
          "py-20 flex items-center justify-center",
          containerClassName
        )}
        style={{
          perspective: "1000px",
        }}
      >
        <div
          ref={containerRef}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          data-active={isMouseEntered || undefined}
          className={cn(
            "flex items-center justify-center relative transition-all duration-200 ease-linear",
            className
          )}
          style={{
            transformStyle: "preserve-3d",
          }}
        >
          {children}
        </div>
      </div>
    </MouseEnterContext.Provider>
  );
};

export const CardBody = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        "h-96 w-96 [transform-style:preserve-3d]  [&>*]:[transform-style:preserve-3d]",
        className
      )}
    >
      {children}
    </div>
  );
};

export const CardItem = ({
  as: Tag = "div",
  children,
  className,
  translateX = 0,
  translateY = 0,
  translateZ = 0,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  ...rest
}: {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  translateX?: number | string;
  translateY?: number | string;
  translateZ?: number | string;
  rotateX?: number | string;
  rotateY?: number | string;
  rotateZ?: number | string;
  [key: string]: unknown;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [popAmount] = useMouseEnter();

  useEffect(() => {
    handleAnimations();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-run only when hover state flips
  }, [popAmount]);

  const handleAnimations = () => {
    if (!ref.current) return;
    if (popAmount > 0) {
      const k = popAmount;
      ref.current.style.transform = `translateX(${Number(translateX) * k}px) translateY(${Number(translateY) * k}px) translateZ(${Number(translateZ) * k}px) rotateX(${Number(rotateX) * k}deg) rotateY(${Number(rotateY) * k}deg) rotateZ(${Number(rotateZ) * k}deg)`;
    } else {
      ref.current.style.transform = `translateX(0px) translateY(0px) translateZ(0px) rotateX(0deg) rotateY(0deg) rotateZ(0deg)`;
    }
  };

  return (
    <Tag
      ref={ref}
      className={cn("w-fit transition duration-300 ease-out", className)}
      {...rest}
    >
      {children}
    </Tag>
  );
};

// Create a hook to use the context
export const useMouseEnter = () => {
  const context = useContext(MouseEnterContext);
  if (context === undefined) {
    throw new Error("useMouseEnter must be used within a MouseEnterProvider");
  }
  return context;
};

/** A soft highlight that follows the pointer across the card. */
export const CardGlare = ({ className }: { className?: string }) => (
  <div
    aria-hidden
    className={cn(
      "pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 [[data-active]_&]:opacity-100",
      className
    )}
    style={{
      background:
        "radial-gradient(circle at var(--glare-x, 50%) var(--glare-y, 50%), rgba(255,236,190,0.22), transparent 45%)",
    }}
  />
);
