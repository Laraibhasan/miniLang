// Share links: the program is stored in the link itself (after #code=), so
// nothing is sent to a server. It is compressed first to keep links short.

function toBase64Url(bytes: Uint8Array): string {
  let text = "";
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): Uint8Array {
  const base64 = text.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const output = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(output).arrayBuffer());
}

/** "z" + compressed program, or "t" + plain program where compression is missing. */
export async function encodeProgram(code: string): Promise<string> {
  const bytes = new TextEncoder().encode(code);
  if (typeof CompressionStream !== "undefined") {
    return "z" + toBase64Url(await pipe(bytes, new CompressionStream("deflate-raw")));
  }
  return "t" + toBase64Url(bytes);
}

export async function decodeProgram(encoded: string): Promise<string | null> {
  try {
    const bytes = fromBase64Url(encoded.slice(1));
    if (encoded[0] === "z") {
      return new TextDecoder().decode(await pipe(bytes, new DecompressionStream("deflate-raw")));
    }
    if (encoded[0] === "t") return new TextDecoder().decode(bytes);
  } catch {
    // A damaged link: fall back to the usual starting program.
  }
  return null;
}

export function programFromHash(hash: string): string | null {
  const match = hash.match(/^#code=([A-Za-z0-9_-]+)$/);
  return match ? match[1] : null;
}
