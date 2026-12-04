// export function fileToBase64(file: File): Promise<string> {
//   return new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onload = () => {
//       resolve(reader.result as string);
//     };
//     reader.onerror = () => {
//       reject(new Error("Failed to read file"));
//     };
//     reader.readAsDataURL(file); // gives "data:image/png;base64,...."
//   });
// }

export async function fileToBase64(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const mimeType = file.type || "application/octet-stream";
  const base64 = arrayBufferToBase64(buffer);
  return `data:${mimeType};base64,${base64}`;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x80_00;

  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCodePoint(...chunk);
  }

  return btoa(binary);
}