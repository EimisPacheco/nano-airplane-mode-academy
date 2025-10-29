# 🚀 Quick Start Guide - Airplane Mode Academy

Get up and running in 5 minutes!

## Step 1: Enable Chrome AI (One-Time Setup)

### 1.1 Open Chrome Flags
```
chrome://flags
```

### 1.2 Enable These Flags
Search and enable:
- ✅ `Optimization Guide On Device Model` → **Enabled**
- ✅ `Prompt API for Gemini Nano` → **Enabled**
- ✅ `Rewriter API` → **Enabled**
- ✅ `Proofreader API` → **Enabled**

### 1.3 Restart Chrome
Click **"Relaunch"** button at bottom of page

### 1.4 Download AI Model (Takes 10-30 minutes)
1. Open DevTools: Press **F12**
2. Go to **Console** tab
3. Paste and run:
   ```javascript
   await ai.languageModel.create();
   ```
4. Wait for download (Chrome will show progress)
5. Verify:
   ```javascript
   (await ai.languageModel.capabilities()).available
   ```
   Should return: `"readily"`

**Note**: This downloads ~22GB. Ensure you have:
- Fast internet connection
- Sufficient disk space
- Time to wait

---

## Step 2: Install Extension

### 2.1 Load Extension
1. Navigate to:
   ```
   chrome://extensions
   ```
2. Toggle **"Developer mode"** (top right)
3. Click **"Load unpacked"**
4. Select the `airplane-mode-academy` folder
5. Extension appears in toolbar ✈️

### 2.2 Test It
1. Click extension icon
2. Should see "Checking AI availability..."
3. If successful: Activity cards appear
4. If error: Go back to Step 1

---

## Step 3: First Activity

### 3.1 Start Simple
1. Click **"Simple Description"** activity
2. See the sample image
3. Click **🎤 "Start Speaking"**
4. Allow microphone access (one-time prompt)

### 3.2 Speak
Say something like:
> "I see a park with trees and children playing on the grass."

### 3.3 Stop & Review
1. Click **"Stop Speaking"**
2. Wait for processing (5-10 seconds)
3. See your score and detailed feedback!

---

## Step 4: Explore Features

### 📊 Check Your Progress
- Click **Progress** tab
- View stats, badges, history

### 🎮 Try a Game
- Click **Games** tab
- Start with **"Speed Speak"**

### ⚙️ Customize Settings
- Click **Settings** tab
- Enable/disable auto-leveling
- Toggle sound effects

---

## 🆘 Common Issues

| Problem | Solution |
|---------|----------|
| "AI not available" | Re-check flags, restart Chrome, verify model downloaded |
| "Microphone denied" | Click extension icon again, allow permission |
| "No speech detected" | Speak louder, reduce background noise, speak 2-3 seconds |
| Extension crashes | Reload extension at `chrome://extensions` |

---

## 📝 Tips for Best Results

### Speaking Tips
- ✅ Speak clearly and at moderate pace
- ✅ Use complete sentences
- ✅ Speak for at least 3-5 seconds
- ✅ Reduce background noise
- ❌ Don't speak too fast
- ❌ Don't mumble

### Getting High Scores
- Use varied vocabulary
- Form complete, grammatically correct sentences
- Relate your response to the image
- Add descriptive details

### Level Up Faster
- Practice daily (build streak 🔥)
- Try different activity types
- Review feedback carefully
- Apply corrections in next attempt

---

## 🎯 Your First Week Goals

### Day 1-2: Beginner Activities
- [ ] Complete 3 activities
- [ ] Earn "First Words" badge
- [ ] Score above 70

### Day 3-4: Build Consistency
- [ ] Maintain 2-day streak
- [ ] Try all beginner activities
- [ ] Upload own image

### Day 5-6: Improve Scores
- [ ] Score 85+ on 3 activities
- [ ] Earn "On Fire" badge (5-day streak)
- [ ] Level up to Intermediate

### Day 7: Master & Play
- [ ] Try 2 games
- [ ] Review Progress tab
- [ ] Aim for "Perfect Score" badge (100/100)

---

## 📚 Next Steps

Once comfortable:
1. **Intermediate Activities**: More complex descriptions
2. **Advanced Activities**: Analysis and interpretation
3. **All Games**: Test different skills
4. **Custom Images**: Practice with personal photos

---

**Need Help?**
- Read full [README.md](README.md)
- Check [Troubleshooting section](README.md#troubleshooting)
- Open an issue on GitHub

---

**Ready to Learn? Click that extension icon and let's go! ✈️🎤**
