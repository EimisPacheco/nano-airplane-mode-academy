# How to Add Extension Icons

The extension works without icons, but adding them makes it look more professional.

## Quick Solution: Use an Online Icon Generator

### Option 1: Favicon Generator (Easiest)
1. Go to https://favicon.io/favicon-generator/
2. Settings:
   - Text: ✈️ (airplane emoji)
   - Background: Rounded, #4A90E2 (blue)
   - Font: Arial Bold
3. Click "Download"
4. Extract the ZIP
5. Copy these files to this folder:
   - Rename `favicon-16x16.png` → `icon16.png`
   - Rename `favicon-32x32.png` → (delete, not needed)
   - Create 48x48 and 128x128 versions using method below

### Option 2: Canva (Best Looking)
1. Go to https://www.canva.com
2. Create custom size: 128x128px
3. Add blue gradient background (#4A90E2 to #5B7FE8)
4. Add airplane emoji ✈️ or text "AMA"
5. Download as PNG
6. Resize to create 3 versions:
   - 16x16px → save as `icon16.png`
   - 48x48px → save as `icon48.png`
   - 128x128px → save as `icon128.png`

### Option 3: Use macOS Preview (Mac Users)
1. Find any image or create screenshot with airplane emoji ✈️
2. Open in Preview
3. Tools → Adjust Size
4. Set to 128x128px (uncheck "Scale proportionally" if needed)
5. Export as PNG → `icon128.png`
6. Repeat for 48x48 and 16x16

### Option 4: ImageMagick (Command Line)
If you have ImageMagick installed:

```bash
cd /Users/eimis/airplane-mode-academy/assets/images/icons

# Create a simple blue square with white text
convert -size 128x128 \
  -background "#4A90E2" \
  -fill white \
  -gravity center \
  -pointsize 80 \
  label:"✈" \
  icon128.png

convert icon128.png -resize 48x48 icon48.png
convert icon128.png -resize 16x16 icon16.png
```

## After Creating Icons

1. Place all 3 files in this folder:
   - `icon16.png`
   - `icon48.png`
   - `icon128.png`

2. Update `manifest.json` to include icons:

```json
{
  "manifest_version": 3,
  "name": "Airplane Mode Academy",
  "version": "1.0.0",
  "description": "Learn English offline with AI-powered voice and image activities",
  "permissions": ["storage"],
  "action": {
    "default_popup": "popup.html",
    "default_icon": {
      "16": "assets/images/icons/icon16.png",
      "48": "assets/images/icons/icon48.png",
      "128": "assets/images/icons/icon128.png"
    }
  },
  "background": {
    "service_worker": "background.js"
  },
  "icons": {
    "16": "assets/images/icons/icon16.png",
    "48": "assets/images/icons/icon48.png",
    "128": "assets/images/icons/icon128.png"
  }
}
```

3. Reload extension in `chrome://extensions`

## Design Recommendations

**Colors:**
- Background: #4A90E2 (blue) or gradient to #5B7FE8
- Text/Icon: White (#FFFFFF)

**Content:**
- Airplane emoji: ✈️
- Or text: "AMA" (Airplane Mode Academy)
- Or text: "EN" (English)
- Or combination: ✈️ + "EN"

**Style:**
- Simple and clean
- Readable at 16px size
- Consistent with app's blue color scheme
