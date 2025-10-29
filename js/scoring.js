/**
 * Scoring Engine - Calculates scores and manages adaptive difficulty
 */

class ScoringEngine {
  constructor() {
    this.lastScore = 0;
  }

  /**
   * Calculate comprehensive score
   * @param {string} transcription - Student's speech
   * @param {Array} corrections - Grammar/spelling errors
   * @param {Object} aiEvaluation - AI's evaluation
   * @param {string} level - Current difficulty level
   */
  async calculateScore(transcription, corrections, aiEvaluation, level) {
    let score = 100;

    // 1. Grammar penalties (30 points max)
    const grammarPenalty = Math.min(corrections.length * 5, 30);
    score -= grammarPenalty;

    // 2. Length/completeness check (based on level expectations)
    const expectedWordCount = this.getExpectedWordCount(level);
    const actualWordCount = transcription.split(/\s+/).filter(w => w.length > 0).length;

    if (actualWordCount < expectedWordCount * 0.5) {
      score -= 15; // Too short
    } else if (actualWordCount < expectedWordCount * 0.8) {
      score -= 5; // A bit short
    }

    // 3. Vocabulary richness (bonus up to 10 points)
    const uniqueWords = new Set(transcription.toLowerCase().split(/\s+/));
    const vocabularyBonus = Math.min(Math.floor(uniqueWords.size / 5), 10);
    score += vocabularyBonus;

    // 4. Use AI evaluation if available
    if (aiEvaluation && aiEvaluation.score) {
      // Average our calculated score with AI score
      score = Math.round((score + aiEvaluation.score) / 2);
    }

    // Ensure score is in valid range
    score = Math.max(0, Math.min(100, score));

    this.lastScore = score;
    return score;
  }

  /**
   * Get expected word count based on level
   */
  getExpectedWordCount(level) {
    const expectations = {
      beginner: 10,      // 5-15 words
      intermediate: 30,  // 20-40 words
      advanced: 60       // 50-80 words
    };
    return expectations[level] || 20;
  }

  /**
   * Generate detailed feedback
   */
  async generateFeedback(transcription, corrections, aiEvaluation, score, level, imageComparison = null) {
    const feedback = {
      score,
      transcription,
      corrections: [],
      strengths: [],
      improvements: [],
      vocabularySuggestions: [],
      encouragement: ''
    };

    // Format corrections
    feedback.corrections = corrections.map(c => ({
      error: c.error,
      correction: c.correction,
      type: c.type || 'grammar',
      explanation: c.explanation || `Use "${c.correction}" instead of "${c.error}"`
    }));

    // Use AI evaluation if available
    if (aiEvaluation) {
      feedback.strengths = aiEvaluation.strengths || [];
      feedback.improvements = aiEvaluation.improvements || [];
      feedback.encouragement = aiEvaluation.encouragement || this.generateEncouragement(score);
    } else {
      // Generate basic feedback
      feedback.strengths = this.generateStrengths(transcription, corrections, level, imageComparison);
      feedback.improvements = this.generateImprovements(transcription, corrections, level, imageComparison);
      feedback.encouragement = this.generateEncouragement(score);
    }

    // Add image comparison insights to strengths if available
    if (imageComparison && imageComparison.correctElements && imageComparison.correctElements.length > 0) {
      const comparisonStrength = `Image accuracy: ${imageComparison.accuracy}%! You correctly identified: ${imageComparison.correctElements.join(', ')}`;
      feedback.strengths.unshift(comparisonStrength);
      feedback.strengths = feedback.strengths.slice(0, 3); // Keep max 3
    }

    // Add missed elements to improvements if available
    if (imageComparison && imageComparison.missedElements && imageComparison.missedElements.length > 0) {
      const missedImprovement = `You could also mention: ${imageComparison.missedElements.slice(0, 2).join(', ')} which are visible in the image.`;
      feedback.improvements.push(missedImprovement);
      feedback.improvements = feedback.improvements.slice(0, 3); // Keep max 3
    }

    // Vocabulary suggestions using Rewriter API
    try {
      console.log('💬 [Scoring] Getting vocabulary suggestions from Rewriter API...');
      const improvedVersion = await aiEngine.getVocabularySuggestions(transcription);
      if (improvedVersion) {
        feedback.vocabularySuggestions = [improvedVersion];
        console.log('💬 [Scoring] ✅ Vocabulary suggestion received:', improvedVersion);
      } else {
        feedback.vocabularySuggestions = [];
        console.log('💬 [Scoring] No vocabulary improvements needed');
      }
    } catch (error) {
      console.error('❌ [Scoring] Failed to get vocabulary suggestions:', error);
      feedback.vocabularySuggestions = [];
    }

    return feedback;
  }

  /**
   * Generate strengths based on analysis (detailed and specific)
   */
  generateStrengths(transcription, corrections, level, imageComparison = null) {
    const strengths = [];
    const wordCount = transcription.split(/\s+/).length;
    const words = transcription.toLowerCase().split(/\s+/).filter(w => w.length > 0);
    const uniqueWords = new Set(words);

    // Analyze descriptive words used
    const descriptiveWords = words.filter(word =>
      ['like', 'look', 'looks', 'has', 'have', 'is', 'are', 'appears', 'seems', 'dark', 'light', 'red', 'blue', 'black', 'white'].includes(word)
    );

    // Grammar quality
    if (corrections.length === 0) {
      strengths.push("Perfect grammar! You used complete sentences with no errors - excellent English structure.");
    } else if (corrections.length <= 2) {
      strengths.push("Very strong grammar overall. Your sentence structure is clear and only needs minor refinements.");
    }

    // Descriptive language
    if (descriptiveWords.length >= 3) {
      strengths.push(`You used descriptive words like "${descriptiveWords.slice(0, 2).join('", "')}" which helps paint a clear picture!`);
    }

    // Length and completeness
    const expected = this.getExpectedWordCount(level);
    if (wordCount >= expected) {
      strengths.push(`Great job! You spoke ${wordCount} words, giving a thorough and complete description.`);
    } else if (wordCount >= expected * 0.7) {
      strengths.push(`Good length! You provided a solid ${wordCount}-word response covering the main points.`);
    }

    // Vocabulary richness
    const vocabularyRatio = uniqueWords.size / wordCount;
    if (vocabularyRatio > 0.75) {
      strengths.push(`Excellent vocabulary variety! You used ${uniqueWords.size} different words without much repetition.`);
    } else if (vocabularyRatio > 0.6) {
      strengths.push(`Good word variety! You're using diverse vocabulary to express your ideas.`);
    }

    // Specific content recognition
    const contentWords = words.filter(word => word.length > 4 && !['about', 'their', 'would', 'could', 'should', 'there', 'where'].includes(word));
    if (contentWords.length >= 5) {
      strengths.push(`You used specific vocabulary like "${contentWords.slice(0, 2).join('", "')}" which shows attention to detail!`);
    }

    // Ensure at least one strength
    if (strengths.length === 0) {
      strengths.push(`You completed the activity and expressed your ideas - that's the first step to improvement!`);
    }

    return strengths.slice(0, 3); // Max 3
  }

  /**
   * Generate improvements based on analysis (specific and actionable)
   */
  generateImprovements(transcription, corrections, level, imageComparison = null) {
    const improvements = [];
    const wordCount = transcription.split(/\s+/).length;
    const words = transcription.toLowerCase().split(/\s+/).filter(w => w.length > 0);
    const uniqueWords = new Set(words);
    const expected = this.getExpectedWordCount(level);

    // Grammar-specific suggestions
    if (corrections.length > 3) {
      improvements.push(`Try speaking more slowly to reduce grammar errors. You had ${corrections.length} mistakes - practice forming complete sentences before speaking.`);
    } else if (corrections.length > 0) {
      const errorTypes = corrections.map(c => c.type || 'grammar').join(', ');
      improvements.push(`Review the ${corrections.length} ${corrections.length === 1 ? 'correction' : 'corrections'} above to understand common patterns and avoid them next time.`);
    }

    // Length and detail suggestions
    if (wordCount < expected * 0.5) {
      improvements.push(`Try adding more details! You used ${wordCount} words, but aiming for ${Math.floor(expected * 0.8)}-${expected} words will help you practice expressing complete thoughts.`);
    } else if (wordCount < expected * 0.8) {
      improvements.push(`Good length, but try adding a few more descriptive details. Notice colors, textures, actions, or feelings to make your description richer.`);
    }

    // Vocabulary enhancement
    const vocabularyRatio = uniqueWords.size / wordCount;
    if (vocabularyRatio < 0.5) {
      const repeatedWords = words.filter((word, index) => words.indexOf(word) !== index);
      if (repeatedWords.length > 0) {
        improvements.push(`You repeated words like "${repeatedWords[0]}". Try using synonyms - for example, instead of repeating "look," use "appear," "seem," or "resemble."`);
      }
    }

    // Sentence structure variety
    const sentences = transcription.split(/[.!?]+/).filter(s => s.trim().length > 0);
    if (sentences.length === 1 && wordCount > 10) {
      improvements.push("Try breaking your description into 2-3 shorter sentences. This makes your speech clearer and easier to understand.");
    }

    // Descriptive depth
    const hasColorWords = words.some(w => ['red', 'blue', 'green', 'yellow', 'black', 'white', 'dark', 'light', 'bright'].includes(w));
    const hasActionWords = words.some(w => ['running', 'walking', 'sitting', 'standing', 'wearing', 'holding', 'looking'].includes(w));

    if (!hasColorWords && improvements.length < 2) {
      improvements.push("Try describing colors you see. Adding details like 'dark blue' or 'bright red' makes your descriptions more vivid!");
    }

    if (!hasActionWords && improvements.length < 2) {
      improvements.push("Describe actions or states. Words like 'wearing,' 'holding,' 'standing,' or 'appears to be' add life to your descriptions.");
    }

    // Ensure at least one improvement
    if (improvements.length === 0) {
      improvements.push("Try adding more descriptive adjectives and specific details to paint a fuller picture of what you see!");
    }

    return improvements.slice(0, 3); // Max 3
  }

  /**
   * Generate encouraging message based on score (always very positive!)
   */
  generateEncouragement(score) {
    if (score >= 95) {
      return "Outstanding work! You're absolutely amazing! Keep shining! 🌟✨";
    } else if (score >= 85) {
      return "Excellent job! You're doing fantastically well! I'm so proud of you! 🎉🎊";
    } else if (score >= 75) {
      return "Great effort! You're making wonderful progress! Keep up this fantastic work! 💪⭐";
    } else if (score >= 60) {
      return "Good work! You're improving so much! Keep practicing and you're going to be brilliant! 📈🚀";
    } else {
      return "You're doing great by practicing! Every single attempt makes you better and stronger! Keep going, you've got this! 🚀💫";
    }
  }

  /**
   * Check if level should be adjusted
   */
  shouldAdjustLevel(performance) {
    const { consecutiveHighScores, consecutiveLowScores } = performance;

    if (consecutiveHighScores >= 3) {
      return 'up';
    } else if (consecutiveLowScores >= 3) {
      return 'down';
    }

    return 'stay';
  }

  /**
   * Get next level
   */
  getNextLevel(currentLevel, direction) {
    const levels = ['beginner', 'intermediate', 'advanced'];
    const currentIndex = levels.indexOf(currentLevel);

    if (direction === 'up' && currentIndex < levels.length - 1) {
      return levels[currentIndex + 1];
    } else if (direction === 'down' && currentIndex > 0) {
      return levels[currentIndex - 1];
    }

    return currentLevel;
  }
}

// Export singleton instance
const scoringEngine = new ScoringEngine();
