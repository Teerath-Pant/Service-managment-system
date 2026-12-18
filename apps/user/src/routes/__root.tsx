
import type { QueryClient } from "@tanstack/react-query";
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router";

import "../index.css";
import type { rpc } from "@shared/lib/rpc";
import { Toaster } from "sonner";

export interface RouterAppContext {
  rpc: typeof rpc;
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterAppContext>()({
  component: RootComponent,
  shellComponent: RootDocument,

  head: ({ matches }) => {
    const currentPath = matches.at(-1)?.pathname ?? "/";
    const currentUrl = `https://hovisu.com${currentPath}`;
    const publicSeoPaths = [
      "/",
      "/about-us",
      "/become-partner",
      "/contact-us",
      "/service",
    ];

    return {
      meta: [
        { charSet: "utf-8" },
        {
          name: "viewport",
          content:
            "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no",
        },
        { title: "Field Service Management Software | OdyNow" },
        {
          name: "description",
          content:
            "OdyNow helps home service businesses manage bookings, customers, and services in one place.",
        },
        {
          property: "og:title",
          content: "Field Service Management Software | OdyNow",
        },
        {
          property: "og:description",
          content:
            "OdyNow helps home service businesses manage bookings, customers, and services in one place.",
        },
        { property: "og:url", content: currentUrl },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        {
          name: "twitter:title",
          content: "Field Service Management Software | OdyNow",
        },
        {
          name: "twitter:description",
          content:
            "OdyNow helps home service businesses manage bookings, customers, and services in one place.",
        },
      ],

      links: [
        { rel: "icon", type: "image/png", href: "/favicon.png" },
        { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
        ...(publicSeoPaths.includes(currentPath)
          ? []
          : [{ rel: "canonical", href: currentUrl }]),
      ],

      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                name: "OdyNow",
                url: "https://hovisu.com",
                description:
                  "OdyNow helps home service businesses manage bookings, customers, and services in one place.",
              },
              {
                "@type": "WebSite",
                name: "OdyNow",
                url: "https://hovisu.com",
              },
            ],
          }),
        },
      ],
    };
  },
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <>
      <Outlet />
      <Toaster />
    </>
  );
}
