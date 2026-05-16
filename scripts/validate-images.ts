const fs = require("fs")
const path = require("path")

const manifestPath = path.join(process.cwd(), "lib", "collection-manifest.json")

interface ValidationResult {
  hasErrors: boolean
  hasWarnings: boolean
  totalImages: number
  validatedImages: number
  errors: string[]
  warnings: string[]
}

function validateImages(dryRun: boolean = false): ValidationResult {
  const publicDir = path.join(process.cwd(), "public")
  const result: ValidationResult = {
    hasErrors: false,
    hasWarnings: false,
    totalImages: 0,
    validatedImages: 0,
    errors: [],
    warnings: [],
  }

  console.log("🔍 Starting image validation...")
  if (dryRun) {
    console.log("⚠️  Running in dry-run mode - will not fail the build\n")
  }

  if (!fs.existsSync(manifestPath)) {
    const error =
      "Collection manifest missing. Run: npm run generate-images"
    result.errors.push(error)
    console.error(`❌ ${error}`)
    result.hasErrors = true
    if (!dryRun) process.exit(1)
    return result
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as Record<
    string,
    { folder: string; cover: string; photos: string[] }
  >

  Object.entries(manifest).forEach(([slug, entry]) => {
    console.log(`\n📁 Checking collection: ${entry.folder}`)
    const collectionDir = path.join(publicDir, entry.folder)

    if (!fs.existsSync(collectionDir)) {
      const error = `Collection directory missing: ${entry.folder}`
      result.errors.push(error)
      console.error(`❌ ${error}`)
      result.hasErrors = true
      return
    }

    if (!entry.photos.length) {
      const error = `No images in ${entry.folder}`
      result.errors.push(error)
      console.error(`❌ ${error}`)
      result.hasErrors = true
      return
    }

    if (entry.cover) {
      result.totalImages++
      const coverPath = path.join(collectionDir, entry.cover)
      if (!fs.existsSync(coverPath)) {
        const error = `Cover image missing: ${entry.folder}/${entry.cover}`
        result.errors.push(error)
        console.error(`❌ ${error}`)
        result.hasErrors = true
      } else {
        console.log(`✅ Cover: ${entry.folder}/${entry.cover}`)
        result.validatedImages++
      }
    }

    entry.photos.forEach((filename) => {
      result.totalImages++
      const imagePath = path.join(collectionDir, filename)
      if (!fs.existsSync(imagePath)) {
        const error = `Image missing: ${entry.folder}/${filename}`
        result.errors.push(error)
        console.error(`❌ ${error}`)
        result.hasErrors = true
      } else {
        result.validatedImages++
      }
    })

    console.log(`✅ ${entry.photos.length} photos for ${slug}`)
  })

  console.log("\n📊 Validation Summary:")
  console.log(`Total images checked: ${result.totalImages}`)
  console.log(`Images validated: ${result.validatedImages}`)
  console.log(`Missing images: ${result.totalImages - result.validatedImages}`)

  if (result.hasErrors) {
    console.log(`\n❌ Errors: ${result.errors.length}`)
    result.errors.forEach((error) => console.log(`  - ${error}`))

    if (!dryRun) {
      console.error(
        "\n❌ Image validation failed. Run npm run generate-images after adding photos."
      )
      process.exit(1)
    }
    console.log("\n⚠️  Dry run completed with errors. Build will continue.")
  } else {
    console.log("\n✅ All images validated successfully!")
  }

  return result
}

const args = process.argv.slice(2)
const dryRun = args.includes("--dry-run")

validateImages(dryRun)
