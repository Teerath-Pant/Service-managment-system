const SITE_URL = "https://services.odynow.com";

export function createPageSeoHead(
  pathname: string,
  title: string,
  description: string,
) {
  const url = new URL(pathname, SITE_URL).toString();

  return {
    links: [{ rel: "canonical", href: url }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: title,
          description,
          url,
          isPartOf: {
            "@type": "WebSite",
            name: "OdyNow",
            url: SITE_URL,
          },
        }),
      },
    ],
  };
}
