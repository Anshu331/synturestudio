import type { Collection, Photo } from "./types"
import manifest from "./collection-manifest.json"
import { toPublicImagePath } from "./image-path"

type ManifestEntry = {
  folder: string
  cover: string
  photos: string[]
}

const manifestData = manifest as Record<string, ManifestEntry>

const defaultMetadata = {
  camera: "Sony Alpha A7 IV",
  lens: "24-70mm f/2.8",
  aperture: "f/8.0",
  shutterSpeed: "1/250",
  iso: "100",
  focalLength: "35mm",
  takenAt: new Date().toISOString().split("T")[0],
} as const

const aspectRatios = [
  { width: 1800, height: 1200 },
  { width: 1800, height: 1350 },
  { width: 1800, height: 1080 },
  { width: 1200, height: 1800 },
] as const

function getCollectionImages(collectionSlug: string): Photo[] {
  const entry = manifestData[collectionSlug]
  if (!entry?.photos.length) return []

  return entry.photos.map((filename, i) => {
    const dimensions = aspectRatios[i % aspectRatios.length]
    return {
      id: `${collectionSlug}-${i + 1}`,
      src: toPublicImagePath(entry.folder, filename),
      width: dimensions.width,
      height: dimensions.height,
      alt: `${collectionSlug} image ${i + 1}`,
      metadata: defaultMetadata,
    }
  })
}

function getCoverImagePath(slug: string): string {
  const entry = manifestData[slug]
  if (!entry?.cover) return ""
  return toPublicImagePath(entry.folder, entry.cover)
}

const collectionMeta: Omit<Collection, "coverImage" | "photos">[] = [
  {
    id: "1",
    slug: "food",
    title: "Food",
    description: "Culinary photography that celebrates flavor, texture, and craft",
    fullDescription:
      "From plated dishes to behind-the-scenes kitchen moments, this collection highlights food photography built for brands, restaurants, and editorial storytelling.",
    tags: ["Food"],
    featured: true,
  },
  {
    id: "2",
    slug: "products",
    title: "Products",
    description: "Clean, compelling product shots for brands and e-commerce",
    fullDescription:
      "Product-focused imagery designed to showcase detail, material, and design — ideal for catalogs, campaigns, and digital storefronts.",
    tags: ["Products"],
    featured: true,
  },
  {
    id: "3",
    slug: "sports",
    title: "Sports",
    description: "Dynamic sports photography capturing movement and intensity",
    fullDescription:
      "High-energy frames from training, competition, and action — emphasizing speed, power, and the decisive moment in sport.",
    tags: ["Sports"],
    featured: true,
  },
  {
    id: "4",
    slug: "fashion",
    title: "Fashion",
    description: "Fashion imagery with style, mood, and editorial polish",
    fullDescription:
      "Portraits, lookbooks, and campaign-ready fashion photography that blends aesthetics with brand identity.",
    tags: ["Fashion"],
    featured: false,
  },
]

const collections: Collection[] = collectionMeta.map((meta) => ({
  ...meta,
  coverImage: getCoverImagePath(meta.slug),
  photos: getCollectionImages(meta.slug),
}))

export const getAllCollections = (): Collection[] => collections
export const getFeaturedCollections = (): Collection[] =>
  collections.filter((collection) => collection.featured)
export const getCollection = (slug: string): Collection | undefined =>
  collections.find((collection) => collection.slug === slug)
export const getAllTags = (): string[] =>
  Array.from(new Set(collections.flatMap((collection) => collection.tags)))

/** Cover images for hero / layout (Food → Products → Sports → Fashion). */
export const getHeroCoverImages = (): string[] =>
  ["food", "products", "sports", "fashion"]
    .map((slug) => getCoverImagePath(slug))
    .filter(Boolean)
