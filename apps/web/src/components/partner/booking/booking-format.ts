// export const formatDateTime = (value: Date | string) =>
//   new Date(value).toLocaleString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//     hour: "2-digit",
//     minute: "2-digit",
//   });

// export const truncateId = (id: string) => `${id.slice(0, 8)}…`;

// export const fileToBase64 = async (file: File): Promise<string> =>
//   await new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onload = () => {
//       resolve(String(reader.result));
//     };
//     reader.onerror = () => {
//       reject(new Error("Could not read file"));
//     };
//     reader.readAsDataURL(file);
//   });

export const formatDateTime = (value: Date | string) =>
  new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export const truncateId = (id: string) => `${id.slice(0, 8)}…`;

const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x80_00; 
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCodePoint(...chunk);
  }

  return btoa(binary);
};

export const fileToBase64 = async (file: File): Promise<string> => {
  const buffer = await file.arrayBuffer();
  const mimeType = file.type || "application/octet-stream";
  const base64 = arrayBufferToBase64(buffer);
  return `data:${mimeType};base64,${base64}`;
};