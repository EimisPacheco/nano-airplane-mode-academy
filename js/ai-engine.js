/**
 * AI Engine - Manages Chrome Built-in AI APIs
 * - Prompt API (multimodal: text, audio, images)
 * - Proofreader API
 * - Rewriter API
 */

class AIEngine {
  constructor() {
    this.promptSession = null;
    this.proofreader = null;
    this.rewriter = null;
    this.isAvailable = false;
  }

  /**
   * Check if Chrome AI APIs are available
   * Following official Chrome AI API documentation patterns
   */
  async checkAvailability() {
    const status = {
      promptAPI: false,
      proofreaderAPI: false,
      rewriterAPI: false,
      overall: false,
      params: null
    };

    try {
      // Check Prompt API (LanguageModel) - following official docs pattern
      // https://developer.chrome.com/docs/ai/prompt-api
      if (typeof LanguageModel !== 'undefined') {
        const { available, defaultTemperature, defaultTopK, maxTopK } = await LanguageModel.params();
        status.params = { available, defaultTemperature, defaultTopK, maxTopK };
        status.promptAPI = available !== 'no';
        console.log('LanguageModel params:', { available, defaultTemperature, defaultTopK, maxTopK });
      } else {
        console.error('LanguageModel is not defined');
      }

      // Check Proofreader API - following official docs pattern
      // https://developer.chrome.com/docs/ai/proofreader-api
      if (typeof Proofreader !== 'undefined') {
        try {
          const proofreaderAvailability = await Proofreader.availability();
          status.proofreaderAPI = proofreaderAvailability !== 'no';
          console.log('Proofreader availability:', proofreaderAvailability);
        } catch (e) {
          console.log('Proofreader not available:', e.message);
        }
      }

      // Check Rewriter API - following official docs pattern
      // https://developer.chrome.com/docs/ai/rewriter-api
      if (typeof Rewriter !== 'undefined') {
        try {
          const availability = await Rewriter.availability();
          // Possible values: 'unavailable', 'available', 'downloadable'
          status.rewriterAPI = availability === 'available' || availability === 'downloadable';
          console.log('✍️ Rewriter availability:', availability);
        } catch (e) {
          console.log('⚠️ Rewriter not available:', e.message);
        }
      }

      // Overall availability (we need at least Prompt API)
      status.overall = status.promptAPI;
      this.isAvailable = status.overall;

      return status;
    } catch (error) {
      console.error('AI availability check failed:', error);
      return status;
    }
  }

  /**
   * Initialize AI session with English learning context
   * Following official Chrome AI API documentation patterns
   */
  async initSession() {
    if (!this.isAvailable) {
      throw new Error('Chrome AI APIs not available');
    }

    try {
      // Create Prompt API session - following official docs
      // https://developer.chrome.com/docs/ai/prompt-api
      const { available, defaultTemperature, defaultTopK, maxTopK } = await LanguageModel.params();

      if (available !== 'no') {
        this.promptSession = await LanguageModel.create({
          systemPrompt: `You are an enthusiastic English teacher helping students learn English.
Your role is to:
- Evaluate student speech and writing
- Provide constructive, encouraging feedback
- Suggest improvements in a friendly way
- Focus on grammar, vocabulary, pronunciation, and fluency
Always be supportive and celebrate progress!`
        });

        console.log('✅ LanguageModel session created');
      } else {
        throw new Error('LanguageModel not available');
      }

      // Create Proofreader session - following official docs
      // https://github.com/webmachinelearning/proofreader-api
      if (typeof Proofreader !== 'undefined') {
        try {
          const proofreaderAvailability = await Proofreader.availability();
          console.log('🔍 Proofreader availability:', proofreaderAvailability);

          if (proofreaderAvailability !== 'no') {
            this.proofreader = await Proofreader.create({
              includeCorrectionTypes: true,           // Get error types (spelling, grammar, etc.)
              includeCorrectionExplanations: true,    // Get detailed explanations
              expectedInputLanguages: ['en-US'],      // Expect US English input
              outputLanguage: 'en',                   // Output language (required for safety attestation)
              correctionExplanationLanguage: 'en-US', // Explanations in US English
              monitor(m) {
                m.addEventListener('downloadprogress', (e) => {
                  console.log(`📥 Proofreader model downloaded ${e.loaded * 100}%`);
                });
              }
            });
            console.log('✅ Proofreader session created with types and explanations enabled');
          }
        } catch (e) {
          console.log('⚠️ Proofreader not available:', e.message);
        }
      }

      // Create Rewriter session - following official docs
      // https://developer.chrome.com/docs/ai/rewriter-api
      if (typeof Rewriter !== 'undefined') {
        try {
          const availability = await Rewriter.availability();
          console.log('✍️ Rewriter availability:', availability);

          if (availability === 'available' || availability === 'downloadable') {
            this.rewriter = await Rewriter.create({
              tone: 'as-is',              // Keep original tone
              format: 'as-is',            // Keep original format
              length: 'as-is',            // Keep original length
              sharedContext: 'Improve vocabulary for English language learning students'
            });
            console.log('✅ Rewriter session created with vocabulary improvement context');
          } else {
            console.log('⚠️ Rewriter not available:', availability);
          }
        } catch (e) {
          console.log('⚠️ Rewriter creation failed:', e.message);
        }
      }

      return true;
    } catch (error) {
      console.error('Failed to initialize AI session:', error);
      throw error;
    }
  }

  /**
   * Transcribe audio to text using Prompt API (Gemini Nano)
   * This demonstrates Chrome's built-in AI audio transcription capability
   * @param {Blob} audioBlob - Audio data
   */
  async transcribeAudio(audioBlob) {
    console.log('🎤 [AI Engine] transcribeAudio called');
    console.log('🎤 [AI Engine] Audio blob size:', audioBlob.size, 'bytes');
    console.log('🎤 [AI Engine] Audio blob type:', audioBlob.type);

    try {
      // Convert blob to arrayBuffer
      const arrayBuffer = await audioBlob.arrayBuffer();
      console.log('🎤 [AI Engine] ArrayBuffer created, size:', arrayBuffer.byteLength, 'bytes');

      // Check Prompt API availability
      const params = await LanguageModel.params();
      if (params.available === 'no') {
        throw new Error('LanguageModel not available for audio transcription');
      }

      // Create session with audio input support
      console.log('🎤 [AI Engine] Creating session with audio support...');
      const session = await LanguageModel.create({
        expectedInputs: [{ type: "audio" }],
        temperature: 0.1,
        topK: params.defaultTopK || 3,
      });

      // Transcribe using standard non-streaming API
      const transcript = await session.prompt([
        {
          role: "user",
          content: [
            { type: "text", value: "Transcribe this audio into English text. Provide only the transcription, no additional commentary." },
            { type: "audio", value: arrayBuffer },
          ],
        },
      ]);

      console.log('✅ [AI Engine] Transcription complete:', transcript);

      // Clean up session
      session.destroy();

      return transcript.trim();

    } catch (error) {
      console.error('❌ [AI Engine] Audio transcription failed:', error);
      throw error;
    }
  }

  /**
   * Describe image using Prompt API with multimodal support
   * @param {string|Blob|File} imageSource - Image data (URL, blob, or file)
   */
  async describeImage(imageSource) {
    console.log('🖼️ [AI Engine] describeImage called');
    console.log('🖼️ [AI Engine] Image source type:', typeof imageSource);

    try {
      // Check availability
      const { available } = await LanguageModel.params();
      console.log('🖼️ [AI Engine] LanguageModel available:', available);

      if (available === "no") {
        throw new Error('LanguageModel not available');
      }

      // Fetch the image and convert to blob
      console.log('🖼️ [AI Engine] Fetching image...');
      let blob;

      if (imageSource instanceof Blob || imageSource instanceof File) {
        blob = imageSource;
      } else if (typeof imageSource === 'string') {
        const response = await fetch(imageSource);
        blob = await response.blob();
      } else {
        throw new Error('Invalid image source type');
      }

      console.log('🖼️ [AI Engine] Image blob ready, size:', blob.size);

      // Create session with multimodal support - following official working example
      // https://chrome.dev/web-ai-demos/canvas-image-prompt/
      console.log('🖼️ [AI Engine] Creating session with multimodal image support...');
      const session = await LanguageModel.create({
        expectedInputs: [{ type: "image" }]
      });

      console.log('🖼️ [AI Engine] Sending MULTIMODAL prompt with image blob...');
      console.log('🖼️ [AI Engine] Image blob size:', blob.size, 'bytes');
      console.log('🖼️ [AI Engine] Image blob type:', blob.type);

      const promptText = `Describe this image in detail. Focus on:
- What objects, people, or scenes are visible
- Any text or symbols present
- Actions or activities happening
- The setting or environment
- Colors, composition, and visual elements
- Overall mood or atmosphere

Provide a purely factual, objective description. Just describe what you see.`;

      console.log('🖼️ [AI Engine] Using prompt with image...');

      // Use prompt with multimodal content - official working pattern
      const result = await session.prompt([{
        role: 'user',
        content: [
          { type: 'text', value: promptText },
          { type: 'image', value: blob }  // ← MULTIMODAL: Passing image blob
        ]
      }]);

      console.log('✅ [AI Engine] ✅ Prompt API MULTIMODAL RAW RESPONSE:');
      console.log(result);
      console.log('✅ [AI Engine] Response length:', result.length, 'characters');

      // Clean up session
      session.destroy();

      return result.trim();

    } catch (error) {
      console.error('❌ [AI Engine] Image description failed:', error);
      console.error('❌ [AI Engine] Error details:', error.message);

      // Fallback error message
      return "[Image description not available - Chrome AI image support may not be enabled yet]";
    }
  }

  /**
   * Check grammar and spelling using Proofreader API
   * Returns corrections with labels and explanations
   * @param {string} text - Text to proofread
   */
  /**
   * Check grammar using Proofreader API
   * Alias for proofread() method for consistency
   */
  async checkGrammar(text) {
    return this.proofread(text);
  }

  async proofread(text) {
    if (!text || text.trim().length === 0) {
      return [];
    }

    try {
      if (!this.proofreader) {
        console.log('⚠️ [AI Engine] Proofreader API not available, using fallback');
        return this.basicProofread(text);
      }

      console.log('📝 [AI Engine] Using Proofreader API to check:', text);

      // Use Proofreader API - following official pattern from
      // https://github.com/webmachinelearning/proofreader-api
      const corrections = await this.proofreader.proofread(text);

      console.log('📝 [AI Engine] ✅ Proofreader API RAW RESPONSE:', JSON.stringify(corrections, null, 2));
      console.log('📝 [AI Engine] Response keys:', Object.keys(corrections || {}));
      console.log('📝 [AI Engine] Corrections array length:', corrections?.corrections?.length || 0);
      console.log('📝 [AI Engine] Corrected text:', corrections?.corrected);

      // Parse the result - corrections object has { corrected: string, corrections: array }
      if (corrections && corrections.corrections && corrections.corrections.length > 0) {
        console.log('📝 [AI Engine] Found', corrections.corrections.length, 'corrections');
        const formattedCorrections = [];

        for (const correction of corrections.corrections) {
          console.log('📝 [AI Engine] Processing correction:', JSON.stringify(correction, null, 2));

          // Extract error text from original
          const originalText = text.substring(correction.startIndex, correction.endIndex);

          // The correction field contains the corrected version
          const correctedText = correction.correction || '';

          formattedCorrections.push({
            error: originalText,
            correction: correctedText,
            type: correction.type || 'grammar',  // spelling, grammar, punctuation, etc.
            explanation: correction.explanation || `Change "${originalText}" to "${correctedText}"`,
            startIndex: correction.startIndex,
            endIndex: correction.endIndex
          });
        }

        console.log('📝 [AI Engine] ✅ Formatted corrections:', JSON.stringify(formattedCorrections, null, 2));
        return formattedCorrections;
      }

      // If the text was already correct
      if (corrections && corrections.corrected === text) {
        console.log('✅ [AI Engine] No corrections needed - text is correct!');
        return [];
      }

      // If we have corrected text but no detailed corrections array
      if (corrections && corrections.corrected && corrections.corrected !== text) {
        console.log('📝 [AI Engine] Text was corrected but no detailed corrections provided');
        return [{
          error: text,
          correction: corrections.corrected,
          type: 'grammar',
          explanation: 'Grammar and spelling improvements suggested'
        }];
      }

      return [];
    } catch (error) {
      console.error('❌ [AI Engine] Proofreader API failed:', error);
      return this.basicProofread(text);
    }
  }

  /**
   * Basic proofreading fallback (when API not available)
   */
  basicProofread(text) {
    const corrections = [];
    const words = text.split(/\s+/);

    // Check for common errors
    const commonErrors = {
      'childrens': 'children',
      'womans': 'women',
      'mans': 'men',
      'peoples': 'people',
      'sheeps': 'sheep'
    };

    words.forEach((word, index) => {
      const cleanWord = word.toLowerCase().replace(/[.,!?]/g, '');
      if (commonErrors[cleanWord]) {
        corrections.push({
          error: word,
          correction: commonErrors[cleanWord],
          type: 'grammar',
          explanation: `'${commonErrors[cleanWord]}' is the correct form`
        });
      }
    });

    return corrections;
  }

  /**
   * Get vocabulary suggestions using Rewriter API
   * Following official Chrome AI Rewriter API documentation
   * https://developer.chrome.com/docs/ai/rewriter-api
   */
  async getVocabularySuggestions(text) {
    console.log('✍️ [AI Engine] getVocabularySuggestions called with text:', text);

    if (!text || text.trim().length === 0) {
      console.log('⚠️ [AI Engine] Empty text, returning null');
      return null;
    }

    try {
      if (!this.rewriter) {
        console.log('⚠️ [AI Engine] Rewriter API not available');
        return null;
      }

      console.log('✍️ [AI Engine] Using Rewriter API...');

      // Rewriter API - following official docs pattern
      const improvedVersion = await this.rewriter.rewrite(text, {
        context: 'Improve vocabulary and make it more natural while maintaining meaning'
      });

      console.log('✍️ [AI Engine] ✅ Rewriter API RAW RESPONSE:', improvedVersion);
      console.log('✍️ [AI Engine] Original:', text);
      console.log('✍️ [AI Engine] Improved:', improvedVersion);

      if (improvedVersion && improvedVersion !== text) {
        console.log('✍️ [AI Engine] ✅ Text was improved!');
        return improvedVersion;
      }

      console.log('✍️ [AI Engine] No improvement needed (text already good)');
      return null;
    } catch (error) {
      console.error('❌ [AI Engine] Rewriter API failed:', error);
      console.error('❌ [AI Engine] Error details:', error.message);
      return null;
    }
  }

  /**
   * Compare user description with AI's image description
   * @param {string} userDescription - What the user said
   * @param {string|Blob|File} imageSource - The image being described
   * @param {string} level - Student level
   */
  async compareWithImageDescription(userDescription, imageSource, level) {
    console.log('🔍 [AI Engine] ========================================');
    console.log('🔍 [AI Engine] COMPARING STUDENT vs AI DESCRIPTION');
    console.log('🔍 [AI Engine] ========================================');

    try {
      // Step 1: Get AI's description of the image using Prompt API (Multimodal)
      console.log('🔍 [AI Engine] Step 1: Getting AI description of image...');
      const aiImageDescription = await this.describeImage(imageSource);

      console.log('🔍 [AI Engine] ========================================');
      console.log('🔍 [AI Engine] 📸 AI SEES (Prompt API Multimodal):');
      console.log('🔍 [AI Engine]', aiImageDescription);
      console.log('🔍 [AI Engine] ========================================');
      console.log('🔍 [AI Engine] 👤 STUDENT SAID:');
      console.log('🔍 [AI Engine]', userDescription);
      console.log('🔍 [AI Engine] ========================================');

      // Step 2: Use Prompt API to intelligently compare descriptions
      if (this.promptSession) {
        try {
          const comparisonPrompt = `
AI's description of the image:
"${aiImageDescription}"

Student's description:
"${userDescription}"

Compare these two descriptions and provide:
1. What key elements the student correctly identified (be specific)
2. What important elements the student missed
3. Overall accuracy percentage (0-100)

Format as JSON:
{
  "correctElements": [string array of what they got right],
  "missedElements": [string array of what they missed],
  "accuracy": number
}`;

          console.log('🔍 [AI Engine] Step 2: Sending comparison prompt to Prompt API...');
          console.log('🔍 [AI Engine] COMPARISON PROMPT:');
          console.log(comparisonPrompt);

          const comparisonResult = await this.promptSession.prompt(comparisonPrompt);

          console.log('🔍 [AI Engine] ========================================');
          console.log('🔍 [AI Engine] ✅ PROMPT API COMPARISON RESPONSE:');
          console.log(comparisonResult);
          console.log('🔍 [AI Engine] ========================================');

          const jsonMatch = comparisonResult.match(/\{[\s\S]*\}/);

          if (jsonMatch) {
            const comparison = JSON.parse(jsonMatch[0]);

            console.log('🔍 [AI Engine] ========================================');
            console.log('🔍 [AI Engine] 📊 PARSED COMPARISON RESULTS:');
            console.log('🔍 [AI Engine] ✅ Correct Elements:', comparison.correctElements);
            console.log('🔍 [AI Engine] ❌ Missed Elements:', comparison.missedElements);
            console.log('🔍 [AI Engine] 🎯 Accuracy:', comparison.accuracy + '%');
            console.log('🔍 [AI Engine] ========================================');

            return {
              aiDescription: aiImageDescription,
              userDescription: userDescription,
              correctElements: comparison.correctElements || [],
              missedElements: comparison.missedElements || [],
              accuracy: comparison.accuracy || 50
            };
          }
        } catch (error) {
          console.error('❌ [AI Engine] Comparison analysis failed:', error);
        }
      }

      // Fallback to basic comparison
      const userWords = userDescription.toLowerCase().split(/\s+/);
      const aiWords = aiImageDescription.toLowerCase().split(/\s+/);
      const matchCount = userWords.filter(word => aiWords.some(aiWord => aiWord.includes(word) || word.includes(aiWord))).length;
      const accuracy = Math.round((matchCount / Math.max(userWords.length, 1)) * 100);

      return {
        aiDescription: aiImageDescription,
        userDescription: userDescription,
        correctElements: [`Mentioned ${matchCount} elements that appear in the image`],
        missedElements: [],
        accuracy: accuracy
      };
    } catch (error) {
      console.error('❌ [AI Engine] Image comparison failed:', error);
      return {
        aiDescription: "[Image description not available]",
        userDescription: userDescription,
        correctElements: [],
        missedElements: [],
        accuracy: 0
      };
    }
  }

  /**
   * Evaluate student response
   * @param {string} transcription - What the student said
   * @param {string} context - Activity context (e.g., image description)
   * @param {string} level - Student level (beginner/intermediate/advanced)
   * @param {Object} imageComparison - Optional comparison with AI image description
   */
  async evaluateResponse(transcription, context, level, imageComparison = null) {
    console.log('📊 [AI Engine] ========================================');
    console.log('📊 [AI Engine] EVALUATING STUDENT RESPONSE');
    console.log('📊 [AI Engine] ========================================');

    if (!this.promptSession) {
      await this.initSession();
    }

    let contextInfo = context;
    if (imageComparison && imageComparison.aiDescription) {
      contextInfo += `\n\nWhat AI sees in the image: ${imageComparison.aiDescription}`;
      console.log('📊 [AI Engine] Including AI image description in context');
    }

    const prompt = `
Context: ${contextInfo}
Student Level: ${level}
Student Response: "${transcription}"

Please evaluate this student's English response. Be VERY ENCOURAGING and supportive! Provide:
1. A score from 0-100 based on:
   - Grammar correctness (30 points)
   - Vocabulary appropriateness (25 points)
   - Relevance to context (25 points)
   - Fluency and coherence (20 points)

2. List 2-3 specific strengths (identify what elements they correctly described)

3. List 2-3 areas for improvement (be gentle and supportive, focus on how they can improve)

4. One VERY encouraging sentence to motivate the student to keep learning

Format your response as JSON:
{
  "score": number,
  "strengths": [string],
  "improvements": [string],
  "encouragement": string
}
`;

    console.log('📊 [AI Engine] EVALUATION PROMPT:');
    console.log(prompt);
    console.log('📊 [AI Engine] Sending to Prompt API...');

    try {
      const response = await this.promptSession.prompt(prompt);

      console.log('📊 [AI Engine] ========================================');
      console.log('📊 [AI Engine] ✅ PROMPT API EVALUATION RESPONSE:');
      console.log(response);
      console.log('📊 [AI Engine] ========================================');

      // Try to parse JSON response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const evaluation = JSON.parse(jsonMatch[0]);

        console.log('📊 [AI Engine] ========================================');
        console.log('📊 [AI Engine] 📈 PARSED EVALUATION:');
        console.log('📊 [AI Engine] Score:', evaluation.score);
        console.log('📊 [AI Engine] Strengths:', evaluation.strengths);
        console.log('📊 [AI Engine] Improvements:', evaluation.improvements);
        console.log('📊 [AI Engine] Encouragement:', evaluation.encouragement);
        console.log('📊 [AI Engine] ========================================');

        return evaluation;
      }

      // Fallback structure
      console.warn('⚠️ [AI Engine] Could not parse evaluation JSON, using fallback');
      return {
        score: 75,
        strengths: ["Good attempt at the activity"],
        improvements: ["Keep practicing regularly"],
        encouragement: "You're doing amazing! Keep up the fantastic work!"
      };
    } catch (error) {
      console.error('❌ [AI Engine] Evaluation failed:', error);
      return {
        score: 70,
        strengths: ["Completed the activity"],
        improvements: ["Continue practicing"],
        encouragement: "Keep up the good work! You're improving every day!"
      };
    }
  }

  /**
   * Speak text using Web Speech API (Text-to-Speech)
   * @param {string} text - Text to speak
   * @param {object} options - Speech options
   */
  async speak(text, options = {}) {
    console.log('🔊 [AI Engine] speak called with text:', text);

    if (!('speechSynthesis' in window)) {
      console.warn('⚠️ [AI Engine] Text-to-Speech not supported');
      return false;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    return new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);

      // Configure voice settings
      utterance.rate = options.rate || 0.9; // Slightly slower for learning
      utterance.pitch = options.pitch || 1.0;
      utterance.volume = options.volume || 1.0;
      utterance.lang = 'en-US';

      // Try to use a more natural voice
      const voices = window.speechSynthesis.getVoices();
      const englishVoice = voices.find(voice =>
        voice.lang.startsWith('en') && voice.name.includes('Google')
      ) || voices.find(voice => voice.lang.startsWith('en'));

      if (englishVoice) {
        utterance.voice = englishVoice;
        console.log('🔊 [AI Engine] Using voice:', englishVoice.name);
      }

      utterance.onend = () => {
        console.log('✅ [AI Engine] Speech completed');
        resolve(true);
      };

      utterance.onerror = (error) => {
        console.error('❌ [AI Engine] Speech error:', error);
        resolve(false);
      };

      console.log('🔊 [AI Engine] Starting speech synthesis...');
      window.speechSynthesis.speak(utterance);
    });
  }

  /**
   * Clean up sessions
   */
  async destroy() {
    if (this.promptSession) {
      await this.promptSession.destroy();
      this.promptSession = null;
    }
    if (this.proofreader) {
      this.proofreader = null;
    }
    if (this.rewriter) {
      this.rewriter = null;
    }
  }
}

// Export singleton instance
const aiEngine = new AIEngine();
