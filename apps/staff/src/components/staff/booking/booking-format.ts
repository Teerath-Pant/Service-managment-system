export const formatCurrency = (value: string) =>
  `₹${Number(value).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

export const formatDateTime = (value: Date | string) =>
  new Date(value).toLocaleString("en-IN", {
    // The service area is in India: show IST wherever the browser (or the SSR server) runs.
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export const truncateId = (id: string) => `${id.slice(0, 8)}…`;
