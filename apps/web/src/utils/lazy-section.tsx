import { useEffect, useRef, useState, Suspense } from "react";
import LazyLoaderSkeleton from "../components/user/lazy-loader-skeleton";

export default function LazySection({
  children,
}: {
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: "300px",
      },
    );

    if (ref.current) {
      observer.observe(ref.current);
    }
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className="min-h-100">
      {isVisible && (
        <Suspense fallback={<LazyLoaderSkeleton />}>{children}</Suspense>
      )}
    </div>
  );
}
