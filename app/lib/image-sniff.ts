export type SniffedImage = "jpeg" | "png" | "webp" | "gif";

/**
 * Ověří skutečné magické bajty souboru. Klientem poslaný MIME type
 * nestačí — SVG nebo HTML vydávané za obrázek musí skončit tady.
 * Skutečné dekódování a re-encode dělá až Universal Content API.
 */
export function sniffImage(bytes: Uint8Array): SniffedImage | null {
  if (bytes.length < 12) return null;

  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";

  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }

  const ascii = (start: number, end: number) =>
    String.fromCharCode(...Array.from(bytes.slice(start, end)));

  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  if (ascii(0, 6) === "GIF87a" || ascii(0, 6) === "GIF89a") return "gif";

  return null;
}

export async function inspectUpload(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  return {
    kind: sniffImage(bytes),
    size: file.size,
    name: file.name,
  };
}
