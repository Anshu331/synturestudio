import fs from "fs"
import path from "path"

const COLLECTIONS: Record<string, string> = {
  food: "Food",
  products: "Products",
  sports: "Sports",
  fashion: "Fashion",
}

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"])

export type ManifestEntry = {
  folder: string
  cover: string
  photos: string[]
}

export type CollectionManifest = Record<string, ManifestEntry>

function isImageFile(name: string): boolean {
  return IMAGE_EXT.has(path.extname(name).toLowerCase())
}

function discoverFolder(publicDir: string, folder: string): ManifestEntry {
  const dir = path.join(publicDir, folder)
  if (!fs.existsSync(dir)) {
    return { folder, cover: "", photos: [] }
  }

  const files = fs
    .readdirSync(dir)
    .filter((name) => isImageFile(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }))

  if (files.length === 0) {
    return { folder, cover: "", photos: [] }
  }

  const explicitCover = files.find((name) => /^cover\.(jpe?g|png|webp|gif)$/i.test(name))
  const cover = explicitCover ?? files[0]

  return { folder, cover, photos: files }
}

function main() {
  const publicDir = path.join(process.cwd(), "public")
  const manifest: CollectionManifest = {}

  for (const [slug, folder] of Object.entries(COLLECTIONS)) {
    manifest[slug] = discoverFolder(publicDir, folder)
    const { cover, photos } = manifest[slug]
    console.log(`📁 ${folder}: ${photos.length} images${cover ? `, cover: ${cover}` : ""}`)
  }

  const outPath = path.join(process.cwd(), "lib", "collection-manifest.json")
  fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2) + "\n")
  console.log(`\n✅ Wrote ${outPath}`)
}

main()
