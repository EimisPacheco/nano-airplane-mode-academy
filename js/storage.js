/**
 * Storage Manager - Handles chrome.storage.local operations
 * Stores only activity names and scores (minimal data)
 */

class StorageManager {
  constructor() {
    this.defaultData = {
      profile: {
        currentLevel: 'beginner',
        totalActivities: 0,
        averageScore: 0,
        streak: 0,
        lastActivityDate: null,
        joinDate: new Date().toISOString()
      },
      performance: {
        consecutiveHighScores: 0,
        consecutiveLowScores: 0,
        recentScores: []
      },
      activityHistory: [],
      badges: [],
      settings: {
        soundEnabled: true,
        autoLevelUp: true
      }
    };
  }

  /**
   * Initialize storage with default data if empty
   */
  async init() {
    const data = await this.getAll();
    if (!data || Object.keys(data).length === 0) {
      await this.setAll(this.defaultData);
      return this.defaultData;
    }
    return data;
  }

  /**
   * Get all data from storage
   */
  async getAll() {
    return new Promise((resolve) => {
      chrome.storage.local.get(null, (result) => {
        resolve(result);
      });
    });
  }

  /**
   * Set all data to storage
   */
  async setAll(data) {
    return new Promise((resolve) => {
      chrome.storage.local.set(data, () => {
        resolve();
      });
    });
  }

  /**
   * Get specific key from storage
   */
  async get(key) {
    return new Promise((resolve) => {
      chrome.storage.local.get([key], (result) => {
        resolve(result[key]);
      });
    });
  }

  /**
   * Set specific key in storage
   */
  async set(key, value) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [key]: value }, () => {
        resolve();
      });
    });
  }

  /**
   * Save activity result (name + score only)
   */
  async saveActivity(name, score) {
    const data = await this.getAll();

    // Add to history
    data.activityHistory.push({
      name,
      score,
      timestamp: new Date().toISOString()
    });

    // Update profile stats
    data.profile.totalActivities++;

    // Recalculate average score
    const totalScore = data.activityHistory.reduce((sum, activity) => sum + activity.score, 0);
    data.profile.averageScore = Math.round(totalScore / data.profile.totalActivities);

    // Update streak
    const today = new Date().toDateString();
    const lastDate = data.profile.lastActivityDate ? new Date(data.profile.lastActivityDate).toDateString() : null;

    if (lastDate === today) {
      // Same day, don't change streak
    } else if (lastDate === new Date(Date.now() - 86400000).toDateString()) {
      // Yesterday, increment streak
      data.profile.streak++;
    } else if (!lastDate) {
      // First activity
      data.profile.streak = 1;
    } else {
      // Streak broken
      data.profile.streak = 1;
    }

    data.profile.lastActivityDate = new Date().toISOString();

    // Update performance tracking
    data.performance.recentScores.push(score);
    if (data.performance.recentScores.length > 5) {
      data.performance.recentScores.shift(); // Keep only last 5
    }

    // Track consecutive high/low scores
    if (score >= 85) {
      data.performance.consecutiveHighScores++;
      data.performance.consecutiveLowScores = 0;
    } else if (score < 60) {
      data.performance.consecutiveLowScores++;
      data.performance.consecutiveHighScores = 0;
    } else {
      // Reset both on medium scores
      data.performance.consecutiveHighScores = 0;
      data.performance.consecutiveLowScores = 0;
    }

    await this.setAll(data);
    return data;
  }

  /**
   * Award badge
   */
  async awardBadge(badgeId) {
    const badges = await this.get('badges') || [];
    if (!badges.includes(badgeId)) {
      badges.push(badgeId);
      await this.set('badges', badges);
      return true; // New badge
    }
    return false; // Already had it
  }

  /**
   * Update level
   */
  async updateLevel(newLevel) {
    const profile = await this.get('profile');
    profile.currentLevel = newLevel;
    await this.set('profile', profile);
  }

  /**
   * Reset all data
   */
  async reset() {
    return new Promise((resolve) => {
      chrome.storage.local.clear(() => {
        resolve();
      });
    });
  }

  /**
   * Get activity history
   */
  async getHistory(limit = 10) {
    const history = await this.get('activityHistory') || [];
    return history.slice(-limit).reverse(); // Latest first
  }
}

// Export singleton instance
const storage = new StorageManager();
