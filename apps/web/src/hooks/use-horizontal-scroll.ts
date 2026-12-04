// import { useRef } from "react";

// export function useHorizontalScroll() {
//   const containerRef = useRef<HTMLDivElement>(null);

//   const scroll = (dir: "l" | "r") => {
//     const el = containerRef.current;
//     if (!el) {return;}
//     const { scrollLeft, scrollWidth, clientWidth } = el;
//     const amt = clientWidth;
//     el.scrollTo({
//       left:
//         dir === "l"
//           ? (scrollLeft <= 20
//             ? scrollWidth - clientWidth
//             : scrollLeft - amt)
//           : (scrollLeft + clientWidth >= scrollWidth - 20
//             ? 0
//             : scrollLeft + amt),
//       behavior: "smooth",
//     });
//   };

//   return { containerRef, scroll };
// }


import { useRef } from "react";

export function useHorizontalScroll() {
  const containerRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: "l" | "r") => {
    const el = containerRef.current;
    if (!el) {
      return;
    }
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const amt = clientWidth;

    el.scrollTo({
      left: getTargetScrollLeft({
        dir,
        scrollLeft,
        scrollWidth,
        clientWidth,
        amt,
      }),
      behavior: "smooth",
    });
  };

  return { containerRef, scroll };
}

function getTargetScrollLeft({
  dir,
  scrollLeft,
  scrollWidth,
  clientWidth,
  amt,
}: {
  dir: "l" | "r";
  scrollLeft: number;
  scrollWidth: number;
  clientWidth: number;
  amt: number;
}): number {
  if (dir === "l") {
    if (scrollLeft <= 20) {
      return scrollWidth - clientWidth;
    }
    return scrollLeft - amt;
  }

  if (scrollLeft + clientWidth >= scrollWidth - 20) {
    return 0;
  }
  return scrollLeft + amt;
}