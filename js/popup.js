/**
 * Main Popup Controller
 * Orchestrates all UI interactions and component communication
 */

class PopupController {
  constructor() {
    this.currentTab = 'home';
    this.userData = null;
    this.currentActivity = null;
    this.isProcessing = false;
  }

  /**
   * Initialize the extension popup
   */
  async init() {
    try {
      // Initialize storage
      this.userData = await storage.init();

      // Check AI availability
      await this.checkAIAvailability();

      // Set up event listeners
      this.setupEventListeners();

      // Load initial UI state
      await this.loadHomeTab();
      await this.loadProgressTab();

      // Check for badges
      await this.checkBadges();

    } catch (error) {
      console.error('Initialization failed:', error);
      this.showError('Failed to initialize. Please refresh and try again.');
    }
  }

  /**
   * Check Chrome AI availability
   */
  async checkAIAvailability() {
    const statusEl = document.getElementById('aiStatus');
    const activitySection = document.getElementById('activitySection');

    try {
      const availability = await aiEngine.checkAvailability();

      if (availability.overall) {
        statusEl.style.display = 'none';
        activitySection.style.display = 'block';
        await aiEngine.initSession();
      } else {
        statusEl.innerHTML = `
          <div style="padding: 20px; text-align: left;">
            <h3 style="color: #FF6B6B; margin-bottom: 12px;">⚠️ Chrome AI Not Available</h3>
            <p style="font-size: 13px; margin-bottom: 8px;">This extension requires Chrome AI (Gemini Nano).</p>

            <div style="background: #FFF3E0; padding: 12px; border-radius: 6px; margin: 12px 0;">
              <strong>Quick Fix:</strong>
              <ol style="margin: 8px 0 0 20px; font-size: 12px;">
                <li>Use <strong>Chrome Canary</strong> or <strong>Chrome Dev</strong></li>
                <li>Go to <code>chrome://flags</code></li>
                <li>Enable: <strong>Prompt API for Gemini Nano</strong></li>
                <li>Enable: <strong>Optimization Guide On Device Model</strong></li>
                <li>Restart Chrome</li>
                <li>Download Gemini Nano model (22GB)</li>
              </ol>
            </div>

            <p style="font-size: 11px; color: #666;">
              📖 See <strong>SETUP_CHROME_AI.md</strong> for detailed instructions
            </p>

            <p style="font-size: 11px; color: #666; margin-top: 8px;">
              💡 <strong>Tip:</strong> Chrome AI is currently only in Canary/Dev, not stable Chrome
            </p>
          </div>
        `;
      }
    } catch (error) {
      statusEl.innerHTML = `
        <div style="padding: 20px; text-align: left;">
          <h3 style="color: #FF6B6B; margin-bottom: 12px;">❌ Error Checking AI</h3>
          <p style="font-size: 13px; color: #666;">${error.message}</p>

          <div style="background: #FFF3E0; padding: 12px; border-radius: 6px; margin: 12px 0; font-size: 12px;">
            <strong>Most likely causes:</strong>
            <ul style="margin: 8px 0 0 20px;">
              <li>Not using Chrome Canary or Chrome Dev</li>
              <li>Chrome AI flags not enabled</li>
              <li>Gemini Nano model not downloaded</li>
            </ul>
          </div>

          <p style="font-size: 11px; color: #666;">
            📖 See <strong>SETUP_CHROME_AI.md</strong> for help
          </p>
        </div>
      `;
    }
  }

  /**
   * Set up all event listeners
   */
  setupEventListeners() {
    // Tab navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
    });

    // Back buttons
    document.getElementById('backBtn')?.addEventListener('click', () => this.backToActivitySelection());
    document.getElementById('gameBackBtn')?.addEventListener('click', () => this.backToGamesSelection());

    // Input mode selector
    document.getElementById('speechModeBtn')?.addEventListener('click', () => this.switchInputMode('speech'));
    document.getElementById('typeModeBtn')?.addEventListener('click', () => this.switchInputMode('type'));

    // Recording
    document.getElementById('recordBtn')?.addEventListener('click', () => this.toggleRecording());

    // Text input
    document.getElementById('textInput')?.addEventListener('input', (e) => this.updateCharCount(e.target.value));
    document.getElementById('submitTextBtn')?.addEventListener('click', () => this.submitTextInput());

    // Image upload
    document.getElementById('uploadBtn')?.addEventListener('click', () => {
      document.getElementById('imageUpload').click();
    });

    document.getElementById('imageUpload')?.addEventListener('change', (e) => this.handleImageUpload(e));

    // Feedback actions
    document.getElementById('tryAgainBtn')?.addEventListener('click', () => this.tryAgain());
    document.getElementById('nextActivityBtn')?.addEventListener('click', () => this.nextActivity());

    // Settings - Level Selection
    document.getElementById('levelBeginner')?.addEventListener('change', () => this.changeLevel('beginner'));
    document.getElementById('levelIntermediate')?.addEventListener('change', () => this.changeLevel('intermediate'));
    document.getElementById('levelAdvanced')?.addEventListener('change', () => this.changeLevel('advanced'));

    // Settings - Other
    document.getElementById('soundEnabled')?.addEventListener('change', (e) => this.updateSetting('soundEnabled', e.target.checked));
    document.getElementById('autoLevelUp')?.addEventListener('change', (e) => this.updateSetting('autoLevelUp', e.target.checked));
    document.getElementById('clearStorageBtn')?.addEventListener('click', () => this.clearBrowserStorage());
    document.getElementById('resetDataBtn')?.addEventListener('click', () => this.resetData());

    // Audio transcription callback
    audioCapture.onTranscription(async (audioBlob) => {
      // Check if we're in a game or activity
      if (gamesManager.currentGame) {
        await this.processGameAudio(audioBlob);
      } else {
        await this.processAudio(audioBlob);
      }
    });
  }

  /**
   * Switch tabs
   */
  switchTab(tabName) {
    // Update button states
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    // Update content
    document.querySelectorAll('.tab-pane').forEach(pane => {
      pane.classList.toggle('active', pane.id === tabName);
    });

    this.currentTab = tabName;

    // Load tab content
    if (tabName === 'games') {
      this.loadGamesTab();
    } else if (tabName === 'progress') {
      this.loadProgressTab();
    } else if (tabName === 'settings') {
      this.loadSettingsTab();
    }
  }

  /**
   * Load Home Tab
   */
  async loadHomeTab() {
    const level = this.userData.profile.currentLevel;
    const activities = activitiesManager.getActivitiesByLevel(level);

    // Update level badge
    document.getElementById('levelBadge').textContent = level.charAt(0).toUpperCase() + level.slice(1);

    // Update streak
    document.getElementById('streakCount').textContent = this.userData.profile.streak;

    // Populate activities
    const grid = document.getElementById('activityGrid');
    grid.innerHTML = '';

    activities.forEach(activity => {
      const card = document.createElement('div');
      card.className = 'activity-card';
      card.innerHTML = `
        <h3>${activity.name}</h3>
        <p>${activity.description}</p>
      `;
      card.addEventListener('click', () => this.startActivity(activity));
      grid.appendChild(card);
    });
  }

  /**
   * Start an activity
   */
  async startActivity(activity) {
    try {
      this.currentActivity = await activitiesManager.prepareActivity(activity, this.userData.profile.currentLevel);

      // Show activity interface
      document.getElementById('activitySection').style.display = 'none';
      document.getElementById('activityInterface').style.display = 'block';

      // Set activity details
      document.getElementById('activityTitle').textContent = activity.name;
      document.getElementById('activityInstructions').textContent = activity.instructions;

      // Show image/emoji if required
      if (activity.requiresImage) {
        const imageContainer = document.getElementById('imageContainer');
        const imageEl = document.getElementById('activityImage');

        const currentImage = imageHandler.currentImage;
        if (currentImage) {
          imageContainer.style.display = 'block';

          // Handle emoji-based display
          if (currentImage.isEmoji) {
            imageEl.style.cssText = `
              font-size: 120px;
              text-align: center;
              padding: 40px;
              background: linear-gradient(135deg, #4A90E2 0%, #5B7FE8 100%);
              border-radius: 16px;
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 200px;
              box-shadow: 0 8px 16px rgba(0,0,0,0.1);
            `;
            imageEl.textContent = currentImage.emoji;
            // Remove src attribute for emoji display
            imageEl.removeAttribute('src');
          } else {
            // Handle actual image files (user uploads)
            imageEl.style.cssText = 'max-width: 100%; border-radius: 8px;';
            imageEl.src = currentImage.url;
            imageEl.textContent = '';
          }
        }
      }

      // Reset feedback section
      document.getElementById('feedbackSection').style.display = 'none';

    } catch (error) {
      console.error('Failed to start activity:', error);
      this.showError('Failed to start activity. Please try again.');
    }
  }

  /**
   * Toggle recording
   */
  async toggleRecording() {
    const recordBtn = document.getElementById('recordBtn');
    const indicator = document.getElementById('recordingIndicator');

    if (!audioCapture.isRecording) {
      try {
        // Check if microphone is available first
        const hasMic = await audioCapture.checkMicrophoneAvailability();
        if (!hasMic) {
          alert('No microphone detected. Please connect a microphone and try again.');
          return;
        }

        await audioCapture.startRecording();
        recordBtn.classList.add('recording');
        recordBtn.querySelector('.btn-text').textContent = 'Stop Speaking';
        indicator.style.display = 'flex';
      } catch (error) {
        console.error('Microphone error:', error);

        if (error.message === 'PERMISSION_NEEDED') {
          // Open permission request page
          const granted = await audioCapture.requestPermission();
          if (granted) {
            // Try again after permission granted
            this.toggleRecording();
          } else {
            alert('Microphone permission is required to use voice activities. Please grant permission and try again.');
          }
        } else {
          alert('Microphone access denied. Please allow microphone access in the permission page that will open.');
          await audioCapture.requestPermission();
        }
      }
    } else {
      audioCapture.stopRecording();
      recordBtn.classList.remove('recording');
      recordBtn.querySelector('.btn-text').textContent = 'Processing...';
      recordBtn.disabled = true;
      indicator.style.display = 'none';
    }
  }

  /**
   * Switch between speech and text input modes
   */
  switchInputMode(mode) {
    const speechBtn = document.getElementById('speechModeBtn');
    const typeBtn = document.getElementById('typeModeBtn');
    const speechContainer = document.getElementById('speechInputContainer');
    const textContainer = document.getElementById('textInputContainer');

    if (mode === 'speech') {
      speechBtn.classList.add('active');
      typeBtn.classList.remove('active');
      speechContainer.style.display = 'block';
      textContainer.style.display = 'none';
    } else {
      speechBtn.classList.remove('active');
      typeBtn.classList.add('active');
      speechContainer.style.display = 'none';
      textContainer.style.display = 'block';
      // Focus on textarea
      document.getElementById('textInput').focus();
    }
  }

  /**
   * Update character count for text input
   */
  updateCharCount(text) {
    document.getElementById('charCount').textContent = text.length;
  }

  /**
   * Submit text input for processing
   */
  async submitTextInput() {
    const textInput = document.getElementById('textInput');
    const text = textInput.value.trim();

    if (!text) {
      alert('Please type your description first!');
      return;
    }

    // Disable submit button
    const submitBtn = document.getElementById('submitTextBtn');
    submitBtn.disabled = true;
    submitBtn.querySelector('span').textContent = '⏳ Processing...';

    try {
      // Process the text directly (same flow as audio)
      await this.processText(text);

      // Clear the input
      textInput.value = '';
      this.updateCharCount('');
    } catch (error) {
      console.error('Text processing failed:', error);
      alert('Failed to process your text. Please try again.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.querySelector('span').textContent = '✓ Submit';
    }
  }

  /**
   * Process text input (same as audio processing but without transcription step)
   */
  async processText(text) {
    console.log('📝 [Popup] processText called');
    console.log('📝 [Popup] Text:', text);

    if (this.isProcessing) {
      console.warn('⚠️ [Popup] Already processing, skipping...');
      return;
    }
    this.isProcessing = true;

    try {
      // Validate text
      if (!text || text.trim().length === 0) {
        throw new Error('No text provided. Please type something.');
      }

      // Compare with image description (if activity has image)
      let imageComparison = null;
      if (this.currentActivity.requiresImage && imageHandler.currentImage) {
        console.log('📝 [Popup] Step 1: Comparing with AI image description...');
        imageComparison = await aiEngine.compareWithImageDescription(
          text,
          imageHandler.currentImage.url,
          this.userData.profile.currentLevel
        );
        console.log('📝 [Popup] Image comparison:', imageComparison);
      }

      // Proofread
      console.log('📝 [Popup] Step 2: Proofreading...');
      const corrections = await aiEngine.proofread(text);
      console.log('📝 [Popup] Corrections found:', corrections);

      // Get AI evaluation (with image comparison context)
      console.log('📝 [Popup] Step 3: Getting AI evaluation...');
      const context = activitiesManager.getActivityContext();
      const aiEvaluation = await aiEngine.evaluateResponse(
        text,
        context,
        this.userData.profile.currentLevel,
        imageComparison
      );
      console.log('📝 [Popup] AI Evaluation:', aiEvaluation);

      // Calculate score
      console.log('📝 [Popup] Step 4: Calculating score...');
      const score = await scoringEngine.calculateScore(
        text,
        corrections,
        aiEvaluation,
        this.userData.profile.currentLevel
      );
      console.log('📝 [Popup] Score calculated:', score);

      // Generate detailed feedback
      console.log('📝 [Popup] Step 5: Generating feedback...');
      const feedback = await scoringEngine.generateFeedback(
        text,
        corrections,
        aiEvaluation,
        score,
        this.userData.profile.currentLevel,
        imageComparison
      );
      console.log('📝 [Popup] Feedback generated:', feedback);

      // Display feedback
      console.log('📝 [Popup] Step 6: Displaying feedback...');
      this.displayFeedback(feedback);

      // Speak encouragement using Web Speech API
      console.log('📝 [Popup] Step 7: Speaking encouragement...');
      await this.speakFeedback(feedback);

      // Save activity
      await storage.saveActivity(this.currentActivity.name, score);

      // Check for level adjustment
      await this.checkLevelAdjustment();

      // Check for new badges
      await this.checkBadges();

    } catch (error) {
      console.error('Text processing failed:', error);
      this.showError(error.message || 'Failed to process text. Please try again.');
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Process audio transcription and generate feedback
   * @param {string} transcription - The transcribed text from Prompt API
   */
  async processAudio(transcription) {
    console.log('📝 [Popup] processAudio called');
    console.log('📝 [Popup] Transcription:', transcription);

    if (this.isProcessing) {
      console.warn('⚠️ [Popup] Already processing, skipping...');
      return;
    }
    this.isProcessing = true;

    try {
      // 1. Validate transcription
      console.log('📝 [Popup] Step 1: Validating transcription...');
      console.log('📝 [Popup] Transcription result:', transcription);

      if (!transcription || transcription.trim().length === 0) {
        throw new Error('No speech detected. Please try again.');
      }

      // 2. Compare with image description (if activity has image)
      let imageComparison = null;
      if (this.currentActivity.requiresImage && imageHandler.currentImage) {
        console.log('📝 [Popup] Step 2a: Comparing with AI image description...');
        imageComparison = await aiEngine.compareWithImageDescription(
          transcription,
          imageHandler.currentImage.url,
          this.userData.profile.currentLevel
        );
        console.log('📝 [Popup] Image comparison:', imageComparison);
      }

      // 3. Proofread
      console.log('📝 [Popup] Step 2: Proofreading...');
      const corrections = await aiEngine.proofread(transcription);
      console.log('📝 [Popup] Corrections found:', corrections);

      // 4. Get AI evaluation (with image comparison context)
      console.log('📝 [Popup] Step 3: Getting AI evaluation...');
      const context = activitiesManager.getActivityContext();
      console.log('📝 [Popup] Activity context:', context);
      const aiEvaluation = await aiEngine.evaluateResponse(
        transcription,
        context,
        this.userData.profile.currentLevel,
        imageComparison
      );
      console.log('📝 [Popup] AI Evaluation:', aiEvaluation);

      // 5. Calculate score
      console.log('📝 [Popup] Step 4: Calculating score...');
      const score = await scoringEngine.calculateScore(
        transcription,
        corrections,
        aiEvaluation,
        this.userData.profile.currentLevel
      );
      console.log('📝 [Popup] Score calculated:', score);

      // 6. Generate detailed feedback
      console.log('📝 [Popup] Step 5: Generating feedback...');
      const feedback = await scoringEngine.generateFeedback(
        transcription,
        corrections,
        aiEvaluation,
        score,
        this.userData.profile.currentLevel,
        imageComparison
      );
      console.log('📝 [Popup] Feedback generated:', feedback);

      // 7. Display feedback
      console.log('📝 [Popup] Step 6: Displaying feedback...');
      this.displayFeedback(feedback);

      // 8. Speak encouragement using Web Speech API
      console.log('📝 [Popup] Step 7: Speaking encouragement...');
      await this.speakFeedback(feedback);

      // 9. Save activity
      await storage.saveActivity(this.currentActivity.name, score);

      // 10. Check for level adjustment
      await this.checkLevelAdjustment();

      // 11. Check for new badges
      await this.checkBadges();

      // Re-enable record button
      const recordBtn = document.getElementById('recordBtn');
      recordBtn.disabled = false;
      recordBtn.querySelector('.btn-text').textContent = 'Start Speaking';

    } catch (error) {
      console.error('Audio processing failed:', error);
      this.showError(error.message || 'Failed to process audio. Please try again.');

      const recordBtn = document.getElementById('recordBtn');
      recordBtn.disabled = false;
      recordBtn.querySelector('.btn-text').textContent = 'Start Speaking';
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Speak feedback using Web Speech API (always encouraging!)
   * @param {Object} feedback - The feedback object
   */
  async speakFeedback(feedback) {
    try {
      // Check if sound is enabled
      const settings = await storage.get('settings');
      if (!settings || !settings.soundEnabled) {
        console.log('🔊 [Popup] Sound disabled in settings');
        return;
      }

      // Create an encouraging message based on score
      let spokenMessage = '';

      if (feedback.score >= 90) {
        spokenMessage = `Wow! Amazing work! You scored ${feedback.score} out of 100! ${feedback.encouragement}`;
      } else if (feedback.score >= 75) {
        spokenMessage = `Great job! You scored ${feedback.score} out of 100! ${feedback.encouragement}`;
      } else if (feedback.score >= 60) {
        spokenMessage = `Good effort! You scored ${feedback.score}. ${feedback.encouragement}`;
      } else {
        spokenMessage = `You scored ${feedback.score}. Don't worry! ${feedback.encouragement}`;
      }

      console.log('🔊 [Popup] Speaking:', spokenMessage);
      await aiEngine.speak(spokenMessage, {
        rate: 0.9,
        pitch: 1.1,
        volume: 1.0
      });

    } catch (error) {
      console.error('Failed to speak feedback:', error);
      // Don't throw - speaking is optional
    }
  }

  /**
   * Display detailed feedback
   */
  displayFeedback(feedback) {
    console.log('📊 [Popup] Displaying feedback:', feedback);
    const feedbackSection = document.getElementById('feedbackSection');

    // Show score with animation
    document.getElementById('scoreValue').textContent = feedback.score;

    // Transcription
    document.getElementById('transcriptionText').textContent = feedback.transcription;

    // Corrections (Proofreader API results)
    const correctionsBox = document.getElementById('correctionsBox');
    const correctionsList = document.getElementById('correctionsList');
    if (feedback.corrections.length > 0) {
      correctionsBox.style.display = 'block';
      correctionsList.innerHTML = feedback.corrections.map(c => `
        <li>
          <span class="error">${c.error}</span> →
          <span class="correction">${c.correction}</span>
          ${c.type ? `<span style="background: #FFA726; color: white; padding: 2px 6px; border-radius: 3px; font-size: 10px; margin-left: 8px;">${c.type}</span>` : ''}
          <br><small style="color: #666;">${c.explanation || 'Grammar correction'}</small>
        </li>
      `).join('');
    } else {
      correctionsBox.style.display = 'none';
    }

    // Vocabulary Suggestions (Rewriter API results)
    const vocabularyBox = document.getElementById('vocabularyBox');
    const vocabularyContent = document.getElementById('vocabularyContent');
    if (feedback.vocabularySuggestions && feedback.vocabularySuggestions.length > 0) {
      console.log('📚 [Popup] Displaying vocabulary suggestions:', feedback.vocabularySuggestions);
      vocabularyBox.style.display = 'block';
      vocabularyContent.innerHTML = `
        <div style="background: #E3F2FD; padding: 12px; border-radius: 6px; margin-bottom: 8px;">
          <strong style="color: #1976D2;">Original:</strong>
          <p style="margin: 4px 0; color: #555;">${feedback.transcription}</p>
        </div>
        <div style="background: #E8F5E9; padding: 12px; border-radius: 6px;">
          <strong style="color: #388E3C;">Improved Version:</strong>
          <p style="margin: 4px 0; color: #555;">${feedback.vocabularySuggestions[0]}</p>
        </div>
        <small style="color: #666; display: block; margin-top: 8px;">💡 This version uses more natural vocabulary while maintaining your original meaning.</small>
      `;
    } else {
      console.log('📚 [Popup] No vocabulary suggestions to display');
      vocabularyBox.style.display = 'none';
    }

    // Strengths
    document.getElementById('strengthsList').innerHTML = feedback.strengths.map(s => `<li>${s}</li>`).join('');

    // Improvements
    document.getElementById('improvementsList').innerHTML = feedback.improvements.map(i => `<li>${i}</li>`).join('');

    // Encouragement
    document.getElementById('encouragementText').textContent = feedback.encouragement;

    // Show feedback section
    feedbackSection.style.display = 'block';

    // Scroll to feedback
    feedbackSection.scrollIntoView({ behavior: 'smooth' });
  }

  /**
   * Check if level should be adjusted
   */
  async checkLevelAdjustment() {
    const settings = this.userData.settings;
    if (!settings.autoLevelUp) return;

    const performance = await storage.get('performance');
    const adjustment = scoringEngine.shouldAdjustLevel(performance);

    if (adjustment !== 'stay') {
      const currentLevel = this.userData.profile.currentLevel;
      const newLevel = scoringEngine.getNextLevel(currentLevel, adjustment);

      if (newLevel !== currentLevel) {
        await storage.updateLevel(newLevel);
        this.userData.profile.currentLevel = newLevel;

        // Show notification
        this.showNotification(`🎉 Level ${adjustment === 'up' ? 'Up' : 'Down'}! You're now at ${newLevel} level!`);

        // Award badge
        if (adjustment === 'up') {
          await storage.awardBadge('level_up');
        }

        // Reload activities
        await this.loadHomeTab();
      }
    }
  }

  /**
   * Check for new badges
   */
  async checkBadges() {
    const profile = this.userData.profile;
    const badges = await storage.get('badges') || [];

    // First activity
    if (profile.totalActivities === 1 && !badges.includes('first_words')) {
      await storage.awardBadge('first_words');
      this.showNotification('🎤 Badge Unlocked: First Words!');
    }

    // Perfect score
    if (scoringEngine.lastScore === 100 && !badges.includes('perfect_score')) {
      await storage.awardBadge('perfect_score');
      this.showNotification('🏆 Badge Unlocked: Perfect Score!');
    }

    // Streak
    if (profile.streak >= 5 && !badges.includes('on_fire')) {
      await storage.awardBadge('on_fire');
      this.showNotification('🔥 Badge Unlocked: On Fire!');
    }
  }

  /**
   * Handle image upload
   */
  async handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const image = await imageHandler.handleImageUpload(file);
      document.getElementById('activityImage').src = image.url;
    } catch (error) {
      this.showError(error.message);
    }
  }

  /**
   * Try again (same activity)
   */
  tryAgain() {
    document.getElementById('feedbackSection').style.display = 'none';
    document.getElementById('recordBtn').querySelector('.btn-text').textContent = 'Start Speaking';
  }

  /**
   * Next activity
   */
  async nextActivity() {
    const nextActivity = activitiesManager.getNextActivity(this.userData.profile.currentLevel);
    await this.startActivity(nextActivity);
  }

  /**
   * Back to activity selection
   */
  backToActivitySelection() {
    document.getElementById('activityInterface').style.display = 'none';
    document.getElementById('activitySection').style.display = 'block';
    imageHandler.cleanup();
  }

  /**
   * Load Games Tab
   */
  loadGamesTab() {
    const level = this.userData.profile.currentLevel;
    const games = gamesManager.getGamesForLevel(level);

    const grid = document.getElementById('gamesGrid');
    grid.innerHTML = '';

    games.forEach(game => {
      const card = document.createElement('div');
      card.className = 'game-card';
      card.innerHTML = `
        <div class="game-icon">${game.icon}</div>
        <h3>${game.name}</h3>
        <p>${game.description}</p>
      `;
      card.addEventListener('click', () => this.startGame(game));
      grid.appendChild(card);
    });
  }

  /**
   * Start a game
   */
  async startGame(game) {
    try {
      // Hide games grid, show game interface
      document.getElementById('gamesGrid').style.display = 'none';
      const gameInterface = document.getElementById('gameInterface');
      gameInterface.style.display = 'block';

      // Set game title
      document.getElementById('gameTitle').textContent = game.name + ' ' + game.icon;

      // Initialize game
      const gameData = await gamesManager.startGame(game.id, this.userData.profile.currentLevel);

      // Render game UI based on game type
      this.renderGameUI(game.id, gameData);

    } catch (error) {
      console.error('Failed to start game:', error);
      this.showError('Failed to start game. Please try again.');
      this.backToGamesSelection();
    }
  }

  /**
   * Render game UI
   */
  renderGameUI(gameId, gameData) {
    const gameContent = document.getElementById('gameContent');

    switch (gameId) {
      case 'speed-speak':
        this.renderSpeedSpeak(gameContent, gameData);
        break;
      case 'grammar-detective':
        this.renderGrammarDetective(gameContent, gameData);
        break;
      case 'story-relay':
        this.renderStoryRelay(gameContent, gameData);
        break;
      case 'mystery-voice':
        this.renderMysteryVoice(gameContent, gameData);
        break;
      case 'pronunciation-challenge':
        this.renderPronunciationChallenge(gameContent, gameData);
        break;
    }
  }

  /**
   * Render Speed Speak game
   */
  renderSpeedSpeak(container, gameData) {
    container.innerHTML = `
      <div class="game-stats">
        <div class="stat">Score: <strong id="gameScore">${gameData.state.score}</strong></div>
        <div class="stat">Time: <strong id="gameTime" style="color: ${gameData.state.timeRemaining <= 10 ? '#FF6B6B' : '#4A90E2'}">${gameData.state.timeRemaining}s</strong></div>
        <div class="stat">Correct: <strong id="gameCorrect">${gameData.state.correctAnswers}</strong>/${gameData.state.totalAttempts}</div>
      </div>

      <div class="game-image-container" style="margin: 20px 0;">
        <div id="gameImage" style="font-size: 120px; text-align: center; padding: 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 16px; display: flex; align-items: center; justify-content: center; min-height: 200px; box-shadow: 0 8px 16px rgba(0,0,0,0.1);">
          <!-- Emoji will be loaded here -->
        </div>
      </div>

      <div class="game-instructions">
        <p>${gameData.instructions}</p>
        <p style="font-size: 14px; color: #666; margin-top: 8px;">Say the name of this object!</p>
      </div>

      <div class="audio-controls">
        <button class="record-btn" id="gameRecordBtn">
          <span class="mic-icon">🎤</span>
          <span class="btn-text">Speak Now!</span>
        </button>
      </div>

      <div id="gameFeedback" style="margin-top: 16px; text-align: center;"></div>
    `;

    // Load first image
    this.loadSpeedSpeakImage();

    // Start the timer
    gamesManager.startSpeedSpeakTimer(
      // onTick callback
      (timeRemaining) => {
        const timeEl = document.getElementById('gameTime');
        if (timeEl) {
          timeEl.textContent = timeRemaining + 's';
          timeEl.style.color = timeRemaining <= 10 ? '#FF6B6B' : '#4A90E2';
        }
      },
      // onComplete callback
      () => {
        const feedbackDiv = document.getElementById('gameFeedback');
        const recordBtn = document.getElementById('gameRecordBtn');

        if (feedbackDiv) {
          const stats = gamesManager.gameState;
          const accuracy = stats.totalAttempts > 0
            ? Math.round((stats.correctAnswers / stats.totalAttempts) * 100)
            : 0;

          feedbackDiv.innerHTML = `
            <div style="background: #FFF3E0; padding: 20px; border-radius: 8px; border-left: 4px solid #FFA726;">
              <h3 style="color: #F57C00; margin-bottom: 12px;">⏰ Time's Up!</h3>
              <div style="font-size: 24px; font-weight: bold; color: #4A90E2; margin: 12px 0;">
                Final Score: ${stats.score}
              </div>
              <div style="font-size: 14px; color: #666;">
                <p>✓ Correct answers: ${stats.correctAnswers}</p>
                <p>📊 Total attempts: ${stats.totalAttempts}</p>
                <p>🎯 Accuracy: ${accuracy}%</p>
              </div>
            </div>
          `;
        }

        if (recordBtn) {
          recordBtn.disabled = true;
          recordBtn.querySelector('.btn-text').textContent = 'Game Over';
        }
      }
    );

    // Setup game recording
    const recordBtn = document.getElementById('gameRecordBtn');
    recordBtn.addEventListener('click', () => this.handleGameRecording('speed-speak'));
  }

  /**
   * Render Grammar Detective game
   */
  renderGrammarDetective(container, gameData) {
    container.innerHTML = `
      <div class="game-stats">
        <div class="stat">Score: <strong id="gameScore">${gameData.state.score}</strong></div>
        <div class="stat">Attempts: <strong id="gameAttempts">${gameData.state.attempts}</strong></div>
      </div>

      <div class="game-instructions">
        <p>${gameData.instructions}</p>
      </div>

      <div class="incorrect-sentence-box">
        <h3>❌ Incorrect Sentence:</h3>
        <p class="incorrect-sentence">"${gameData.state.incorrectSentence}"</p>
        <button id="hearSentenceBtn" style="margin-top: 8px; padding: 8px 16px; background: #4CAF50; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 14px;">
          🔊 Hear it
        </button>
      </div>

      <!-- Input Mode Selector -->
      <div class="input-mode-selector" style="margin: 16px 0;">
        <button class="mode-btn active" id="gameSpeechModeBtn" data-mode="speech">
          🎤 Speak
        </button>
        <button class="mode-btn" id="gameTypeModeBtn" data-mode="type">
          ⌨️ Type
        </button>
      </div>

      <!-- Speech Input (Default) -->
      <div id="gameSpeechInput">
        <div class="game-hint">
          <p>💡 Find the error and say the correct sentence!</p>
        </div>

        <div class="audio-controls">
          <button class="record-btn" id="gameRecordBtn">
            <span class="mic-icon">🎤</span>
            <span class="btn-text">Say Correction</span>
          </button>
        </div>
      </div>

      <!-- Text Input (Alternative) -->
      <div id="gameTextInput" style="display: none;">
        <div class="game-hint">
          <p>⌨️ Type the corrected sentence below:</p>
        </div>

        <div class="text-input-wrapper">
          <textarea
            id="gameTextArea"
            placeholder="Type the correct sentence here..."
            rows="3"
            maxlength="200"
            style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px; font-family: inherit; font-size: 14px;"
          ></textarea>
          <div class="text-input-info" style="text-align: right; font-size: 12px; color: #666; margin-top: 4px;">
            <span id="gameCharCount">0</span>/200 characters
          </div>
          <button class="submit-btn" id="gameSubmitTextBtn" style="width: 100%; margin-top: 8px; padding: 12px; background: linear-gradient(135deg, #4A90E2 0%, #5B7FE8 100%); color: white; border: none; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer;">
            <span>✓ Submit</span>
          </button>
        </div>
      </div>

      <div id="gameFeedback" style="margin-top: 16px;"></div>
    `;

    // Setup mode switcher
    document.getElementById('gameSpeechModeBtn')?.addEventListener('click', () => this.switchGameInputMode('speech'));
    document.getElementById('gameTypeModeBtn')?.addEventListener('click', () => this.switchGameInputMode('type'));

    // Setup speech recording
    const recordBtn = document.getElementById('gameRecordBtn');
    recordBtn?.addEventListener('click', () => this.handleGameRecording('grammar-detective'));

    // Setup text submission
    const submitBtn = document.getElementById('gameSubmitTextBtn');
    submitBtn?.addEventListener('click', () => this.handleGameTextSubmit('grammar-detective'));

    // Character counter
    const textArea = document.getElementById('gameTextArea');
    textArea?.addEventListener('input', (e) => {
      const charCount = document.getElementById('gameCharCount');
      if (charCount) charCount.textContent = e.target.value.length;
    });

    // Hear sentence button
    const hearBtn = document.getElementById('hearSentenceBtn');
    hearBtn?.addEventListener('click', async () => {
      hearBtn.disabled = true;
      hearBtn.textContent = '🔊 Speaking...';
      await aiEngine.speak(gameData.state.incorrectSentence, { rate: 0.8 });
      hearBtn.disabled = false;
      hearBtn.textContent = '🔊 Hear it';
    });
  }

  /**
   * Render Story Relay game
   */
  renderStoryRelay(container, gameData) {
    container.innerHTML = `
      <div class="game-stats">
        <div class="stat">Round: <strong id="gameRound">${gameData.state.round}/${gameData.state.maxRounds}</strong></div>
        <div class="stat">Score: <strong id="gameScore">${gameData.state.score}</strong></div>
      </div>

      <div class="game-instructions">
        <p>${gameData.instructions}</p>
      </div>

      <div class="story-container">
        <h3>📖 Story So Far:</h3>
        <div id="storyText" class="story-text" style="max-height: 200px; overflow-y: auto; background: #f9f9f9; padding: 12px; border-radius: 8px; margin: 12px 0;">
          ${gameData.state.story.map(line => `<p style="margin: 8px 0;">${line}</p>`).join('')}
        </div>
      </div>

      <!-- Input Mode Selector -->
      <div class="input-mode-selector" style="margin: 16px 0;">
        <button class="mode-btn active" id="gameSpeechModeBtn" data-mode="speech">
          🎤 Speak
        </button>
        <button class="mode-btn" id="gameTypeModeBtn" data-mode="type">
          ⌨️ Type
        </button>
      </div>

      <!-- Speech Input (Default) -->
      <div id="gameSpeechInput">
        <div class="game-hint">
          <p>💡 Your turn! Add one sentence to continue the story.</p>
        </div>

        <div class="audio-controls">
          <button class="record-btn" id="gameRecordBtn">
            <span class="mic-icon">🎤</span>
            <span class="btn-text">Continue Story</span>
          </button>
        </div>
      </div>

      <!-- Text Input (Alternative) -->
      <div id="gameTextInput" style="display: none;">
        <div class="game-hint">
          <p>⌨️ Type your sentence to continue the story:</p>
        </div>

        <div class="text-input-wrapper">
          <textarea
            id="gameTextArea"
            placeholder="Type your continuation..."
            rows="3"
            maxlength="300"
            style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px; font-family: inherit; font-size: 14px;"
          ></textarea>
          <div class="text-input-info" style="text-align: right; font-size: 12px; color: #666; margin-top: 4px;">
            <span id="gameCharCount">0</span>/300 characters
          </div>
          <button class="submit-btn" id="gameSubmitTextBtn" style="width: 100%; margin-top: 8px; padding: 12px; background: linear-gradient(135deg, #4A90E2 0%, #5B7FE8 100%); color: white; border: none; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer;">
            <span>✓ Submit</span>
          </button>
        </div>
      </div>

      <div id="gameFeedback" style="margin-top: 16px;"></div>
    `;

    // Setup mode switcher
    document.getElementById('gameSpeechModeBtn')?.addEventListener('click', () => this.switchGameInputMode('speech'));
    document.getElementById('gameTypeModeBtn')?.addEventListener('click', () => this.switchGameInputMode('type'));

    // Setup speech recording
    const recordBtn = document.getElementById('gameRecordBtn');
    recordBtn?.addEventListener('click', () => this.handleGameRecording('story-relay'));

    // Setup text submission
    const submitBtn = document.getElementById('gameSubmitTextBtn');
    submitBtn?.addEventListener('click', () => this.handleGameTextSubmit('story-relay'));

    // Character counter
    const textArea = document.getElementById('gameTextArea');
    textArea?.addEventListener('input', (e) => {
      const charCount = document.getElementById('gameCharCount');
      if (charCount) charCount.textContent = e.target.value.length;
    });
  }

  /**
   * Render Mystery Voice game
   */
  renderMysteryVoice(container, gameData) {
    container.innerHTML = `
      <div class="game-stats">
        <div class="stat">Score: <strong id="gameScore">${gameData.state.score}</strong></div>
        <div class="stat">Hints: <strong id="gameHints">${gameData.state.hintsUsed}</strong></div>
      </div>

      <div class="game-instructions">
        <p>${gameData.instructions}</p>
      </div>

      <div class="game-image-container" style="margin: 20px 0;">
        <div id="gameImage" style="font-size: 120px; text-align: center; padding: 40px; background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); border-radius: 16px; display: flex; align-items: center; justify-content: center; min-height: 200px; box-shadow: 0 8px 16px rgba(0,0,0,0.1);">
          <!-- Emoji will be loaded here -->
        </div>
      </div>

      <!-- Input Mode Selector -->
      <div class="input-mode-selector" style="margin: 16px 0;">
        <button class="mode-btn active" id="gameSpeechModeBtn" data-mode="speech">
          🎤 Speak
        </button>
        <button class="mode-btn" id="gameTypeModeBtn" data-mode="type">
          ⌨️ Type
        </button>
      </div>

      <!-- Speech Input (Default) -->
      <div id="gameSpeechInput">
        <div class="game-hint">
          <p>🎭 Describe this WITHOUT saying what it is!</p>
        </div>

        <div class="audio-controls">
          <button class="record-btn" id="gameRecordBtn">
            <span class="mic-icon">🎤</span>
            <span class="btn-text">Describe It</span>
          </button>
        </div>
      </div>

      <!-- Text Input (Alternative) -->
      <div id="gameTextInput" style="display: none;">
        <div class="game-hint">
          <p>⌨️ Type your description (without naming it!):</p>
        </div>

        <div class="text-input-wrapper">
          <textarea
            id="gameTextArea"
            placeholder="Describe what you see without naming the object..."
            rows="4"
            maxlength="500"
            style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px; font-family: inherit; font-size: 14px;"
          ></textarea>
          <div class="text-input-info" style="text-align: right; font-size: 12px; color: #666; margin-top: 4px;">
            <span id="gameCharCount">0</span>/500 characters
          </div>
          <button class="submit-btn" id="gameSubmitTextBtn" style="width: 100%; margin-top: 8px; padding: 12px; background: linear-gradient(135deg, #4A90E2 0%, #5B7FE8 100%); color: white; border: none; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer;">
            <span>✓ Submit</span>
          </button>
        </div>
      </div>

      <div id="gameFeedback" style="margin-top: 16px;"></div>
    `;

    // Load mystery image
    this.loadMysteryImage();

    // Setup mode switcher
    document.getElementById('gameSpeechModeBtn')?.addEventListener('click', () => this.switchGameInputMode('speech'));
    document.getElementById('gameTypeModeBtn')?.addEventListener('click', () => this.switchGameInputMode('type'));

    // Setup speech recording
    const recordBtn = document.getElementById('gameRecordBtn');
    recordBtn?.addEventListener('click', () => this.handleGameRecording('mystery-voice'));

    // Setup text submission
    const submitBtn = document.getElementById('gameSubmitTextBtn');
    submitBtn?.addEventListener('click', () => this.handleGameTextSubmit('mystery-voice'));

    // Character counter
    const textArea = document.getElementById('gameTextArea');
    textArea?.addEventListener('input', (e) => {
      const charCount = document.getElementById('gameCharCount');
      if (charCount) charCount.textContent = e.target.value.length;
    });
  }

  /**
   * Render Pronunciation Challenge game
   */
  renderPronunciationChallenge(container, gameData) {
    const currentWord = gameData.state.words[gameData.state.currentWordIndex];

    container.innerHTML = `
      <div class="game-stats">
        <div class="stat">Word: <strong id="gameWordNum">${gameData.state.currentWordIndex + 1}/${gameData.state.words.length}</strong></div>
        <div class="stat">Total Score: <strong id="gameTotalScore">${gameData.state.totalScore}</strong></div>
      </div>

      <div class="game-instructions">
        <p>${gameData.instructions}</p>
      </div>

      <div class="pronunciation-word">
        <h2 id="currentWord">${currentWord}</h2>
        <p class="word-help">Say this word clearly</p>
      </div>

      <div class="audio-controls">
        <button class="record-btn" id="gameRecordBtn">
          <span class="mic-icon">🎤</span>
          <span class="btn-text">Pronounce</span>
        </button>
      </div>

      <div id="gameFeedback" style="margin-top: 16px;"></div>
    `;

    const recordBtn = document.getElementById('gameRecordBtn');
    recordBtn.addEventListener('click', () => this.handleGameRecording('pronunciation-challenge'));
  }

  /**
   * Handle game recording
   */
  async handleGameRecording(gameId) {
    const recordBtn = document.getElementById('gameRecordBtn');

    if (!audioCapture.isRecording) {
      try {
        // Check if microphone is available first
        const hasMic = await audioCapture.checkMicrophoneAvailability();
        if (!hasMic) {
          alert('No microphone detected. Please connect a microphone and try again.');
          return;
        }

        await audioCapture.startRecording();
        recordBtn.classList.add('recording');
        recordBtn.querySelector('.btn-text').textContent = 'Stop';
      } catch (error) {
        console.error('Microphone error:', error);

        if (error.message === 'PERMISSION_NEEDED') {
          // Open permission request page
          const granted = await audioCapture.requestPermission();
          if (granted) {
            // Try again after permission granted
            this.handleGameRecording(gameId);
          } else {
            alert('Microphone permission is required to play this game. Please grant permission and try again.');
          }
        } else {
          alert('Microphone access denied. Please allow microphone access in the permission page that will open.');
          await audioCapture.requestPermission();
        }
      }
    } else {
      audioCapture.stopRecording();
      recordBtn.classList.remove('recording');
      recordBtn.querySelector('.btn-text').textContent = 'Processing...';
      recordBtn.disabled = true;
    }
  }

  /**
   * Process game audio
   */
  async processGameAudio(transcription) {
    console.log('🎮 [Popup] processGameAudio called');
    console.log('🎮 [Popup] Transcription:', transcription);

    try {
      // Validate transcription
      if (!transcription || transcription.trim().length === 0) {
        throw new Error('No speech detected');
      }

      // Process answer based on current game
      const result = await gamesManager.processGameAnswer(transcription);

      // Display game feedback
      this.displayGameFeedback(result);

      // Update story display for Story Relay
      if (gamesManager.currentGame?.id === 'story-relay' && result.story) {
        const storyTextEl = document.getElementById('storyText');
        if (storyTextEl) {
          storyTextEl.innerHTML = result.story.map(line => `<p style="margin: 8px 0;">${line}</p>`).join('');
          // Scroll to bottom
          storyTextEl.scrollTop = storyTextEl.scrollHeight;
        }

        // Update round display
        const roundEl = document.getElementById('gameRound');
        if (roundEl && result.round) {
          roundEl.textContent = `${result.round}/${gamesManager.gameState.maxRounds}`;
        }
      }

      // Re-enable button
      const recordBtn = document.getElementById('gameRecordBtn');
      if (recordBtn) {
        recordBtn.disabled = false;
        recordBtn.querySelector('.btn-text').textContent = 'Speak Again';
      }

    } catch (error) {
      console.error('Game audio processing failed:', error);
      this.showError(error.message);

      const recordBtn = document.getElementById('gameRecordBtn');
      if (recordBtn) {
        recordBtn.disabled = false;
        recordBtn.querySelector('.btn-text').textContent = 'Try Again';
      }
    }
  }

  /**
   * Display game feedback
   */
  displayGameFeedback(result) {
    const feedbackDiv = document.getElementById('gameFeedback');

    // Handle game over state
    if (result.gameOver) {
      feedbackDiv.innerHTML = `
        <div style="background: #FFF3E0; padding: 20px; border-radius: 8px; border-left: 4px solid #FFA726;">
          <h3 style="color: #F57C00; margin-bottom: 12px;">${result.feedback}</h3>
          <div style="font-size: 14px; color: #666;">
            <p>✓ Correct answers: ${result.stats.correctAnswers}</p>
            <p>📊 Total attempts: ${result.stats.totalAttempts}</p>
            <p>🎯 Accuracy: ${result.stats.accuracy}%</p>
          </div>
        </div>
      `;
      return;
    }

    // Handle Story Relay (collaborative, no correct/incorrect)
    if (result.aiResponse !== undefined) {
      // Show grammar feedback from Proofreader API
      const grammarBox = result.grammarCorrections && result.grammarCorrections.length > 0
        ? `<div style="background: #FFF3E0; padding: 12px; border-radius: 6px; margin-top: 12px; border-left: 3px solid #FFA726;">
             <h5 style="color: #F57C00; margin-bottom: 6px;">📝 Grammar Feedback</h5>
             <p style="font-size: 13px; color: #666; margin-bottom: 8px;">Grammar Score: ${result.grammarScore}%</p>
             ${result.grammarCorrections.map(c => `
               <div style="margin: 6px 0; padding: 6px; background: #FFF; border-radius: 4px;">
                 <span style="color: #FF6B6B; text-decoration: line-through;">${c.error}</span> →
                 <span style="color: #7ED321; font-weight: 600;">${c.correction}</span>
                 ${c.type ? `<span style="background: #FFA726; color: white; padding: 2px 6px; border-radius: 3px; font-size: 10px; margin-left: 8px;">${c.type}</span>` : ''}
                 <br><small style="color: #666;">${c.explanation}</small>
               </div>
             `).join('')}
           </div>`
        : `<div style="background: #E8F5E9; padding: 12px; border-radius: 6px; margin-top: 12px; border-left: 3px solid #7ED321;">
             <h5 style="color: #388E3C; margin-bottom: 6px;">✅ Grammar Perfect!</h5>
             <p style="font-size: 13px; color: #666;">No grammar errors detected. Grammar Score: 100%</p>
           </div>`;

      // Show vocabulary improvement from Rewriter API if available
      const vocabularySuggestion = result.improvedVersion && result.improvedVersion !== result.originalText
        ? `<div style="background: #E3F2FD; padding: 12px; border-radius: 6px; margin-top: 12px; border-left: 3px solid #2196F3;">
             <h5 style="color: #1976D2; margin-bottom: 6px;">💡 Vocabulary Tip</h5>
             <p style="font-size: 13px; color: #666; margin: 4px 0;"><strong>You said:</strong> "${result.originalText}"</p>
             <p style="font-size: 13px; color: #333; margin: 4px 0;"><strong>Better version:</strong> "${result.improvedVersion}"</p>
           </div>`
        : '';

      feedbackDiv.innerHTML = `
        <div style="background: #E3F2FD; padding: 16px; border-radius: 8px; border-left: 4px solid #2196F3;">
          <h4 style="color: #1976D2; margin-bottom: 8px;">📖 AI's Turn</h4>
          <p style="font-size: 14px; margin: 8px 0; font-style: italic;">"${result.aiResponse}"</p>
          ${grammarBox}
          ${vocabularySuggestion}
          <p style="font-size: 12px; color: #666; margin-top: 12px;">Your turn! Add one sentence to continue the story.</p>
        </div>
      `;
      return;
    }

    if (result.correct) {
      // Check if this is Mystery Voice game (correct answer)
      const isMysteryVoice = result.aiGuess !== undefined;

      if (isMysteryVoice) {
        const grammarBox = result.grammarCorrections && result.grammarCorrections.length > 0
          ? `<div style="background: #FFF3E0; padding: 12px; border-radius: 6px; margin-top: 12px; border-left: 3px solid #FFA726;">
               <h5 style="color: #F57C00; margin-bottom: 6px;">📝 Grammar Feedback</h5>
               <p style="font-size: 13px; color: #666; margin-bottom: 8px;">Grammar Score: ${result.grammarScore}%</p>
               ${result.grammarCorrections.map(c => `
                 <div style="margin: 6px 0; padding: 6px; background: #FFF; border-radius: 4px;">
                   <span style="color: #FF6B6B; text-decoration: line-through;">${c.error}</span> →
                   <span style="color: #7ED321; font-weight: 600;">${c.correction}</span>
                   ${c.type ? `<span style="background: #FFA726; color: white; padding: 2px 6px; border-radius: 3px; font-size: 10px; margin-left: 8px;">${c.type}</span>` : ''}
                   <br><small style="color: #666;">${c.explanation}</small>
                 </div>
               `).join('')}
             </div>`
          : `<div style="background: #E8F5E9; padding: 12px; border-radius: 6px; margin-top: 12px; border-left: 3px solid #7ED321;">
               <h5 style="color: #388E3C; margin-bottom: 6px;">✅ Grammar Perfect!</h5>
               <p style="font-size: 13px; color: #666;">No grammar errors detected. Grammar Score: 100%</p>
             </div>`;

        feedbackDiv.innerHTML = `
          <div style="background: #E8F5E9; padding: 16px; border-radius: 8px; border-left: 4px solid #7ED321;">
            <h4 style="color: #7ED321; margin-bottom: 8px;">✅ Correct!</h4>
            <p>${result.feedback || 'Great job!'}</p>
            <div style="margin-top: 12px; padding: 10px; background: #FFF; border-radius: 6px;">
              <p style="font-size: 13px; color: #666; margin: 4px 0;"><strong>🎤 You said:</strong> "${result.userDescription}"</p>
              <p style="font-size: 13px; color: #666; margin: 4px 0;"><strong>🤖 AI guessed:</strong> "${result.aiGuess}"</p>
              <p style="font-size: 13px; margin: 4px 0;"><strong>✓ Correct answer:</strong> "${result.expectedAnswer}"</p>
            </div>
            ${grammarBox}
            <p style="font-size: 18px; font-weight: bold; margin-top: 12px;">Score: ${result.score}</p>
          </div>
        `;
      } else {
        feedbackDiv.innerHTML = `
          <div style="background: #E8F5E9; padding: 16px; border-radius: 8px; border-left: 4px solid #7ED321;">
            <h4 style="color: #7ED321; margin-bottom: 8px;">✅ Correct!</h4>
            <p>${result.feedback || 'Great job!'}</p>
            <p style="font-size: 18px; font-weight: bold; margin-top: 8px;">Score: ${result.score}</p>
          </div>
        `;
      }

      // Update stats for Speed Speak
      if (result.correctAnswers !== undefined) {
        const scoreEl = document.getElementById('gameScore');
        const correctEl = document.getElementById('gameCorrect');
        if (scoreEl) scoreEl.textContent = result.score;
        if (correctEl) correctEl.textContent = `${result.correctAnswers}/${result.totalAttempts}`;

        // Load next image
        if (result.nextImage) {
          this.loadSpeedSpeakImage();
        }
      }

    } else {
      // Check if this is Mystery Voice game
      const isMysteryVoice = result.aiGuess !== undefined;

      if (isMysteryVoice) {
        // Mystery Voice specific feedback
        const grammarBox = result.grammarCorrections && result.grammarCorrections.length > 0
          ? `<div style="background: #FFF3E0; padding: 12px; border-radius: 6px; margin-top: 12px; border-left: 3px solid #FFA726;">
               <h5 style="color: #F57C00; margin-bottom: 6px;">📝 Grammar Feedback</h5>
               <p style="font-size: 13px; color: #666; margin-bottom: 8px;">Grammar Score: ${result.grammarScore}%</p>
               ${result.grammarCorrections.map(c => `
                 <div style="margin: 6px 0; padding: 6px; background: #FFF; border-radius: 4px;">
                   <span style="color: #FF6B6B; text-decoration: line-through;">${c.error}</span> →
                   <span style="color: #7ED321; font-weight: 600;">${c.correction}</span>
                   ${c.type ? `<span style="background: #FFA726; color: white; padding: 2px 6px; border-radius: 3px; font-size: 10px; margin-left: 8px;">${c.type}</span>` : ''}
                   <br><small style="color: #666;">${c.explanation}</small>
                 </div>
               `).join('')}
             </div>`
          : `<div style="background: #E8F5E9; padding: 12px; border-radius: 6px; margin-top: 12px; border-left: 3px solid #7ED321;">
               <h5 style="color: #388E3C; margin-bottom: 6px;">✅ Grammar Perfect!</h5>
               <p style="font-size: 13px; color: #666;">No grammar errors detected. Grammar Score: 100%</p>
             </div>`;

        feedbackDiv.innerHTML = `
          <div style="background: #FFEBEE; padding: 16px; border-radius: 8px; border-left: 4px solid #FF5252;">
            <h4 style="color: #FF5252; margin-bottom: 8px;">❌ Incorrect</h4>
            <p style="font-size: 14px; margin: 8px 0;">${result.feedback || 'Not quite right'}</p>
            <div style="margin-top: 12px; padding: 10px; background: #FFF; border-radius: 6px;">
              <p style="font-size: 13px; color: #666; margin: 4px 0;"><strong>🎤 You said:</strong> "${result.userDescription}"</p>
              <p style="font-size: 13px; color: #666; margin: 4px 0;"><strong>🤖 AI guessed:</strong> "${result.aiGuess}"</p>
              <p style="font-size: 13px; margin: 4px 0;">
                <strong>✓ Correct answer:</strong> "${result.expectedAnswer}"
                <button id="pronounceWordBtn" style="margin-left: 8px; padding: 4px 12px; background: #4CAF50; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px;">
                  🔊 Hear it
                </button>
              </p>
            </div>
            ${grammarBox}
            <p style="font-size: 14px; font-weight: bold; margin-top: 12px;">Score: ${result.score}</p>
          </div>
        `;

        // Add "Hear it" button listener
        const pronounceBtn = document.getElementById('pronounceWordBtn');
        if (pronounceBtn) {
          pronounceBtn.addEventListener('click', async () => {
            pronounceBtn.disabled = true;
            pronounceBtn.textContent = '🔊 Speaking...';
            await aiEngine.speak(result.expectedAnswer, { rate: 0.8 });
            pronounceBtn.disabled = false;
            pronounceBtn.textContent = '🔊 Hear it';
          });
        }

      } else {
        // For Pronunciation, show partial credit differently
        const isPronunciation = result.targetWord !== undefined;
        const backgroundColor = isPronunciation && result.score > 0 ? '#FFF3E0' : '#FFEBEE';
        const borderColor = isPronunciation && result.score > 0 ? '#FFA726' : '#FF5252';
        const titleColor = isPronunciation && result.score > 0 ? '#F57C00' : '#FF5252';
        const title = isPronunciation && result.score > 0 ? '⚠️ Close, but not perfect' : '❌ Incorrect';

        // Use appropriate label for the correct answer
        const answerLabel = isPronunciation ? 'Correct pronunciation' : 'Correct answer';

        // Show expected answer for Pronunciation (always) or other games (only when out of attempts)
        const shouldShowAnswer = result.expectedAnswer && (isPronunciation || result.outOfAttempts);

        feedbackDiv.innerHTML = `
          <div style="background: ${backgroundColor}; padding: 16px; border-radius: 8px; border-left: 4px solid ${borderColor};">
            <h4 style="color: ${titleColor}; margin-bottom: 8px;">${title}</h4>
            <p style="font-size: 14px; margin: 8px 0;">${result.feedback || 'Not quite right'}</p>
            ${shouldShowAnswer ? `
              <p style="font-weight: bold; color: #333; margin-top: 12px;">
                ✓ ${answerLabel}: "${result.expectedAnswer}"
                <button id="pronounceWordBtn" style="margin-left: 8px; padding: 4px 12px; background: #4CAF50; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px;">
                  🔊 Hear it
                </button>
              </p>
            ` : ''}
            ${result.wrongAnswer ? `<p style="color: #666; margin-top: 4px;">You said: "${result.wrongAnswer}"</p>` : ''}
            ${result.corrections && result.corrections.length > 0 ? `<p><small>Hint: ${result.corrections.map(c => c.explanation).join(', ')}</small></p>` : ''}
          </div>
        `;

        // Add pronunciation button listener when correct answer is shown
        if (shouldShowAnswer) {
          // Automatically speak the correct pronunciation for Pronunciation game only
          if (isPronunciation) {
            setTimeout(async () => {
              await aiEngine.speak(result.expectedAnswer, { rate: 0.8 }); // Slower for learning
            }, 500); // Small delay so feedback appears first
          }

          const pronounceBtn = document.getElementById('pronounceWordBtn');
          if (pronounceBtn) {
            pronounceBtn.addEventListener('click', async () => {
              pronounceBtn.disabled = true;
              pronounceBtn.textContent = '🔊 Speaking...';
              await aiEngine.speak(result.expectedAnswer, { rate: 0.8 }); // Slower for learning
              pronounceBtn.disabled = false;
              pronounceBtn.textContent = '🔊 Hear it';
            });
          }
        }

        // Update stats for Speed Speak on wrong answer too
        if (result.correctAnswers !== undefined) {
          const scoreEl = document.getElementById('gameScore');
          const correctEl = document.getElementById('gameCorrect');
          if (scoreEl) scoreEl.textContent = result.score;
          if (correctEl) correctEl.textContent = `${result.correctAnswers}/${result.totalAttempts}`;

          // Load next image even on wrong answer
          if (result.loadNewImage) {
            this.loadSpeedSpeakImage();
          }
        }
      }
    }

    // Update score (check if element exists first)
    const scoreEl = document.getElementById('gameScore');
    if (scoreEl && !result.correctAnswers) { // Don't update twice for Speed Speak
      scoreEl.textContent = result.score || gamesManager.gameState?.score || 0;
    }

    // Update total score for Pronunciation Challenge
    const totalScoreEl = document.getElementById('gameTotalScore');
    if (totalScoreEl && result.totalScore !== undefined) {
      totalScoreEl.textContent = result.totalScore;
    }

    // Update word number for Pronunciation Challenge
    const wordNumEl = document.getElementById('gameWordNum');
    if (wordNumEl && result.nextWord) {
      const currentIndex = gamesManager.gameState.currentWordIndex;
      const totalWords = gamesManager.gameState.words.length;
      wordNumEl.textContent = `${currentIndex + 1}/${totalWords}`;
    }

    // Update current word display
    const currentWordEl = document.getElementById('currentWord');
    if (currentWordEl && result.nextWord) {
      currentWordEl.textContent = result.nextWord;
    }

    // Check if game complete
    if (result.complete) {
      this.endGame(result);
    }
  }

  /**
   * End game and show results
   */
  async endGame(result) {
    const gameResult = gamesManager.endGame();

    // Save to history
    await storage.saveActivity(gameResult.gameName, gameResult.finalScore);

    // Show completion message
    setTimeout(() => {
      alert(`🎉 Game Complete!\n\nFinal Score: ${gameResult.finalScore}\n\nGreat job!`);
      this.backToGamesSelection();
    }, 1500);
  }

  /**
   * Load Speed Speak image/emoji
   */
  async loadSpeedSpeakImage() {
    const imageContainer = document.getElementById('gameImage');
    if (imageContainer && gamesManager.gameState) {
      const sampleImage = gamesManager.gameState.currentImage;
      if (sampleImage) {
        const image = await imageHandler.loadImage(sampleImage);

        // Simply set the emoji text (styling already applied in HTML)
        if (image.isEmoji) {
          imageContainer.textContent = image.emoji;
        } else {
          // Handle actual image files (user uploads) - convert div to img
          imageContainer.innerHTML = `<img src="${image.url}" alt="${image.description}" style="max-width: 100%; border-radius: 8px;">`;
        }
      }
    }
  }

  /**
   * Load Mystery image/emoji
   */
  async loadMysteryImage() {
    const imageContainer = document.getElementById('gameImage');
    if (imageContainer && imageHandler.currentImage) {
      const image = imageHandler.currentImage;

      // Simply set the emoji text (styling already applied in HTML)
      if (image.isEmoji) {
        imageContainer.textContent = image.emoji;
      } else {
        // Handle actual image files (user uploads) - convert div to img
        imageContainer.innerHTML = `<img src="${image.url}" alt="${image.description}" style="max-width: 100%; border-radius: 8px;">`;
      }
    }
  }

  /**
   * Switch game input mode between speech and text
   */
  switchGameInputMode(mode) {
    const speechBtn = document.getElementById('gameSpeechModeBtn');
    const typeBtn = document.getElementById('gameTypeModeBtn');
    const speechContainer = document.getElementById('gameSpeechInput');
    const textContainer = document.getElementById('gameTextInput');

    if (mode === 'speech') {
      speechBtn?.classList.add('active');
      typeBtn?.classList.remove('active');
      if (speechContainer) speechContainer.style.display = 'block';
      if (textContainer) textContainer.style.display = 'none';
    } else {
      speechBtn?.classList.remove('active');
      typeBtn?.classList.add('active');
      if (speechContainer) speechContainer.style.display = 'none';
      if (textContainer) textContainer.style.display = 'block';
      // Focus on textarea
      document.getElementById('gameTextArea')?.focus();
    }
  }

  /**
   * Handle game text submission
   */
  async handleGameTextSubmit(gameId) {
    const textArea = document.getElementById('gameTextArea');
    const text = textArea?.value.trim();

    if (!text) {
      alert('Please type your answer first!');
      return;
    }

    const submitBtn = document.getElementById('gameSubmitTextBtn');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.querySelector('span').textContent = '⏳ Processing...';
    }

    try {
      // Process the text directly (same flow as audio)
      await this.processGameText(text, gameId);

      // Clear the input
      if (textArea) textArea.value = '';
      const charCount = document.getElementById('gameCharCount');
      if (charCount) charCount.textContent = '0';

    } catch (error) {
      console.error('Game text processing failed:', error);
      alert('Failed to process your text. Please try again.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.querySelector('span').textContent = '✓ Submit';
      }
    }
  }

  /**
   * Process game text input (same as audio but without transcription)
   */
  async processGameText(text, gameId) {
    console.log('🎮 [Popup] processGameText called');
    console.log('🎮 [Popup] Text:', text);
    console.log('🎮 [Popup] Game ID:', gameId);

    try {
      // Validate text
      if (!text || text.trim().length === 0) {
        throw new Error('No text provided');
      }

      // Process answer based on current game
      const result = await gamesManager.processGameAnswer(text);

      // Display game feedback
      this.displayGameFeedback(result);

      // Update story display for Story Relay
      if (gameId === 'story-relay' && result.story) {
        const storyTextEl = document.getElementById('storyText');
        if (storyTextEl) {
          storyTextEl.innerHTML = result.story.map(line => `<p style="margin: 8px 0;">${line}</p>`).join('');
          // Scroll to bottom
          storyTextEl.scrollTop = storyTextEl.scrollHeight;
        }

        // Update round display
        const roundEl = document.getElementById('gameRound');
        if (roundEl && result.round) {
          roundEl.textContent = `${result.round}/${gamesManager.gameState.maxRounds}`;
        }
      }

    } catch (error) {
      console.error('Game text processing failed:', error);
      this.showError(error.message);
    }
  }

  /**
   * Back to games selection
   */
  backToGamesSelection() {
    document.getElementById('gameInterface').style.display = 'none';
    document.getElementById('gamesGrid').style.display = 'grid';

    // Cleanup - end game properly to clean up timers
    if (gamesManager.currentGame) {
      gamesManager.endGame();
    }
  }

  /**
   * Load Progress Tab
   */
  async loadProgressTab() {
    const profile = this.userData.profile;

    // Update stats
    document.getElementById('totalActivities').textContent = profile.totalActivities;
    document.getElementById('averageScore').textContent = profile.averageScore;
    document.getElementById('currentStreak').textContent = profile.streak;

    // Level progress
    const performance = await storage.get('performance');
    const progressToNext = Math.min(performance.consecutiveHighScores, 3);
    const progressPercent = (progressToNext / 3) * 100;

    document.getElementById('levelProgress').style.width = `${progressPercent}%`;
    document.getElementById('progressText').textContent = `${progressToNext}/3 high scores until next level`;

    // Badges
    await this.loadBadges();

    // History
    await this.loadHistory();
  }

  /**
   * Load badges
   */
  async loadBadges() {
    const badges = await storage.get('badges') || [];
    const badgesGrid = document.getElementById('badgesGrid');

    const allBadges = [
      { id: 'first_words', name: 'First Words', icon: '🎤', description: 'Complete first activity' },
      { id: 'on_fire', name: 'On Fire', icon: '🔥', description: '5 day streak' },
      { id: 'level_up', name: 'Level Up', icon: '📈', description: 'Reach next level' },
      { id: 'perfect_score', name: 'Perfect Score', icon: '🏆', description: 'Score 100/100' },
      { id: 'grammar_master', name: 'Grammar Master', icon: '✨', description: '10 error-free activities' }
    ];

    badgesGrid.innerHTML = allBadges.map(badge => {
      const earned = badges.includes(badge.id);
      return `
        <div class="badge ${earned ? 'earned' : 'locked'}">
          <div class="badge-icon">${badge.icon}</div>
          <div class="badge-name">${badge.name}</div>
          <div class="badge-description">${badge.description}</div>
        </div>
      `;
    }).join('');
  }

  /**
   * Load activity history
   */
  async loadHistory() {
    const history = await storage.getHistory(10);
    const historyList = document.getElementById('historyList');

    if (history.length === 0) {
      historyList.innerHTML = '<p class="empty-state">No activities yet. Start learning!</p>';
      return;
    }

    historyList.innerHTML = history.map(item => {
      const date = new Date(item.timestamp).toLocaleDateString();
      const scoreClass = item.score >= 85 ? 'high' : item.score >= 60 ? 'medium' : 'low';

      return `
        <div class="history-item">
          <div class="history-name">${item.name}</div>
          <div class="history-score ${scoreClass}">${item.score}</div>
          <div class="history-date">${date}</div>
        </div>
      `;
    }).join('');
  }

  /**
   * Load Settings Tab
   */
  async loadSettingsTab() {
    const profile = await storage.get('profile');
    const settings = await storage.get('settings');

    // Set current level radio button
    const currentLevel = profile.currentLevel;
    document.getElementById(`level${currentLevel.charAt(0).toUpperCase() + currentLevel.slice(1)}`).checked = true;

    // Set checkboxes
    document.getElementById('soundEnabled').checked = settings.soundEnabled;
    document.getElementById('autoLevelUp').checked = settings.autoLevelUp;
  }

  /**
   * Change level manually
   */
  async changeLevel(newLevel) {
    const profile = await storage.get('profile');
    profile.currentLevel = newLevel;
    await storage.set('profile', profile);
    this.userData.profile = profile;

    // Update level badge in header
    document.getElementById('levelBadge').textContent = newLevel.charAt(0).toUpperCase() + newLevel.slice(1);

    // Reload activities if on home tab
    if (this.currentTab === 'home') {
      await this.loadHomeTab();
    }

    this.showNotification(`✅ Level changed to ${newLevel.charAt(0).toUpperCase() + newLevel.slice(1)}!`);
  }

  /**
   * Update setting
   */
  async updateSetting(key, value) {
    const settings = await storage.get('settings');
    settings[key] = value;
    await storage.set('settings', settings);
    this.userData.settings = settings;
  }

  /**
   * Clear browser storage (cache and temporary data)
   */
  async clearBrowserStorage() {
    if (confirm('Clear browser storage?\n\nThis will remove:\n• Cached data\n• Temporary files\n• Local storage items\n\nYour progress and settings will be preserved.')) {
      try {
        // Clear localStorage except for important data
        const profile = await storage.get('profile');
        const settings = await storage.get('settings');
        const history = await storage.get('history');

        // Clear everything
        localStorage.clear();

        // Restore important data
        await storage.set('profile', profile);
        await storage.set('settings', settings);
        await storage.set('history', history);

        this.showNotification('✅ Browser storage cleared successfully!\n\nYour progress has been preserved.');
      } catch (error) {
        console.error('Failed to clear storage:', error);
        this.showError('Failed to clear storage. Please try again.');
      }
    }
  }

  /**
   * Reset all data
   */
  async resetData() {
    if (confirm('⚠️ RESET ALL DATA?\n\nThis will permanently delete:\n• All progress and achievements\n• Settings and preferences\n• Activity history\n\nThis action CANNOT be undone!')) {
      await storage.reset();
      location.reload();
    }
  }

  /**
   * Show error message
   */
  showError(message) {
    alert('❌ ' + message);
  }

  /**
   * Show notification
   */
  showNotification(message) {
    alert(message);
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
  const controller = new PopupController();
  await controller.init();
});
