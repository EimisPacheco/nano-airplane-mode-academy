/**
 * Audio Capture - Handles live audio recording
 * Uses MediaRecorder API to capture speech
 * Uses Chrome Prompt API for audio transcription (Gemini Nano)
 */

class AudioCapture {
  constructor() {
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.stream = null;
    this.isRecording = false;
    this.onTranscriptionCallback = null;
  }

  /**
   * Check if microphone is available
   */
  async checkMicrophoneAvailability() {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const audioInputs = devices.filter(device => device.kind === 'audioinput');
      return audioInputs.length > 0;
    } catch (error) {
      console.error('Failed to check microphone:', error);
      return false;
    }
  }

  /**
   * Check if microphone permission has been granted
   */
  async checkPermission() {
    try {
      // Try to query permission status
      const permissionStatus = await navigator.permissions.query({ name: 'microphone' });
      return permissionStatus.state === 'granted';
    } catch (error) {
      // Fallback: check storage flag
      const data = await chrome.storage.local.get('microphonePermissionGranted');
      return data.microphonePermissionGranted === true;
    }
  }

  /**
   * Request microphone permission by opening dedicated permission page
   */
  async requestPermission() {
    return new Promise((resolve) => {
      // Open permission request page in a new tab
      chrome.tabs.create({
        url: chrome.runtime.getURL('request-permission.html')
      }, () => {
        // Listen for when permission is granted
        const checkPermission = setInterval(async () => {
          const hasPermission = await this.checkPermission();
          if (hasPermission) {
            clearInterval(checkPermission);
            resolve(true);
          }
        }, 500);

        // Timeout after 30 seconds
        setTimeout(() => {
          clearInterval(checkPermission);
          resolve(false);
        }, 30000);
      });
    });
  }

  /**
   * Start recording audio
   */
  async startRecording() {
    if (this.isRecording) {
      console.warn('Already recording');
      return false;
    }

    try {
      // Check if we have permission first
      const hasPermission = await this.checkPermission();

      if (!hasPermission) {
        // Open permission request page
        throw new Error('PERMISSION_NEEDED');
      }

      // Request microphone access
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        }
      });

      // Create MediaRecorder to capture audio for Prompt API transcription
      const options = { mimeType: 'audio/webm' };
      this.mediaRecorder = new MediaRecorder(this.stream, options);

      this.audioChunks = [];

      // Collect audio data
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      // Handle recording stop
      this.mediaRecorder.onstop = async () => {
        console.log('🎙️ [Audio Capture] Recording stopped');
        console.log('🎙️ [Audio Capture] Audio chunks collected:', this.audioChunks.length);

        // Create audio blob
        const audioBlob = new Blob(this.audioChunks, { type: this.mediaRecorder.mimeType });
        console.log('🎙️ [Audio Capture] Created audio blob:', audioBlob.size, 'bytes');
        this.audioChunks = [];

        // Transcribe using Prompt API with audio
        if (this.onTranscriptionCallback) {
          try {
            console.log('🎙️ [Audio Capture] Transcribing with Prompt API...');
            const transcript = await this.transcribeWithPromptAPI(audioBlob);
            console.log('🎙️ [Audio Capture] Transcript:', transcript);

            // Pass transcript to callback
            await this.onTranscriptionCallback(transcript);
            console.log('🎙️ [Audio Capture] Transcription callback completed');
          } catch (error) {
            console.error('❌ [Audio Capture] Transcription failed:', error);
            // Fallback error message
            await this.onTranscriptionCallback('');
          }
        } else {
          console.warn('⚠️ [Audio Capture] No transcription callback set!');
        }

        // Clean up
        this.cleanup();
      };

      // Start recording
      this.mediaRecorder.start();
      this.isRecording = true;

      console.log('✅ [Audio Capture] Recording started successfully');
      return true;
    } catch (error) {
      console.error('Failed to start recording:', error);
      this.cleanup();
      throw error;
    }
  }

  /**
   * Stop recording audio
   */
  stopRecording() {
    if (!this.isRecording || !this.mediaRecorder) {
      return false;
    }

    this.mediaRecorder.stop();
    this.isRecording = false;
    return true;
  }

  /**
   * Transcribe audio using Prompt API (Chrome AI)
   * This is the official Chrome AI pattern for audio transcription
   */
  async transcribeWithPromptAPI(blob) {
    try {
      console.log('🎤 [Prompt API] Starting audio transcription...');
      console.log('🎤 [Prompt API] Audio blob size:', blob.size, 'bytes');

      // Convert blob to arrayBuffer
      const arrayBuffer = await blob.arrayBuffer();
      console.log('🎤 [Prompt API] ArrayBuffer created, size:', arrayBuffer.byteLength, 'bytes');

      // Check Prompt API availability
      const params = await LanguageModel.params();
      console.log('🎤 [Prompt API] LanguageModel params:', params);

      if (params.available === 'no') {
        throw new Error('LanguageModel not available for audio transcription');
      }

      // Create session with audio input support
      console.log('🎤 [Prompt API] Creating session with audio support...');
      const session = await LanguageModel.create({
        expectedInputs: [{ type: "audio" }],
        temperature: 0.1,
        topK: params.defaultTopK || 3,
      });
      console.log('✅ [Prompt API] Session created');

      // Transcribe using standard non-streaming API
      console.log('🎤 [Prompt API] Starting transcription...');
      const transcript = await session.prompt([
        {
          role: "user",
          content: [
            { type: "text", value: "Transcribe this audio into English text. Provide only the transcription, no additional commentary." },
            { type: "audio", value: arrayBuffer },
          ],
        },
      ]);

      console.log('✅ [Prompt API] Transcription complete:', transcript);

      // Clean up session
      session.destroy();

      return transcript.trim();

    } catch (error) {
      console.error('❌ [Prompt API] Audio transcription failed:', error);
      console.error('❌ [Prompt API] Error details:', error.message);
      throw error;
    }
  }

  /**
   * Set callback for when transcription is ready
   */
  onTranscription(callback) {
    this.onTranscriptionCallback = callback;
  }

  /**
   * Clean up resources
   */
  cleanup() {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    this.mediaRecorder = null;
    this.isRecording = false;
  }

  /**
   * Get audio duration estimate
   */
  getRecordingDuration() {
    // Calculate based on chunks (approximate)
    return this.audioChunks.length * 100; // Rough estimate in ms
  }

  /**
   * Auto-stop after silence (future enhancement)
   * This would use Web Audio API to detect silence
   */
  async enableAutoStop(silenceThreshold = 3000) {
    // TODO: Implement silence detection using AudioContext
    // For now, this is a placeholder for future enhancement
    setTimeout(() => {
      if (this.isRecording) {
        console.log('Auto-stopping after silence threshold');
        this.stopRecording();
      }
    }, silenceThreshold);
  }
}

// Export singleton instance
const audioCapture = new AudioCapture();
