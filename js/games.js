/**
 * Games - Educational games for English learning
 */

class GamesManager {
  constructor() {
    this.games = [
      {
        id: 'speed-speak',
        name: 'Speed Speak',
        icon: '⚡',
        description: 'Name objects as fast as you can!',
        difficulty: 'all',
        timeLimit: 60000 // 60 seconds
      },
      {
        id: 'grammar-detective',
        name: 'Grammar Detective',
        icon: '🔍',
        description: 'Find and fix grammar errors',
        difficulty: 'intermediate',
        timeLimit: null
      },
      {
        id: 'story-relay',
        name: 'Story Relay',
        icon: '📖',
        description: 'Build a story with AI',
        difficulty: 'intermediate',
        timeLimit: null
      },
      {
        id: 'mystery-voice',
        name: 'Mystery Voice',
        icon: '🎭',
        description: 'Describe without naming',
        difficulty: 'all',
        timeLimit: null
      },
      {
        id: 'pronunciation-challenge',
        name: 'Pronunciation Challenge',
        icon: '🎯',
        description: 'Master tricky words',
        difficulty: 'beginner',
        timeLimit: null
      }
    ];

    this.currentGame = null;
    this.gameState = null;
  }

  /**
   * Get games suitable for level
   */
  getGamesForLevel(level) {
    return this.games.filter(game => {
      if (game.difficulty === 'all') return true;
      if (game.difficulty === level) return true;
      if (level === 'intermediate' && game.difficulty === 'beginner') return true;
      if (level === 'advanced') return true;
      return false;
    });
  }

  /**
   * Start a game
   */
  async startGame(gameId, level) {
    const game = this.games.find(g => g.id === gameId);
    if (!game) throw new Error('Game not found');

    this.currentGame = game;

    switch (gameId) {
      case 'speed-speak':
        return await this.startSpeedSpeak(level);
      case 'grammar-detective':
        return await this.startGrammarDetective(level);
      case 'story-relay':
        return await this.startStoryRelay(level);
      case 'mystery-voice':
        return await this.startMysteryVoice(level);
      case 'pronunciation-challenge':
        return await this.startPronunciationChallenge(level);
      default:
        throw new Error('Game not implemented');
    }
  }

  /**
   * GAME: Speed Speak
   * Rapid-fire object naming
   */
  async startSpeedSpeak(level) {
    this.gameState = {
      score: 0,
      correctAnswers: 0,
      totalAttempts: 0,
      timeRemaining: 60,
      currentImage: null,
      timerInterval: null,
      gameActive: true,
      startTime: Date.now()
    };

    // Load first image
    await this.loadNextSpeedSpeakImage(level);

    return {
      game: this.currentGame,
      state: this.gameState,
      instructions: 'Name the main object in each image as fast as you can! You have 60 seconds.'
    };
  }

  /**
   * Start Speed Speak timer
   */
  startSpeedSpeakTimer(onTick, onComplete) {
    if (this.gameState.timerInterval) {
      clearInterval(this.gameState.timerInterval);
    }

    this.gameState.timerInterval = setInterval(() => {
      if (!this.gameState.gameActive) {
        clearInterval(this.gameState.timerInterval);
        return;
      }

      this.gameState.timeRemaining--;

      if (onTick) {
        onTick(this.gameState.timeRemaining);
      }

      if (this.gameState.timeRemaining <= 0) {
        this.gameState.gameActive = false;
        clearInterval(this.gameState.timerInterval);
        if (onComplete) {
          onComplete();
        }
      }
    }, 1000);
  }

  /**
   * Stop Speed Speak timer
   */
  stopSpeedSpeakTimer() {
    if (this.gameState && this.gameState.timerInterval) {
      clearInterval(this.gameState.timerInterval);
      this.gameState.gameActive = false;
    }
  }

  async loadNextSpeedSpeakImage(level) {
    const sampleImage = imageHandler.getRandomSampleImage('beginner'); // Always use simple images
    await imageHandler.loadImage(sampleImage); // Pass the emoji object directly
    this.gameState.currentImage = sampleImage;
  }

  /**
   * GAME: Grammar Detective
   * Find and fix grammar errors using Proofreader API
   */
  async startGrammarDetective(level) {
    // Fallback sentences with known grammar errors (used if AI generation fails)
    const fallbacks = {
      beginner: [
        { incorrect: "She don't like pizza", correct: "She doesn't like pizza", errorType: "subject-verb agreement" },
        { incorrect: "There is two cats", correct: "There are two cats", errorType: "subject-verb agreement" },
        { incorrect: "He go to school yesterday", correct: "He went to school yesterday", errorType: "verb tense" },
        { incorrect: "I seen that movie", correct: "I saw that movie", errorType: "verb tense" },
        { incorrect: "Me and my friend went shopping", correct: "My friend and I went shopping", errorType: "pronoun usage" }
      ],
      intermediate: [
        { incorrect: "If I would have money, I would buy it", correct: "If I had money, I would buy it", errorType: "conditional" },
        { incorrect: "She has went to the store", correct: "She has gone to the store", errorType: "irregular verb" },
        { incorrect: "Between you and I, this is difficult", correct: "Between you and me, this is difficult", errorType: "pronoun case" },
        { incorrect: "The data is showing interesting results", correct: "The data are showing interesting results", errorType: "plural noun" }
      ],
      advanced: [
        { incorrect: "Irregardless of the outcome, we should try", correct: "Regardless of the outcome, we should try", errorType: "non-standard word" },
        { incorrect: "I could of done better", correct: "I could have done better", errorType: "verb phrase" },
        { incorrect: "Neither of the students were prepared", correct: "Neither of the students was prepared", errorType: "subject-verb agreement" },
        { incorrect: "The committee have made their decision", correct: "The committee has made its decision", errorType: "collective noun" }
      ]
    };

    let incorrectSentence = "She don't like pizza";
    let correctSentence = "She doesn't like pizza";
    let errorType = "grammar";

    try {
      // Try to generate sentences using Prompt API
      console.log('🔍 [Grammar Detective] Generating sentence with Prompt API...');

      const levelInstructions = {
        beginner: "Create a simple sentence with ONE grammar mistake (subject-verb agreement, wrong verb tense, or pronoun errors). Keep it under 12 words.",
        intermediate: "Create a sentence with ONE intermediate grammar mistake (conditional errors, irregular verbs, or preposition mistakes). Keep it under 15 words.",
        advanced: "Create a sentence with ONE advanced grammar mistake (subjunctive mood, collective nouns, or non-standard words like 'irregardless'). Keep it under 15 words."
      };

      const grammarPrompt = `You are a grammar teacher creating exercises for English learners.

${levelInstructions[level] || levelInstructions.beginner}

IMPORTANT: The INCORRECT sentence must contain a clear grammar error. The CORRECT sentence must fix ONLY that error.

Format your response EXACTLY like this (no extra text):
INCORRECT: [sentence with grammar error]
CORRECT: [same sentence with error fixed]

Example:
INCORRECT: She don't like pizza
CORRECT: She doesn't like pizza

Now generate ONE sentence pair:`;

      const aiResponse = await aiEngine.promptSession.prompt(grammarPrompt);
      console.log('🔍 [Grammar Detective] ✅ Prompt API response:', aiResponse);

      // Parse AI response
      const incorrectMatch = aiResponse.match(/INCORRECT:\s*(.+?)(?:\n|$)/i);
      const correctMatch = aiResponse.match(/CORRECT:\s*(.+?)(?:\n|$)/i);

      if (incorrectMatch && correctMatch) {
        incorrectSentence = incorrectMatch[1].trim().replace(/["']/g, '');
        correctSentence = correctMatch[1].trim().replace(/["']/g, '');
        console.log('🔍 [Grammar Detective] Parsed - Incorrect:', incorrectSentence);
        console.log('🔍 [Grammar Detective] Parsed - Correct:', correctSentence);

        // Validate that they are different
        if (incorrectSentence === correctSentence) {
          console.log('⚠️ [Grammar Detective] AI generated identical sentences, using fallback');
          throw new Error('Identical sentences generated');
        }

        // Verify with Proofreader API that the incorrect sentence has errors
        try {
          const corrections = await aiEngine.checkGrammar(incorrectSentence);
          console.log('🔍 [Grammar Detective] Proofreader API corrections:', corrections);

          if (corrections.length > 0) {
            console.log('✅ [Grammar Detective] Proofreader API confirmed errors in sentence');
            errorType = corrections[0].type || errorType;
          }
        } catch (proofError) {
          console.log('⚠️ [Grammar Detective] Proofreader API check skipped:', proofError.message);
        }
      } else {
        // AI didn't format correctly, use fallback
        throw new Error('AI response not in correct format');
      }

    } catch (error) {
      console.log('⚠️ [Grammar Detective] Using fallback sentence:', error.message);
      // Use fallback sentences
      const fallbackPairs = fallbacks[level] || fallbacks.beginner;
      const randomPair = fallbackPairs[Math.floor(Math.random() * fallbackPairs.length)];

      incorrectSentence = randomPair.incorrect;
      correctSentence = randomPair.correct;
      errorType = randomPair.errorType;

      console.log('🔍 [Grammar Detective] Fallback - Incorrect:', incorrectSentence);
      console.log('🔍 [Grammar Detective] Fallback - Correct:', correctSentence);
    }

    this.gameState = {
      incorrectSentence: incorrectSentence,
      correctSentence: correctSentence,
      errorType: errorType,
      score: 0,
      attempts: 0,
      maxAttempts: 3
    };

    return {
      game: this.currentGame,
      state: this.gameState,
      instructions: 'Listen to this sentence and correct the grammar error by speaking the correct version.'
    };
  }

  /**
   * GAME: Story Relay
   * Build story with AI
   */
  async startStoryRelay(level) {
    const starters = [
      "Once upon a time, there was a curious cat named Whiskers.",
      "On a rainy Tuesday morning, Sarah found a mysterious letter.",
      "The old lighthouse had been abandoned for fifty years.",
      "Nobody expected what would happen at the school assembly.",
      "Deep in the forest, an ancient tree began to glow."
    ];

    const starter = starters[Math.floor(Math.random() * starters.length)];

    this.gameState = {
      story: [starter],
      turn: 'student', // student or ai
      round: 1,
      maxRounds: 5,
      score: 0
    };

    return {
      game: this.currentGame,
      state: this.gameState,
      instructions: 'Continue the story! Add one sentence at a time. The AI will respond after you.'
    };
  }

  /**
   * GAME: Mystery Voice
   * Describe object without naming it
   */
  async startMysteryVoice(level) {
    const sampleImage = imageHandler.getRandomSampleImage('beginner');
    await imageHandler.loadImage(sampleImage); // Pass the emoji object directly

    this.gameState = {
      targetObject: sampleImage.description,
      score: 0,
      hintsUsed: 0
    };

    return {
      game: this.currentGame,
      state: this.gameState,
      instructions: 'Describe this object WITHOUT naming it. Make the AI guess what it is!'
    };
  }

  /**
   * GAME: Pronunciation Challenge
   * Pronounce tricky words
   */
  async startPronunciationChallenge(level) {
    const trickyWords = {
      beginner: ['through', 'thought', 'rough', 'cough', 'enough', 'laugh'],
      intermediate: ['colonel', 'entrepreneur', 'worcestershire', 'choir', 'receipt'],
      advanced: ['anesthesia', 'epitome', 'hyperbole', 'onomatopoeia', 'hierarchy']
    };

    const words = trickyWords[level] || trickyWords.beginner;
    const shuffled = words.sort(() => Math.random() - 0.5);

    this.gameState = {
      words: shuffled.slice(0, 5),
      currentWordIndex: 0,
      scores: [],
      totalScore: 0
    };

    return {
      game: this.currentGame,
      state: this.gameState,
      instructions: 'Pronounce each word clearly. The AI will rate your pronunciation!'
    };
  }

  /**
   * Process game answer
   */
  async processGameAnswer(transcription) {
    if (!this.currentGame || !this.gameState) {
      throw new Error('No active game');
    }

    switch (this.currentGame.id) {
      case 'speed-speak':
        return this.processSpeedSpeakAnswer(transcription);
      case 'grammar-detective':
        return this.processGrammarDetectiveAnswer(transcription);
      case 'story-relay':
        return this.processStoryRelayAnswer(transcription);
      case 'mystery-voice':
        return this.processMysteryVoiceAnswer(transcription);
      case 'pronunciation-challenge':
        return this.processPronunciationAnswer(transcription);
      default:
        throw new Error('Game processing not implemented');
    }
  }

  /**
   * Process Speed Speak answer
   */
  async processSpeedSpeakAnswer(transcription) {
    if (!this.gameState.gameActive) {
      return {
        correct: false,
        score: this.gameState.score,
        feedback: '⏰ Time\'s up! Final score: ' + this.gameState.score,
        gameOver: true,
        stats: {
          correctAnswers: this.gameState.correctAnswers,
          totalAttempts: this.gameState.totalAttempts,
          accuracy: this.gameState.totalAttempts > 0
            ? Math.round((this.gameState.correctAnswers / this.gameState.totalAttempts) * 100)
            : 0
        }
      };
    }

    // Store current answer before loading next image
    const currentImageName = this.gameState.currentImage.name;
    const currentImageDescription = this.gameState.currentImage.description;

    const answer = transcription.toLowerCase().trim();
    const target = currentImageDescription.toLowerCase();

    // More flexible matching - check if answer contains key words
    const isCorrect = target.includes(answer) || answer.includes(target) ||
                      answer.split(/\s+/).some(word => target.includes(word) && word.length > 2);

    this.gameState.totalAttempts++;

    if (isCorrect) {
      this.gameState.correctAnswers++;
      this.gameState.score += 10;

      // Load next image for correct answer
      await this.loadNextSpeedSpeakImage('beginner');

      return {
        correct: true,
        score: this.gameState.score,
        correctAnswers: this.gameState.correctAnswers,
        totalAttempts: this.gameState.totalAttempts,
        timeRemaining: this.gameState.timeRemaining,
        feedback: `✓ Correct! It was "${currentImageName}". +10 points`,
        nextImage: true, // Signal to load new image
        loadNewImage: true
      };
    } else {
      // ALSO load next image on wrong answer so user can keep playing
      const wrongAnswer = answer;
      await this.loadNextSpeedSpeakImage('beginner');

      return {
        correct: false,
        score: this.gameState.score,
        correctAnswers: this.gameState.correctAnswers,
        totalAttempts: this.gameState.totalAttempts,
        timeRemaining: this.gameState.timeRemaining,
        feedback: `✗ Wrong! You said "${wrongAnswer}" but it was "${currentImageName}". Try this new one!`,
        expectedAnswer: currentImageName,
        wrongAnswer: wrongAnswer,
        nextImage: true, // Signal to load new image
        loadNewImage: true
      };
    }
  }

  /**
   * Process Grammar Detective answer
   */
  async processGrammarDetectiveAnswer(transcription) {
    this.gameState.attempts++;

    // Normalize both strings for comparison
    const normalize = (str) => str.toLowerCase().replace(/[.,!?]/g, '').trim();
    const userAnswer = normalize(transcription);
    const correctAnswer = normalize(this.gameState.correctSentence);

    // Check if the answer matches the expected correction
    const isExactMatch = userAnswer === correctAnswer;

    // Also check if user's answer has no grammar errors (alternative correct answer)
    console.log('🔍 [Grammar Detective] Checking grammar with Proofreader API...');
    const corrections = await aiEngine.checkGrammar(transcription);
    const isGrammaticallyCorrect = corrections.length === 0;
    console.log('🔍 [Grammar Detective] ✅ Proofreader API returned', corrections.length, 'corrections');

    // Use AI to check semantic similarity if not exact match
    let isSemanticallyCorrect = false;
    if (!isExactMatch && isGrammaticallyCorrect) {
      try {
        const comparisonPrompt = `Compare these two sentences. Are they grammatically equivalent and convey the same meaning?

Correct answer: "${this.gameState.correctSentence}"
Student's answer: "${transcription}"

Respond with only "YES" if they are equivalent, or "NO" if they differ in grammar or meaning.`;

        const aiResponse = await aiEngine.promptSession.prompt(comparisonPrompt);
        isSemanticallyCorrect = aiResponse.trim().toUpperCase().includes('YES');
      } catch (error) {
        console.error('AI comparison failed:', error);
      }
    }

    const isCorrect = isExactMatch || (isGrammaticallyCorrect && isSemanticallyCorrect);

    if (isCorrect) {
      this.gameState.score += Math.max(30 - (this.gameState.attempts - 1) * 10, 10); // Bonus for fewer attempts
    }

    const outOfAttempts = this.gameState.attempts >= this.gameState.maxAttempts;

    return {
      correct: isCorrect,
      score: this.gameState.score,
      attempts: this.gameState.attempts,
      maxAttempts: this.gameState.maxAttempts,
      corrections: corrections,
      expectedAnswer: this.gameState.correctSentence,
      outOfAttempts: outOfAttempts,
      feedback: isCorrect
        ? `✓ Perfect! The correct answer is: "${this.gameState.correctSentence}"`
        : outOfAttempts
          ? `✗ Out of attempts. The correct answer was: "${this.gameState.correctSentence}"`
          : `✗ Not quite. Try again! (${this.gameState.attempts}/${this.gameState.maxAttempts})`
    };
  }

  /**
   * Process Story Relay answer
   */
  async processStoryRelayAnswer(transcription) {
    this.gameState.story.push(`Student: ${transcription}`);
    this.gameState.turn = 'ai';

    // Check grammar with Proofreader API
    let grammarCorrections = [];
    let grammarScore = 100;
    try {
      console.log('✏️ [Story Relay] Checking grammar with Proofreader API...');
      grammarCorrections = await aiEngine.checkGrammar(transcription);
      console.log('✏️ [Story Relay] Proofreader API corrections:', grammarCorrections);

      // Calculate grammar score
      grammarScore = Math.max(50, 100 - (grammarCorrections.length * 10));
    } catch (error) {
      console.error('❌ [Story Relay] Proofreader API error:', error);
    }

    // Use Rewriter API to improve the student's sentence
    let improvedVersion = null;
    try {
      console.log('✍️ [Story Relay] Getting vocabulary suggestions from Rewriter API...');
      improvedVersion = await aiEngine.getVocabularySuggestions(transcription);
      console.log('✍️ [Story Relay] Rewriter API improved:', transcription, '→', improvedVersion);
    } catch (error) {
      console.log('⚠️ [Story Relay] Rewriter API not available or failed:', error.message);
    }

    // Generate AI response using Prompt API
    let aiContinuation = "The story continues...";

    try {
      const storyPrompt = `You are helping a student learn English by building a creative story together.

Story so far:
${this.gameState.story.slice(0, -1).join('\n')}

Student's latest addition:
"${transcription}"

Continue the story with ONE creative sentence (15-25 words). Make it engaging and educational. Don't end the story yet - leave room for more continuation.`;

      console.log('📖 [Story Relay] Sending Prompt API request...');
      aiContinuation = await aiEngine.promptSession.prompt(storyPrompt);
      aiContinuation = aiContinuation.trim();
      console.log('📖 [Story Relay] ✅ Prompt API response:', aiContinuation);

      // Score the student's contribution based on creativity and grammar
      const wordCount = transcription.split(/\s+/).length;
      let baseScore = 0;

      if (wordCount >= 10) {
        baseScore += 15; // Good length
      } else {
        baseScore += 10; // Short but valid
      }

      // Bonus points for good grammar (Proofreader API)
      if (grammarCorrections.length === 0) {
        baseScore += 5; // Perfect grammar
      }

      // Bonus points if they used good vocabulary (Rewriter didn't improve much)
      if (improvedVersion && improvedVersion === transcription) {
        baseScore += 5; // Already using good vocabulary
      }

      this.gameState.score += baseScore;

    } catch (error) {
      console.error('AI story generation failed:', error);
      // Fallback responses
      const fallbacks = [
        "And then something unexpected happened.",
        "The next moment changed everything.",
        "Suddenly, a mysterious sound echoed nearby.",
        "That's when they discovered something amazing."
      ];
      aiContinuation = fallbacks[Math.floor(Math.random() * fallbacks.length)];
    }

    this.gameState.story.push(`AI: ${aiContinuation}`);
    this.gameState.round++;
    this.gameState.turn = 'student';

    const isComplete = this.gameState.round > this.gameState.maxRounds;

    return {
      aiResponse: aiContinuation,
      improvedVersion: improvedVersion, // Rewriter API suggestion
      originalText: transcription,
      grammarCorrections: grammarCorrections, // Proofreader API results
      grammarScore: grammarScore,
      round: this.gameState.round,
      complete: isComplete,
      story: this.gameState.story,
      score: this.gameState.score
    };
  }

  /**
   * Process Mystery Voice answer
   */
  async processMysteryVoiceAnswer(transcription) {
    console.log('🎭 [Mystery Voice] Processing answer:', transcription);

    // Check if student named the object (they shouldn't!)
    const target = this.gameState.targetObject.toLowerCase();
    const answer = transcription.toLowerCase();

    const namedIt = answer.includes(target);

    if (namedIt) {
      return {
        success: false,
        correct: false,
        feedback: "❌ You named it! Try to describe without saying the word.",
        score: 0,
        aiGuess: null,
        userDescription: transcription,
        expectedAnswer: this.gameState.targetObject
      };
    }

    // Check grammar with Proofreader API
    let grammarCorrections = [];
    let grammarScore = 100;
    try {
      console.log('✏️ [Mystery Voice] Checking grammar with Proofreader API...');
      grammarCorrections = await aiEngine.checkGrammar(transcription);
      console.log('✏️ [Mystery Voice] Proofreader API corrections:', grammarCorrections);

      // Deduct points for grammar errors (but not too harsh)
      grammarScore = Math.max(50, 100 - (grammarCorrections.length * 10));
    } catch (error) {
      console.error('❌ [Mystery Voice] Proofreader API error:', error);
    }

    // Award points for descriptive language
    const wordCount = transcription.split(/\s+/).length;
    let baseScore = Math.min(wordCount * 2, 50);

    // Use Prompt API to guess what the student is describing
    let aiGuess = null;
    let guessedCorrectly = false;

    try {
      console.log('🤖 [Mystery Voice] Asking Prompt API to guess...');
      const guessPrompt = `A student is describing an object without naming it. Based on their description, guess what the object is.

Student's description: "${transcription}"

What is the object? Respond with ONLY the object name (1-3 words, no explanation).`;

      aiGuess = await aiEngine.promptSession.prompt(guessPrompt);
      aiGuess = aiGuess.trim().replace(/[."']/g, '');
      console.log('🤖 [Mystery Voice] Prompt API guessed:', aiGuess);

      // Check if AI guessed correctly
      const normalizedGuess = aiGuess.toLowerCase();
      const normalizedTarget = target.toLowerCase();

      guessedCorrectly = normalizedGuess.includes(normalizedTarget) || normalizedTarget.includes(normalizedGuess);
      console.log('🤖 [Mystery Voice] Guess correct?', guessedCorrectly);

      // Bonus points if AI guessed correctly
      if (guessedCorrectly) {
        baseScore += 30;
      } else {
        baseScore += 10; // Consolation points for trying
      }

    } catch (error) {
      console.error('❌ [Mystery Voice] Prompt API error:', error);
      aiGuess = "I'm not sure...";
    }

    // Apply grammar multiplier
    const finalScore = Math.round(baseScore * (grammarScore / 100));
    this.gameState.score = finalScore;

    return {
      success: true,
      correct: guessedCorrectly,
      feedback: guessedCorrectly
        ? `✓ Amazing! I guessed "${aiGuess}" - that's correct!`
        : `✗ I guessed "${aiGuess}". Your description was creative though!`,
      score: finalScore,
      baseScore: baseScore,
      grammarScore: grammarScore,
      aiGuess: aiGuess,
      guessedCorrectly: guessedCorrectly,
      actualObject: this.gameState.targetObject,
      expectedAnswer: this.gameState.targetObject,
      wrongAnswer: aiGuess,
      userDescription: transcription,
      grammarCorrections: grammarCorrections
    };
  }

  /**
   * Process Pronunciation answer
   */
  async processPronunciationAnswer(transcription) {
    const targetWord = this.gameState.words[this.gameState.currentWordIndex];
    const spokenWord = transcription.toLowerCase().trim();

    // Check for exact match
    const isExactMatch = spokenWord === targetWord.toLowerCase();

    // Use AI to evaluate pronunciation similarity
    let pronunciationScore = 0;
    let feedback = '';

    if (isExactMatch) {
      pronunciationScore = 20;
      feedback = `✓ Perfect! You pronounced "${targetWord}" correctly!`;
    } else {
      try {
        // Use AI to check if the pronunciation is close
        const evalPrompt = `Rate the pronunciation attempt on a scale of 0-15:

Target word: "${targetWord}"
Student said: "${spokenWord}"

Consider:
- Is it phonetically similar? (even if spelled differently)
- Did they make a common pronunciation mistake?
- Is it recognizable as an attempt at the target word?

Respond with ONLY a number from 0-15 and brief feedback. Format: "SCORE: X - feedback"

Examples:
- If they said "thru" for "through": "SCORE: 12 - Close! Common spelling pronunciation."
- If they said "coff" for "cough": "SCORE: 10 - Good attempt, but needs the 'aw' sound."
- If they said "cat" for "cough": "SCORE: 0 - Not similar."`;

        const aiEval = await aiEngine.promptSession.prompt(evalPrompt);

        // Extract score
        const scoreMatch = aiEval.match(/SCORE:\s*(\d+)/i);
        if (scoreMatch) {
          pronunciationScore = Math.min(parseInt(scoreMatch[1]), 15);
        } else {
          pronunciationScore = 5; // Default partial credit
        }

        // Extract feedback
        const feedbackMatch = aiEval.match(/SCORE:\s*\d+\s*-\s*(.+)/i);
        feedback = feedbackMatch ? feedbackMatch[1].trim() : aiEval;

      } catch (error) {
        console.error('AI pronunciation evaluation failed:', error);
        // Fallback: check if words are similar
        const similarity = this.calculateStringSimilarity(spokenWord, targetWord.toLowerCase());
        pronunciationScore = Math.floor(similarity * 15);
        feedback = pronunciationScore > 5
          ? `Close attempt! You said "${spokenWord}".`
          : `Not quite. The word was "${targetWord}".`;
      }
    }

    this.gameState.scores.push(pronunciationScore);
    this.gameState.totalScore += pronunciationScore;
    this.gameState.currentWordIndex++;

    const isComplete = this.gameState.currentWordIndex >= this.gameState.words.length;

    return {
      correct: isExactMatch,
      score: pronunciationScore,
      totalScore: this.gameState.totalScore,
      complete: isComplete,
      nextWord: isComplete ? null : this.gameState.words[this.gameState.currentWordIndex],
      feedback: feedback,
      targetWord: targetWord,
      spokenWord: spokenWord,
      expectedAnswer: targetWord, // Show correct pronunciation in feedback
      wrongAnswer: spokenWord // Show what user said
    };
  }

  /**
   * Calculate string similarity (Levenshtein distance based)
   */
  calculateStringSimilarity(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;

    if (longer.length === 0) return 1.0;

    const editDistance = this.levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  }

  /**
   * Levenshtein distance calculation
   */
  levenshteinDistance(str1, str2) {
    const matrix = [];

    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[str2.length][str1.length];
  }

  /**
   * End current game
   */
  endGame() {
    const finalScore = this.gameState ? this.gameState.score || this.gameState.totalScore : 0;
    const gameName = this.currentGame ? this.currentGame.name : 'Unknown Game';

    // Clean up Speed Speak timer if active
    if (this.currentGame && this.currentGame.id === 'speed-speak') {
      this.stopSpeedSpeakTimer();
    }

    this.currentGame = null;
    this.gameState = null;

    return {
      gameName,
      finalScore
    };
  }
}

// Export singleton instance
const gamesManager = new GamesManager();
