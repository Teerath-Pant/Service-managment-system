import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";

export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;
const SPLIT_BEZIER = "cubic-bezier(0.16, 1, 0.3, 1)";
const HIGHLIGHT_GRADIENT = "linear-gradient(110deg, #0A0E27 0%, #2B48F7 90%)";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => {
      setIsMobile(mq.matches);
    };
    update();
    mq.addEventListener("change", update);
    return () => {
      mq.removeEventListener("change", update);
    };
  }, []);

  return isMobile;
}

/**
 * Reliable IntersectionObserver hook.
 * Uses rAF when setting visible=true so the browser always paints the hidden
 * start frame first (fixes skipped entrance animations on reload / hero).
 */
function useScrollReveal<T extends HTMLElement>(options: {
  once: boolean;
  rootMargin: string;
}) {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }

    let rafId = 0;
    let observer: IntersectionObserver | null = null;

    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) {
          return;
        }
        if (entry.isIntersecting) {
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(() => {
            setVisible(true);
          });
          if (options.once) {
            observer?.disconnect();
          }
        } else if (!options.once) {
          cancelAnimationFrame(rafId);
          setVisible(false);
        }
      },
      {
        threshold: 0,
        rootMargin: options.rootMargin,
      }
    );

    observer.observe(el);

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [options.once, options.rootMargin]);

  return { ref, visible };
}

const normalizeWord = (word: string) =>
  word.toLowerCase().replaceAll(/[.,?!:;'"()]/gu, "");

type SplitTextHeadingProps = {
  as?: "h1" | "h2" | "h3";
  text: string;
  highlightWords?: readonly string[];
  className?: string;
};

/**
 * Masked word-by-word split-text scroll reveal heading.
 * - Desktop (> 767px): y 112% + rotate 4° -> 0, 1s, stagger 0.06s, repeats on scroll (margin: -10% 0px).
 * - Mobile (<= 767px): perspective(1000px) + y 105% + scale 0.75 + rotateX -40° + opacity 0 -> 1, 0.9s, stagger 0.07s, once.
 * - Highlighted words use linear-gradient(110deg, #0A0E27 0%, #2B48F7 90%).
 */
export function SplitTextHeading({
  as = "h2",
  text,
  highlightWords = [],
  className,
}: SplitTextHeadingProps) {
  const isMobile = useIsMobile();
  const { ref, visible } = useScrollReveal<HTMLHeadingElement>({
    once: isMobile,
    rootMargin: isMobile ? "0px 0px -8% 0px" : "-10% 0px -10% 0px",
  });

  const words = text.trim().split(/\s+/u).filter(Boolean);
  const highlightSet = new Set(highlightWords.map(normalizeWord));
  const Tag = as;

  const getWordStyle = (index: number, highlighted: boolean): CSSProperties => {
    const delay = index * (isMobile ? 0.07 : 0.06);
    const duration = isMobile ? 0.9 : 1;

    const transform = visible
      ? isMobile
        ? "perspective(1000px) translateY(0%) scale(1) rotateX(0deg)"
        : "translateY(0%) rotate(0deg)"
      : isMobile
        ? "perspective(1000px) translateY(105%) scale(0.75) rotateX(-40deg)"
        : "translateY(112%) rotate(4deg)";

    return {
      transform,
      opacity: visible ? 1 : 0,
      transition: visible
        ? `transform ${duration}s ${SPLIT_BEZIER} ${delay}s, opacity 0.6s ease ${delay}s`
        : "transform 0.25s ease-out 0s, opacity 0.2s ease-out 0s",
      willChange: "transform, opacity",
      ...(highlighted ? { backgroundImage: HIGHLIGHT_GRADIENT } : {}),
    };
  };

  return (
    <Tag ref={ref} aria-label={text} className={className}>
      {words.map((word, index) => {
        const highlighted = highlightSet.has(normalizeWord(word));
        return (
          <span
            key={`${word}-${index}`}
            aria-hidden="true"
            className="inline-block overflow-hidden align-bottom -mb-[0.14em] pb-[0.14em] mr-[0.26em] last:mr-0"
          >
            <span
              className={
                highlighted
                  ? "inline-block origin-bottom-left bg-clip-text text-transparent"
                  : "inline-block origin-bottom-left"
              }
              style={getWordStyle(index, highlighted)}
            >
              {word}
            </span>
          </span>
        );
      })}
    </Tag>
  );
}

type FadeInProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  delay?: number;
  y?: number;
  duration?: number;
};

/**
 * Scroll-triggered appear/disappear fade + gentle lift (replays on scroll).
 */
export function FadeIn({
  children,
  delay = 0,
  y = 28,
  duration = 0.55,
  className,
  style,
  ...rest
}: FadeInProps) {
  const { ref, visible } = useScrollReveal<HTMLDivElement>({
    once: false,
    rootMargin: "0px 0px -6% 0px",
  });

  return (
    <div
      ref={ref}
      className={className}
      style={{
        ...style,
        opacity: visible ? 1 : 0,
        transform: visible
          ? "translateY(0px) scale(1)"
          : `translateY(${y}px) scale(0.985)`,
        transition: visible
          ? `transform ${duration}s ${SPLIT_BEZIER} ${delay}s, opacity ${duration}s ease ${delay}s`
          : "transform 0.25s ease-out 0s, opacity 0.2s ease-out 0s",
        willChange: "transform, opacity",
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export function TitleReveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <FadeIn delay={delay} y={28} duration={0.55} className={className}>
      {children}
    </FadeIn>
  );
}

/** Immediate mount animation for above-the-fold content. */
export function HeroEntrance({
  children,
  delay = 0,
  y = 22,
  duration = 0.6,
  className,
  style,
  ...rest
}: FadeInProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setMounted(true);
    });
    return () => {
      cancelAnimationFrame(id);
    };
  }, []);

  return (
    <div
      className={className}
      style={{
        ...style,
        opacity: mounted ? 1 : 0,
        transform: mounted ? "translateY(0px)" : `translateY(${y}px)`,
        transition: `transform ${duration}s ${SPLIT_BEZIER} ${delay}s, opacity ${duration}s ease ${delay}s`,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

/** Subtle container stagger for grids and card lists (re-triggers on scroll). */
export function StaggerGroup({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
  delayChildren?: number;
  staggerChildren?: number;
}) {
  return <div className={className}>{children}</div>;
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <FadeIn y={24} duration={0.5} className={className}>
      {children}
    </FadeIn>
  );
}

export type ScrollCardVariant =
  | "slide-right"
  | "slide-left"
  | "pop"
  | "tilt"
  | "lift";

const POP_BEZIER = "cubic-bezier(0.34, 1.35, 0.64, 1)";

const CARD_HIDDEN_TRANSFORM: Record<ScrollCardVariant, string> = {
  "slide-right": "translateX(56px)",
  "slide-left": "translateX(-56px)",
  pop: "translateY(20px) scale(0.88)",
  tilt: "perspective(900px) translateY(34px) rotateX(10deg) scale(0.95)",
  lift: "translateY(32px) scale(0.97)",
};

const CARD_VISIBLE_TRANSFORM: Record<ScrollCardVariant, string> = {
  "slide-right": "translateX(0px)",
  "slide-left": "translateX(0px)",
  pop: "translateY(0px) scale(1)",
  tilt: "perspective(900px) translateY(0px) rotateX(0deg) scale(1)",
  lift: "translateY(0px) scale(1)",
};

const CARD_DURATION: Record<ScrollCardVariant, number> = {
  "slide-right": 0.72,
  "slide-left": 0.72,
  pop: 0.62,
  tilt: 0.76,
  lift: 0.65,
};

type ScrollCardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  variant?: ScrollCardVariant;
  delay?: number;
  once?: boolean;
};

/**
 * Varied scroll-triggered card animation primitive for inner pages.
 */
export function ScrollCard({
  children,
  variant = "lift",
  delay = 0,
  once = false,
  className,
  style,
  ...rest
}: ScrollCardProps) {
  const { ref, visible } = useScrollReveal<HTMLDivElement>({
    once,
    rootMargin: "0px 0px -6% 0px",
  });
  const duration = CARD_DURATION[variant];
  const easing = variant === "pop" ? POP_BEZIER : SPLIT_BEZIER;

  return (
    <div
      ref={ref}
      className={className}
      style={{
        ...style,
        opacity: visible ? 1 : 0,
        transform: visible
          ? CARD_VISIBLE_TRANSFORM[variant]
          : CARD_HIDDEN_TRANSFORM[variant],
        transition: visible
          ? `transform ${duration}s ${easing} ${delay}s, opacity ${Math.min(duration, 0.55)}s ease ${delay}s`
          : "transform 0.22s ease-out 0s, opacity 0.2s ease-out 0s",
        willChange: "transform, opacity",
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

/**
 * Left-to-right staggered reveal for vertical step timelines.
 */
export function StepReveal({
  as = "li",
  index = 0,
  children,
  className,
  style,
}: {
  as?: "li" | "div";
  index?: number;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const { ref, visible } = useScrollReveal<HTMLElement>({
    once: false,
    rootMargin: "0px 0px -6% 0px",
  });
  const delay = (index % 5) * 0.09;
  const computedStyle: CSSProperties = {
    ...style,
    opacity: visible ? 1 : 0,
    transform: visible ? "translateX(0px)" : "translateX(-32px)",
    transition: visible
      ? `transform 0.68s ${SPLIT_BEZIER} ${delay}s, opacity 0.52s ease ${delay}s`
      : "transform 0.2s ease-out 0s, opacity 0.18s ease-out 0s",
    willChange: "transform, opacity",
  };

  if (as === "div") {
    return (
      <div
        ref={ref as React.RefObject<HTMLDivElement | null>}
        className={className}
        style={computedStyle}
      >
        {children}
      </div>
    );
  }

  return (
    <li
      ref={ref as React.RefObject<HTMLLIElement | null>}
      className={className}
      style={computedStyle}
    >
      {children}
    </li>
  );
}

const FaqRevealContext = createContext(false);

/**
 * Appear-only (once: true) right-to-left cascading container for FAQ accordions,
 * matching the home page FAQ animation.
 */
export function FaqRevealList({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { ref, visible } = useScrollReveal<HTMLDivElement>({
    once: true,
    rootMargin: "0px 0px -8% 0px",
  });

  return (
    <FaqRevealContext.Provider value={visible}>
      <div ref={ref} className={className}>
        {children}
      </div>
    </FaqRevealContext.Provider>
  );
}

export function FaqRevealItem({
  index,
  children,
  className,
}: {
  index: number;
  children: ReactNode;
  className?: string;
}) {
  const visible = useContext(FaqRevealContext);
  const delay = Math.min(index, 12) * 0.085;

  return (
    <div
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateX(0px)" : "translateX(64px)",
        transition: `transform 0.65s ${SPLIT_BEZIER} ${delay}s, opacity 0.5s ease ${delay}s`,
        willChange: "transform, opacity",
      }}
    >
      {children}
    </div>
  );
}
