/** Encode a filename for use in a public URL path (spaces, parentheses, etc.). */
export function toPublicImagePath(folder: string, filename: string): string {
  const encoded = filename
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/")
  return `/${folder}/${encoded}`
}
