// src/lib/utils.ts

// Tailwind / clsx helper if you have it; otherwise remove
import { type ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * UTF-8 → Base64 (works in browser and Node)
 */
export function toBase64Utf8(input: string): string {
  // Browser path
  if (typeof window !== "undefined" && typeof window.btoa === "function") {
    // TextEncoder to get UTF-8 bytes
    const bytes = new TextEncoder().encode(input);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  }
  // Node path
  return Buffer.from(input, "utf8").toString("base64");
}

/**
 * Base64 → UTF-8 (works in browser and Node)
 */
export function fromBase64Utf8(b64: string): string {
  // Browser path
  if (typeof window !== "undefined" && typeof window.atob === "function") {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  // Node path
  return Buffer.from(b64, "base64").toString("utf8");
}

/**
 * Optional: minimal sanitizer for JSON transport if you stay with plain JSON.
 * (Prevents U+2028/U+2029 from breaking `<script>` JSON embedding.)
 */
export function escapeForJsonTransport(s: string): string {
  return s.replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
