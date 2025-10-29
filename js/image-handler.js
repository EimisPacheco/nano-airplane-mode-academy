/**
 * Image Handler - Manages images for activities
 * - Pre-loaded sample images (bundled with extension)
 * - User-uploaded images
 * - AI-powered image descriptions
 */

class ImageHandler {
  constructor() {
    // Sample objects with emoji representations (no actual images needed!)
    this.sampleImages = {
      beginner: [
        // Animals
        { id: 'b1', emoji: '🐕', description: 'dog', name: 'Dog' },
        { id: 'b2', emoji: '🐱', description: 'cat', name: 'Cat' },
        { id: 'b3', emoji: '🐘', description: 'elephant', name: 'Elephant' },
        { id: 'b4', emoji: '🦁', description: 'lion', name: 'Lion' },
        { id: 'b5', emoji: '🐯', description: 'tiger', name: 'Tiger' },
        { id: 'b6', emoji: '🐼', description: 'panda', name: 'Panda' },
        { id: 'b7', emoji: '🐰', description: 'rabbit', name: 'Rabbit' },
        { id: 'b8', emoji: '🐻', description: 'bear', name: 'Bear' },
        { id: 'b9', emoji: '🐸', description: 'frog', name: 'Frog' },
        { id: 'b10', emoji: '🐵', description: 'monkey', name: 'Monkey' },

        // Food
        { id: 'b11', emoji: '🍎', description: 'apple', name: 'Apple' },
        { id: 'b12', emoji: '🍕', description: 'pizza', name: 'Pizza' },
        { id: 'b13', emoji: '🍔', description: 'hamburger', name: 'Hamburger' },
        { id: 'b14', emoji: '🍰', description: 'cake', name: 'Cake' },
        { id: 'b15', emoji: '🍌', description: 'banana', name: 'Banana' },
        { id: 'b16', emoji: '🍉', description: 'watermelon', name: 'Watermelon' },
        { id: 'b17', emoji: '🍪', description: 'cookie', name: 'Cookie' },
        { id: 'b18', emoji: '🍦', description: 'ice cream', name: 'Ice Cream' },
        { id: 'b19', emoji: '☕', description: 'coffee', name: 'Coffee' },
        { id: 'b20', emoji: '🥤', description: 'drink', name: 'Drink' },

        // Objects
        { id: 'b21', emoji: '🚗', description: 'car', name: 'Car' },
        { id: 'b22', emoji: '✈️', description: 'airplane', name: 'Airplane' },
        { id: 'b23', emoji: '🚲', description: 'bicycle', name: 'Bicycle' },
        { id: 'b24', emoji: '⚽', description: 'ball', name: 'Ball' },
        { id: 'b25', emoji: '🎈', description: 'balloon', name: 'Balloon' },
        { id: 'b26', emoji: '🎁', description: 'gift', name: 'Gift' },
        { id: 'b27', emoji: '📱', description: 'phone', name: 'Phone' },
        { id: 'b28', emoji: '💻', description: 'computer', name: 'Computer' },
        { id: 'b29', emoji: '⌚', description: 'watch', name: 'Watch' },
        { id: 'b30', emoji: '📚', description: 'books', name: 'Books' },

        // Nature
        { id: 'b31', emoji: '☀️', description: 'sun', name: 'Sun' },
        { id: 'b32', emoji: '🌙', description: 'moon', name: 'Moon' },
        { id: 'b33', emoji: '⭐', description: 'star', name: 'Star' },
        { id: 'b34', emoji: '🌳', description: 'tree', name: 'Tree' },
        { id: 'b35', emoji: '🌸', description: 'flower', name: 'Flower' },
        { id: 'b36', emoji: '🌈', description: 'rainbow', name: 'Rainbow' },
        { id: 'b37', emoji: '☁️', description: 'cloud', name: 'Cloud' },
        { id: 'b38', emoji: '🔥', description: 'fire', name: 'Fire' },
        { id: 'b39', emoji: '💧', description: 'water', name: 'Water' },
        { id: 'b40', emoji: '🌊', description: 'wave', name: 'Wave' },

        // Buildings & Places
        { id: 'b41', emoji: '🏠', description: 'house', name: 'House' },
        { id: 'b42', emoji: '🏫', description: 'school', name: 'School' },
        { id: 'b43', emoji: '🏥', description: 'hospital', name: 'Hospital' },
        { id: 'b44', emoji: '⛪', description: 'church', name: 'Church' },
        { id: 'b45', emoji: '🏰', description: 'castle', name: 'Castle' },

        // Music & Entertainment
        { id: 'b46', emoji: '🎵', description: 'music', name: 'Music' },
        { id: 'b47', emoji: '🎸', description: 'guitar', name: 'Guitar' },
        { id: 'b48', emoji: '🎹', description: 'piano', name: 'Piano' },
        { id: 'b49', emoji: '🎨', description: 'art', name: 'Art' },
        { id: 'b50', emoji: '🎮', description: 'video game', name: 'Video Game' }
      ],
      intermediate: [
        // Outdoor Scenes
        { id: 'i1', emoji: '🏞️', description: 'park scene', name: 'Park Scene', details: 'A peaceful park with trees, grass, and people relaxing' },
        { id: 'i2', emoji: '🏖️', description: 'beach', name: 'Beach', details: 'A sandy beach with ocean waves and blue sky' },
        { id: 'i3', emoji: '🏔️', description: 'mountains', name: 'Mountains', details: 'Majestic mountain peaks with snow and hiking trails' },
        { id: 'i4', emoji: '🌋', description: 'volcano', name: 'Volcano', details: 'An active volcano with smoke and lava' },
        { id: 'i5', emoji: '🏕️', description: 'camping', name: 'Camping', details: 'Campsite with tents, campfire, and outdoor activities' },

        // Urban Scenes
        { id: 'i6', emoji: '🌆', description: 'city street', name: 'City Street', details: 'A busy urban street with buildings, cars, and pedestrians' },
        { id: 'i7', emoji: '🏢', description: 'office building', name: 'Office Building', details: 'A modern workspace with desks, computers, and workers' },
        { id: 'i8', emoji: '🏪', description: 'convenience store', name: 'Convenience Store', details: 'Small shop with products and customers' },
        { id: 'i9', emoji: '🏨', description: 'hotel', name: 'Hotel', details: 'Luxury accommodation building with guests' },
        { id: 'i10', emoji: '🏦', description: 'bank', name: 'Bank', details: 'Financial institution with tellers and customers' },

        // Entertainment & Culture
        { id: 'i11', emoji: '🎪', description: 'carnival', name: 'Carnival', details: 'Colorful tents, rides, and entertainment' },
        { id: 'i12', emoji: '🎬', description: 'movie theater', name: 'Movie Theater', details: 'Cinema with big screen and audience' },
        { id: 'i13', emoji: '🎡', description: 'ferris wheel', name: 'Ferris Wheel', details: 'Large rotating amusement ride at fairground' },
        { id: 'i14', emoji: '🎢', description: 'roller coaster', name: 'Roller Coaster', details: 'Thrilling amusement park ride with loops' },
        { id: 'i15', emoji: '🏛️', description: 'museum', name: 'Museum', details: 'Art gallery with paintings and sculptures' },

        // Dining & Food
        { id: 'i16', emoji: '🍽️', description: 'restaurant', name: 'Restaurant', details: 'People dining at tables with food and drinks' },
        { id: 'i17', emoji: '🍳', description: 'kitchen', name: 'Kitchen', details: 'Cooking area with appliances and food preparation' },
        { id: 'i18', emoji: '🎂', description: 'birthday party', name: 'Birthday Party', details: 'Celebration with cake, balloons, and guests' },

        // Transportation
        { id: 'i19', emoji: '🚆', description: 'train station', name: 'Train Station', details: 'Platform with trains and commuters' },
        { id: 'i20', emoji: '✈️', description: 'airport', name: 'Airport', details: 'Terminal with airplanes and travelers' },
        { id: 'i21', emoji: '⛵', description: 'sailing', name: 'Sailing', details: 'Sailboat on the ocean with wind and waves' },
        { id: 'i22', emoji: '🚁', description: 'helicopter', name: 'Helicopter', details: 'Flying aircraft in the sky' }
      ],
      advanced: [
        // Cultural & Historical
        { id: 'a1', emoji: '🎭', description: 'theater performance', name: 'Theater Performance', details: 'Actors on stage performing a dramatic scene with elaborate costumes and lighting' },
        { id: 'a2', emoji: '🗽', description: 'landmark', name: 'Famous Landmark', details: 'An iconic monument in an urban setting with tourists and historical architecture' },
        { id: 'a3', emoji: '🏛️', description: 'ancient ruins', name: 'Ancient Ruins', details: 'Historical archaeological site with weathered stone columns and architectural remnants' },
        { id: 'a4', emoji: '🕌', description: 'mosque', name: 'Mosque', details: 'Islamic place of worship with domes and minarets, showcasing traditional architecture' },
        { id: 'a5', emoji: '⛩️', description: 'shrine', name: 'Shrine', details: 'Traditional Japanese torii gate at sacred site' },

        // Urban & Modern
        { id: 'a6', emoji: '🌃', description: 'night cityscape', name: 'Night Cityscape', details: 'City skyline at night with illuminated skyscrapers and bustling streets' },
        { id: 'a7', emoji: '🌉', description: 'bridge at night', name: 'Bridge at Night', details: 'Suspension bridge with lights reflecting on water below' },
        { id: 'a8', emoji: '🏙️', description: 'metropolitan area', name: 'Metropolitan Area', details: 'Dense urban landscape with diverse architecture and infrastructure' },

        // Art & Expression
        { id: 'a9', emoji: '🎨', description: 'abstract art', name: 'Abstract Art', details: 'Modern artistic composition with geometric shapes, vibrant colors, and symbolic meaning' },
        { id: 'a10', emoji: '🎪', description: 'circus performance', name: 'Circus Performance', details: 'Acrobats and performers showcasing skills under the big top' },
        { id: 'a11', emoji: '🎼', description: 'musical composition', name: 'Musical Composition', details: 'Symphony orchestra performing classical music' },
        { id: 'a12', emoji: '🎬', description: 'film production', name: 'Film Production', details: 'Movie set with cameras, lights, and crew working on a scene' },

        // Science & Technology
        { id: 'a13', emoji: '🔬', description: 'laboratory', name: 'Laboratory', details: 'Scientific research facility with equipment and experiments' },
        { id: 'a14', emoji: '🚀', description: 'space exploration', name: 'Space Exploration', details: 'Rocket launch or spacecraft in orbit exploring the cosmos' },
        { id: 'a15', emoji: '🤖', description: 'robotics', name: 'Robotics', details: 'Advanced robots and artificial intelligence technology' },

        // Nature & Environment
        { id: 'a16', emoji: '🌌', description: 'galaxy', name: 'Galaxy', details: 'Cosmic view of stars, nebulae, and celestial bodies in space' },
        { id: 'a17', emoji: '🌪️', description: 'tornado', name: 'Tornado', details: 'Powerful rotating storm system touching down on land' },
        { id: 'a18', emoji: '🦋', description: 'metamorphosis', name: 'Metamorphosis', details: 'Butterfly transformation representing change and growth' }
      ]
    };

    this.currentImage = null;
    this.currentDescription = null;
  }

  /**
   * Get random sample image for level
   */
  getRandomSampleImage(level) {
    const images = this.sampleImages[level] || this.sampleImages.beginner;
    const randomIndex = Math.floor(Math.random() * images.length);
    return images[randomIndex];
  }

  /**
   * Load image/emoji representation
   * @param {Object|String|File} imageSource - Can be emoji object, path string, or File object
   * @param {boolean} isUserUpload - Whether this is a user-uploaded file
   */
  async loadImage(imageSource, isUserUpload = false) {
    try {
      // Handle emoji-based object (new method)
      if (typeof imageSource === 'object' && imageSource.emoji) {
        this.currentDescription = imageSource.description;

        this.currentImage = {
          emoji: imageSource.emoji,
          name: imageSource.name,
          description: imageSource.description,
          details: imageSource.details || null,
          isEmoji: true,
          isUserUpload: false
        };

        return this.currentImage;
      }

      // Handle user-uploaded image file
      if (isUserUpload) {
        const imageBlob = imageSource;

        // Get AI description for user uploads
        this.currentDescription = await aiEngine.describeImage(imageBlob);

        // Create object URL for display
        this.currentImage = {
          url: URL.createObjectURL(imageBlob),
          description: this.currentDescription,
          isUserUpload: true,
          isEmoji: false
        };

        return this.currentImage;
      }

      // Legacy: Handle old path-based images (if any still exist)
      const response = await fetch(chrome.runtime.getURL(imageSource));
      const imageBlob = await response.blob();

      this.currentDescription = await aiEngine.describeImage(imageBlob);

      this.currentImage = {
        url: URL.createObjectURL(imageBlob),
        description: this.currentDescription,
        isUserUpload: false,
        isEmoji: false
      };

      return this.currentImage;

    } catch (error) {
      console.error('Failed to load image:', error);
      throw error;
    }
  }

  /**
   * Handle user image upload
   */
  async handleImageUpload(file) {
    if (!file || !file.type.startsWith('image/')) {
      throw new Error('Invalid file type. Please upload an image.');
    }

    // Check file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new Error('Image too large. Please upload an image smaller than 5MB.');
    }

    return await this.loadImage(file, true);
  }

  /**
   * Get current image description (for activity context)
   */
  getCurrentDescription() {
    return this.currentDescription;
  }

  /**
   * Clean up object URLs
   */
  cleanup() {
    if (this.currentImage && this.currentImage.url) {
      URL.revokeObjectURL(this.currentImage.url);
    }
    this.currentImage = null;
    this.currentDescription = null;
  }

  /**
   * Generate image-based prompt for activity
   */
  generatePrompt(activityType, level) {
    const prompts = {
      beginner: {
        'name-objects': 'Look at this image and name the objects you see.',
        'describe-simple': 'Describe what you see in this image using simple words.',
        'count-items': 'How many items can you count in this image?',
        'colors': 'What colors do you see in this image?'
      },
      intermediate: {
        'describe-scene': 'Describe this scene in detail. What is happening?',
        'tell-story': 'Create a short story about what you see in this image.',
        'what-next': 'What do you think happens next in this scene?',
        'compare': 'Describe the different elements in this image and how they relate.'
      },
      advanced: {
        'analyze-mood': 'Analyze the mood and atmosphere of this image. What emotions does it evoke?',
        'cultural-context': 'Discuss the cultural or social context you see in this image.',
        'debate': 'What interesting questions or debates does this image raise?',
        'interpret': 'Interpret the meaning or symbolism in this image.'
      }
    };

    return prompts[level]?.[activityType] || 'Describe what you see in this image.';
  }

  /**
   * Create placeholder images (for development without actual images)
   */
  createPlaceholder(level, text) {
    // Create a simple colored canvas as placeholder
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');

    // Background color based on level
    const colors = {
      beginner: '#90EE90',
      intermediate: '#87CEEB',
      advanced: '#DDA0DD'
    };

    ctx.fillStyle = colors[level] || '#CCCCCC';
    ctx.fillRect(0, 0, 400, 300);

    // Add text
    ctx.fillStyle = '#333';
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(text, 200, 150);

    return canvas.toDataURL();
  }
}

// Export singleton instance
const imageHandler = new ImageHandler();
