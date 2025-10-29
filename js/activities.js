/**
 * Activities - Defines all learning activities by level
 */

class ActivitiesManager {
  constructor() {
    this.activities = {
      beginner: [
        {
          id: 'b-name-objects',
          name: 'Name That Thing',
          description: 'Look at the image and name the objects you see',
          type: 'name-objects',
          instructions: 'Click "Start Speaking" and name the objects you see in the image. Speak clearly!',
          requiresImage: true,
          expectedWordCount: 10
        },
        {
          id: 'b-describe-simple',
          name: 'Simple Description',
          description: 'Describe what you see using simple words',
          type: 'describe-simple',
          instructions: 'Describe this image in 1-2 simple sentences. What do you see?',
          requiresImage: true,
          expectedWordCount: 15
        },
        {
          id: 'b-colors',
          name: 'Colors & Shapes',
          description: 'Tell me about the colors and shapes',
          type: 'colors',
          instructions: 'What colors and shapes can you see in this image?',
          requiresImage: true,
          expectedWordCount: 10
        }
      ],
      intermediate: [
        {
          id: 'i-describe-scene',
          name: 'Scene Description',
          description: 'Describe the scene in detail',
          type: 'describe-scene',
          instructions: 'Describe this scene in detail. What is happening? Who is there? What are they doing?',
          requiresImage: true,
          expectedWordCount: 30
        },
        {
          id: 'i-tell-story',
          name: 'Story Time',
          description: 'Create a short story about the image',
          type: 'tell-story',
          instructions: 'Look at this image and tell a short story about it. Use past tense!',
          requiresImage: true,
          expectedWordCount: 40
        },
        {
          id: 'i-what-next',
          name: 'What Happens Next?',
          description: 'Predict what happens next',
          type: 'what-next',
          instructions: 'Based on this image, what do you think happens next? Use future tense.',
          requiresImage: true,
          expectedWordCount: 30
        }
      ],
      advanced: [
        {
          id: 'a-analyze-mood',
          name: 'Mood Analysis',
          description: 'Analyze the mood and atmosphere',
          type: 'analyze-mood',
          instructions: 'Analyze the mood and atmosphere of this image. What emotions does it evoke? Why?',
          requiresImage: true,
          expectedWordCount: 60
        },
        {
          id: 'a-cultural-context',
          name: 'Cultural Context',
          description: 'Discuss cultural or social context',
          type: 'cultural-context',
          instructions: 'Discuss the cultural or social context you observe in this image. What does it tell us?',
          requiresImage: true,
          expectedWordCount: 70
        },
        {
          id: 'a-interpret',
          name: 'Interpretation',
          description: 'Interpret meaning or symbolism',
          type: 'interpret',
          instructions: 'What is the deeper meaning or symbolism in this image? Share your interpretation.',
          requiresImage: true,
          expectedWordCount: 60
        }
      ]
    };

    this.currentActivity = null;
    this.currentLevel = 'beginner';
  }

  /**
   * Get activities for specific level
   */
  getActivitiesByLevel(level) {
    return this.activities[level] || this.activities.beginner;
  }

  /**
   * Get random activity for level
   */
  getRandomActivity(level) {
    const activities = this.getActivitiesByLevel(level);
    const randomIndex = Math.floor(Math.random() * activities.length);
    return activities[randomIndex];
  }

  /**
   * Get activity by ID
   */
  getActivityById(id) {
    for (const level in this.activities) {
      const activity = this.activities[level].find(a => a.id === id);
      if (activity) return activity;
    }
    return null;
  }

  /**
   * Set current activity
   */
  setCurrentActivity(activity, level) {
    this.currentActivity = activity;
    this.currentLevel = level;
  }

  /**
   * Get current activity
   */
  getCurrentActivity() {
    return this.currentActivity;
  }

  /**
   * Prepare activity (load image if needed)
   */
  async prepareActivity(activity, level) {
    this.setCurrentActivity(activity, level);

    if (activity.requiresImage) {
      // Load sample emoji/image for this level
      const sampleImage = imageHandler.getRandomSampleImage(level);
      await imageHandler.loadImage(sampleImage); // Pass emoji object directly
    }

    return activity;
  }

  /**
   * Generate activity context for AI evaluation
   */
  getActivityContext() {
    if (!this.currentActivity) return '';

    let context = `Activity: ${this.currentActivity.name}\n`;
    context += `Level: ${this.currentLevel}\n`;
    context += `Instructions: ${this.currentActivity.instructions}\n`;

    if (this.currentActivity.requiresImage) {
      const imageDesc = imageHandler.getCurrentDescription();
      context += `Image contains: ${imageDesc}\n`;
    }

    return context;
  }

  /**
   * Get next suggested activity
   */
  getNextActivity(level) {
    const activities = this.getActivitiesByLevel(level);

    if (!this.currentActivity) {
      return activities[0];
    }

    // Get next activity in sequence
    const currentIndex = activities.findIndex(a => a.id === this.currentActivity.id);
    const nextIndex = (currentIndex + 1) % activities.length;

    return activities[nextIndex];
  }
}

// Export singleton instance
const activitiesManager = new ActivitiesManager();
