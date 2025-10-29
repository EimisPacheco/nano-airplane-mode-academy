# ✈️ Airplane Mode Academy

**Learn English offline with AI-powered voice and image activities!**

Airplane Mode Academy is a Chrome extension that uses Chrome's built-in AI APIs (Gemini Nano) to help students learn English through interactive activities and games—completely offline, no internet required!

## 🌟 Features

### 🎤 Dual Input Modes
- **Speak OR Type**: Choose how you want to answer - perfect for any learning style
- **Live Speech Recognition**: Speak directly to the app (no file storage)
- **Real-time Transcription**: AI converts your speech to text
- **Text Input**: Type your answers during quiet hours or for focused writing practice
- **Instant Feedback**: Get detailed grammar, pronunciation, and vocabulary suggestions

### 🖼️ Image-Based Activities
- **Pre-loaded Sample Images**: 15 curated images across 3 difficulty levels
- **Upload Your Own**: Use personal images for practice
- **AI Image Description**: AI analyzes images to provide context

### 📊 Adaptive Difficulty
- **3 Levels**: Beginner, Intermediate, Advanced
- **Auto-Adjustment**: Level changes based on performance (3 high/low scores)
- **Personalized**: Activities matched to your skill level

### 🎮 Educational Games (All with Dual Input - Speak OR Type!)
- **Speed Speak ⚡**: Name emoji objects as fast as possible (90+ emojis across 3 difficulty levels)
- **Grammar Detective 🔍**: Listen to AI-generated sentences with grammar errors, speak or type the correction
  - Uses **Prompt API** to generate unique grammar mistakes + **Proofreader API** to validate corrections
- **Story Relay 📖**: Build collaborative stories with AI - showcases **all three APIs working together**!
  - **Prompt API**: AI continues your story
  - **Proofreader API**: Checks grammar with detailed explanations
  - **Rewriter API**: Suggests vocabulary improvements
- **Mystery Voice 🤫**: Describe objects WITHOUT naming them, make AI guess using **Prompt API**
  - Includes **Proofreader API** grammar checking with scores
- **Pronunciation Challenge 🗣️**: Pronounce tricky words, get AI evaluation with audio playback

### 🏆 Gamification
- **Badges**: Earn achievements (First Words, On Fire, Perfect Score)
- **Streaks**: Track daily learning consistency
- **Progress Tracking**: See improvement over time
- **Detailed Stats**: Activities completed, average score, badges earned

### 🔒 Privacy-First
- **100% Offline**: Works in airplane mode
- **Local Processing**: All AI runs on your device (Gemini Nano)
- **Minimal Storage**: Only activity names and scores saved
- **No Cloud Sync**: Your data stays on your device

## 🛠️ Installation

### Prerequisites

1. **Chrome Version**: Chrome 127+ (Canary, Dev, or Beta recommended)
2. **Operating System**:
   - Windows 10/11
   - macOS 13+
   - Linux
   - ChromeOS
3. **Hardware**:
   - 22 GB free storage (for Gemini Nano model)
   - GPU with 4+ GB VRAM OR
   - CPU with 16 GB RAM (4+ cores)

### Enable Chrome AI APIs

Since Chrome AI is currently in origin trial, you need to enable it manually:

1. **Open Chrome Flags**:
   ```
   chrome://flags
   ```

2. **Enable the following flags**:
   - `#optimization-guide-on-device-model` → **Enabled**
   - `#prompt-api-for-gemini-nano` → **Enabled**
   - `#proofreader-api` → **Enabled (if available)**
   - `#rewriter-api` → **Enabled (if available)**

3. **Restart Chrome**

4. **Download Gemini Nano Model**:
   - Open DevTools (F12)
   - Go to Console
   - Run (following official documentation pattern):
     ```javascript
     // Check availability first
     const { available } = await LanguageModel.params();
     console.log('Available:', available);

     // If available is not 'no', create session
     if (available !== 'no') {
       await LanguageModel.create();
     }
     ```
   - Wait for model to download (this may take 10-30 minutes)
   - Check status again:
     ```javascript
     const { available } = await LanguageModel.params();
     ```
   - Should return `"readily"`

### Install the Extension

#### Method 1: Load Unpacked (Development)

1. Clone or download this repository
2. Open Chrome and navigate to:
   ```
   chrome://extensions
   ```
3. Enable **Developer mode** (toggle in top right)
4. Click **Load unpacked**
5. Select the `airplane-mode-academy` folder
6. The extension icon should appear in your toolbar

#### Method 2: Add Icons (Optional but Recommended)

The extension works without icons, but for better UX:

1. Create or download 3 PNG icons:
   - `icon16.png` (16x16 pixels)
   - `icon48.png` (48x48 pixels)
   - `icon128.png` (128x128 pixels)

2. Place them in:
   ```
   airplane-mode-academy/assets/images/icons/
   ```

3. Reload the extension in `chrome://extensions`

#### Method 3: Add Real Images (Optional)

Replace placeholder images with real ones:

1. Add 5 images per level (JPG or PNG):
   - **Beginner** (simple objects): `assets/images/beginner/1.jpg` to `5.jpg`
   - **Intermediate** (scenes): `assets/images/intermediate/1.jpg` to `5.jpg`
   - **Advanced** (complex/abstract): `assets/images/advanced/1.jpg` to `5.jpg`

2. Reload the extension

## 🚀 Usage

### 🌟 Multi-API Integration Showcase

**Story Relay** is our flagship game demonstrating all three Chrome AI APIs working together:

1. Student speaks or types a story continuation
2. **Proofreader API** analyzes grammar and provides detailed corrections with error types and explanations
3. **Rewriter API** suggests vocabulary improvements to make the writing more natural
4. **Prompt API** generates a creative continuation of the story
5. Student sees all feedback simultaneously: grammar score, corrections, vocabulary tips, and AI's next sentence

This seamless integration creates a complete learning experience that rivals expensive cloud-based tutors—entirely offline!

### Getting Started

1. **Click the extension icon** in your Chrome toolbar
2. **Check AI Status**: Wait for "AI availability check" to complete
3. **Start Learning!**

### Activities Tab (🏠 Home)

1. **Choose an Activity**:
   - Click any activity card (e.g., "Simple Description")

2. **View the Image**:
   - A sample image will appear
   - Optionally click "Upload Your Own Image"

3. **Choose Your Input Mode**:
   - **🎤 Speak**: Click "Start Speaking", speak clearly, click "Stop Speaking" when done
   - **⌨️ Type**: Switch to Type mode, enter your response in the text box, click "Submit"

4. **Review Feedback**:
   - **Score**: 0-100 points
   - **Transcription**: What you said
   - **Corrections**: Grammar/spelling errors with explanations
   - **Strengths**: What you did well
   - **Improvements**: Areas to work on
   - **Encouragement**: Motivational message

5. **Try Again or Next Activity**

### Games Tab (🎮 Games)

1. Select a game based on your level
2. Choose input mode: 🎤 Speak or ⌨️ Type (both work with all AI APIs!)
3. Follow game-specific instructions
4. Earn points for correct answers
5. See real-time AI feedback:
   - **Grammar Detective**: Grammar corrections with explanations, "Hear it" button after 3 attempts
   - **Story Relay**: Grammar score, vocabulary tips, and AI's story continuation
   - **Mystery Voice**: AI's guess, grammar feedback, and grammar score
6. Game scores count toward overall progress

### Progress Tab (📊 Progress)

- **Stats**: Total activities, average score, streak
- **Level Progress**: Progress toward next level (3 high scores needed)
- **Badges**: Achievements earned
- **History**: Recent activity scores

### Settings Tab (⚙️ Settings)

- **Sound Effects**: Toggle audio feedback
- **Automatic Level Adjustment**: Enable/disable auto-leveling
- **Reset Data**: Clear all progress (cannot be undone)

## 📚 Activity Types

### Beginner Level

| Activity | Description | Expected Output |
|----------|-------------|-----------------|
| Name That Thing | Identify objects in image | 5-10 words |
| Simple Description | Describe image in simple terms | 1-2 sentences |
| Colors & Shapes | Identify colors and shapes | 5-10 words |

### Intermediate Level

| Activity | Description | Expected Output |
|----------|-------------|-----------------|
| Scene Description | Describe scene in detail | 3-5 sentences |
| Story Time | Create story about image | 5-7 sentences |
| What Happens Next? | Predict future events | 3-5 sentences |

### Advanced Level

| Activity | Description | Expected Output | AI APIs Used |
|----------|-------------|-----------------|--------------|
| Mood Analysis | Analyze atmosphere/emotions an image evokes | 60+ words | Prompt API (multimodal) + Proofreader API |
| Cultural Context | Discuss cultural aspects | 70+ words | Prompt API (multimodal) + Proofreader API |
| Interpretation | Interpret meaning/symbolism | 7-10 sentences | Prompt API (multimodal) + Proofreader API |

## 🏅 Badges

| Badge | Icon | Requirement |
|-------|------|-------------|
| First Words | 🎤 | Complete first activity |
| On Fire | 🔥 | 5 day streak |
| Level Up | 📈 | Advance to next level |
| Perfect Score | 🏆 | Score 100/100 |
| Grammar Master | ✨ | 10 error-free activities |

## 🎯 Scoring System

Your score (0-100) is based on:

- **Grammar Correctness** (30 points): Fewer errors = higher score
- **Vocabulary Appropriateness** (25 points): Rich, varied vocabulary
- **Relevance to Context** (25 points): Matching image/prompt
- **Fluency & Coherence** (20 points): Natural, clear speech

### Level Adjustment

- **Level Up**: 3 consecutive scores ≥ 85
- **Level Down**: 3 consecutive scores < 60
- Can be disabled in Settings

## 🔧 Troubleshooting

### "Chrome AI not available"

**Solution**:
1. Verify Chrome version (127+)
2. Enable all required flags in `chrome://flags`
3. Restart Chrome
4. Download Gemini Nano model (see Installation)

### "Microphone access denied"

**Solution**:
1. Click the extension icon
2. Browser will prompt for microphone permission
3. Click "Allow"
4. Try recording again

### "No speech detected"

**Solutions**:
- Speak louder and clearer
- Check microphone is working (test in another app)
- Reduce background noise
- Speak for at least 2-3 seconds before stopping

### Extension shows errors

**Solution**:
1. Open `chrome://extensions`
2. Find "Airplane Mode Academy"
3. Click **"Reload"** button
4. If persists, remove and re-add extension

### Images not loading

**Solution**:
1. Verify images exist in `assets/images/[level]/` folders
2. Ensure images are valid JPG/PNG files
3. Reload extension

## 🤝 Contributing

This is an educational project. To contribute:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

### Recent Updates ✨

- ✅ **Dual Input Modes**: All games and activities now support both voice and typing
- ✅ **Three API Integration**: Story Relay showcases Prompt + Proofreader + Rewriter APIs working together
- ✅ **Grammar Detective AI Generation**: Uses Prompt API to create unique grammar exercises every time
- ✅ **Mystery Voice Guessing**: Prompt API guesses objects from student descriptions
- ✅ **Proofreader API Configuration**: Added proper language parameters (`outputLanguage`, `expectedInputLanguages`, `correctionExplanationLanguage`)
- ✅ **Dynamic "Hear It" Buttons**: Automatically added to feedback with proper event listeners
- ✅ **Grammar Feedback UI**: Shows corrections with error types, explanations, and grammar scores in all games

### Areas for Future Improvement

- [ ] Better audio silence detection
- [ ] More sophisticated pronunciation scoring with phoneme analysis
- [ ] Additional activity types (Reading comprehension, Writing practice)
- [ ] Multi-language support (Spanish, French, Mandarin)
- [ ] Export progress reports to PDF
- [ ] Teacher dashboard for tracking multiple students
- [ ] Conversation practice mode with full AI dialogue

## 📝 Technical Details

### Architecture

```
airplane-mode-academy/
├── manifest.json          # Extension configuration
├── popup.html            # Main UI
├── popup.js              # UI controller
├── background.js         # Service worker
├── css/
│   └── styles.css        # Gamified styling
├── js/
│   ├── storage.js        # chrome.storage wrapper
│   ├── ai-engine.js      # Chrome AI integration
│   ├── audio-capture.js  # MediaRecorder logic
│   ├── image-handler.js  # Image management
│   ├── activities.js     # Activity definitions
│   ├── games.js          # Game mechanics
│   └── scoring.js        # Scoring algorithm
└── assets/
    ├── images/           # Sample images
    └── sounds/           # Audio feedback (optional)
```

### Chrome APIs Used

Following official Chrome AI API documentation patterns:

- **chrome.storage.local**: Persistent data storage
- **MediaRecorder API**: Audio capture (for live recording)
- **Web Speech API**: Speech recognition and synthesis
- **Chrome Built-in AI APIs** (All three integrated!):
  - **Prompt API (`LanguageModel`) with Multimodal Support**: Image analysis, text evaluation, content generation
    - Pattern: `const { available } = await LanguageModel.params()`
    - Multimodal: `session.prompt([{role: 'user', content: [{type: 'text', value: prompt}, {type: 'image', value: blob}]}])`
    - Used in: All activities, Grammar Detective (content generation), Mystery Voice (guessing), Story Relay (story continuation)
    - Docs: https://developer.chrome.com/docs/ai/prompt-api
  - **Proofreader API**: Real-time grammar checking with detailed corrections and explanations
    - Pattern: `const availability = await Proofreader.availability()`
    - Configuration: `outputLanguage: 'en'`, `expectedInputLanguages: ['en-US']`, `correctionExplanationLanguage: 'en-US'`
    - Used in: Grammar Detective, Story Relay, Mystery Voice (all show grammar feedback in UI)
    - Docs: https://developer.chrome.com/docs/ai/proofreader-api
  - **Rewriter API**: Vocabulary improvement suggestions with context awareness
    - Pattern: `const availability = await Rewriter.availability()`
    - Configuration: `sharedContext`, `tone: 'as-is'`, `format: 'as-is'`, `length: 'as-is'`
    - Used in: Story Relay (shows vocabulary tips alongside grammar feedback)
    - Docs: https://developer.chrome.com/docs/ai/rewriter-api

### Data Storage

Only minimal data is stored in `chrome.storage.local`:

```javascript
{
  profile: { level, totalActivities, averageScore, streak },
  performance: { consecutiveHighScores, recentScores },
  activityHistory: [{ name, score, timestamp }],
  badges: ['first_words', 'on_fire'],
  settings: { soundEnabled, autoLevelUp }
}
```

**No audio or image data is stored**—processed on-the-fly and discarded.

## 📄 License

MIT License - Feel free to use, modify, and distribute.

## 🙏 Credits

- **Chrome AI Team**: For Gemini Nano and built-in AI APIs
- **Icon Design**: (Add attribution if using third-party icons)
- **Sample Images**: (Add attribution if using stock photos)

## 📞 Support

For issues or questions:
- Open an issue on GitHub
- Check `chrome://extensions` for error logs
- Verify Chrome AI flags are enabled

---

**Happy Learning! ✈️📚🎤**

*Learn English anywhere, anytime—even at 30,000 feet!*
