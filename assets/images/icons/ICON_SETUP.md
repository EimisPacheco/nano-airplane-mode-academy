# 🎨 How to Add the Airplane Mode Icon

## Option 1: Use the Image You Have (Easiest)

### Step 1: Prepare the Icon Sizes

You need to create 3 PNG files from your airplane image:

1. **16x16 pixels** - Small icon
2. **48x48 pixels** - Medium icon
3. **128x128 pixels** - Large icon

### Step 2: Resize the Image

**On Mac:**
1. Open your airplane image in **Preview**
2. Tools → Adjust Size
3. Set width to 128, height to 128
4. Uncheck "Scale proportionally" if needed
5. Export as PNG → Save as `icon128.png`
6. Repeat for 48x48 → `icon48.png`
7. Repeat for 16x16 → `icon16.png`

**On Windows:**
1. Open image in **Paint**
2. Resize → Pixels
3. Set to 128x128
4. Save as `icon128.png`
5. Repeat for other sizes

**Online Tool (Easiest):**
1. Go to: https://www.iloveimg.com/resize-image
2. Upload your airplane image
3. Resize to 128x128 pixels
4. Download as `icon128.png`
5. Repeat for 48x48 and 16x16

### Step 3: Save Icons

Place all 3 files in:
```
/Users/eimis/airplane-mode-academy/assets/images/icons/
```

Files should be:
- `icon16.png`
- `icon48.png`
- `icon128.png`

### Step 4: Update manifest.json

Uncomment the icon section in manifest.json:

```json
{
  "manifest_version": 3,
  "name": "Airplane Mode Academy",
  "version": "1.0.2",
  "description": "Learn English offline with AI-powered voice and image activities",
  "permissions": [
    "storage",
    "sidePanel"
  ],
  "side_panel": {
    "default_path": "popup.html"
  },
  "action": {
    "default_title": "Open Airplane Mode Academy",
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

### Step 5: Reload Extension

1. Go to `chrome://extensions`
2. Find "Airplane Mode Academy"
3. Click the reload icon 🔄
4. You should now see your airplane icon!

---

## Option 2: Quick Manual Steps

If you want me to update the manifest for you right now:

1. **First**, resize your image to create the 3 PNG files (16, 48, 128)
2. **Save them** in `/Users/eimis/airplane-mode-academy/assets/images/icons/`
3. **Tell me** when done, and I'll update the manifest.json

---

## Option 3: Use a Simple Airplane Emoji (Quick Test)

For testing, I can create simple colored icons with ✈️ emoji using an online tool:

1. Go to: https://favicon.io/favicon-generator/
2. Enter: ✈️
3. Background: Blue (#4A90E2)
4. Download the generated icons
5. Rename and use them

---

## 🎨 Design Tips

For best results with your airplane image:

- **Background:** Make it transparent OR use blue (#4A90E2)
- **Icon Color:** Black airplane on light blue, or white airplane on dark blue
- **Padding:** Add some space around the edges
- **Format:** PNG with transparency

---

## ✅ Checklist

- [ ] Have airplane image file
- [ ] Resize to 128x128 → save as `icon128.png`
- [ ] Resize to 48x48 → save as `icon48.png`
- [ ] Resize to 16x16 → save as `icon16.png`
- [ ] Place all 3 in `assets/images/icons/` folder
- [ ] Update manifest.json (or ask me to do it)
- [ ] Reload extension
- [ ] See airplane icon in toolbar!

---

**Which option do you want to use?** I can help you with any of them!
