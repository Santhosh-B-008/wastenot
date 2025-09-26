import axios from 'axios';

const PEXELS_API_KEY = 'YOUR_PEXELS_API_KEY'; // Replace with your Pexels API key

interface PexelsPhoto {
  id: number;
  src: {
    original: string;
    large2x: string;
    large: string;
    medium: string;
    small: string;
    portrait: string;
    landscape: string;
    tiny: string;
  };
  alt: string;
}

// Custom food category mapping for better image results
const FOOD_CATEGORY_KEYWORDS: { [key: string]: string[] } = {
  fruits: ['fresh fruit', 'organic fruit', 'healthy fruit', 'apple', 'banana', 'orange', 'mango'],
  vegetables: ['fresh vegetables', 'organic vegetables', 'farm vegetables', 'carrots', 'tomatoes', 'potatoes'],
  bakery: ['fresh bread', 'bakery goods', 'pastries', 'bread', 'baguette', 'croissant', 'rolls'],
  dairy: ['dairy products', 'fresh milk', 'cheese', 'yogurt', 'butter', 'cream'],
  meals: ['cooked food', 'prepared meal', 'homemade food', 'lunch', 'dinner', 'curry', 'rice'],
  grains: ['rice', 'wheat', 'oats', 'cereal', 'pasta', 'noodles'],
  snacks: ['healthy snacks', 'packaged snacks', 'food snacks', 'chips', 'crackers', 'nuts'],
  drinks: ['beverages', 'fresh drinks', 'healthy drinks', 'juice', 'smoothie', 'water'],
  desserts: ['dessert', 'sweet treats', 'baked goods', 'cake', 'cookies', 'ice cream'],
  canned: ['canned food', 'preserved food', 'tinned food', 'canned vegetables', 'canned fruits']
};

// Common food keywords for better image matching
const COMMON_FOOD_TERMS = {
  modifiers: ['fresh', 'homemade', 'organic', 'healthy', 'gourmet', 'traditional'],
  presentations: ['plated', 'served', 'prepared', 'displayed', 'arranged'],
  qualities: ['delicious', 'appetizing', 'fresh-made', 'wholesome', 'nutritious']
};

export class SmartFoodImageService {
  private static async searchPexelsImages(query: string): Promise<PexelsPhoto[]> {
    try {
      const response = await axios.get(`https://api.pexels.com/v1/search`, {
        params: {
          query: query,
          per_page: 5,
          orientation: 'landscape',
          size: 'medium',
          locale: 'en-US',
          // Add food-specific search parameters
          query_terms: ['food', 'culinary', 'cuisine'].concat(query.split(' ')).join(',')
        },
        headers: {
          'Authorization': PEXELS_API_KEY
        }
      });

      return response.data.photos;
    } catch (error) {
      console.error('Error fetching images from Pexels:', error);
      return [];
    }
  }

  static detectFoodCategory(title: string): string[] {
    const titleLower = title.toLowerCase();
    let keywords: string[] = [];
    let exactMatches: string[] = [];
    
    // First, look for exact matches in the title
    const words = titleLower.split(/\s+/);
    
    for (const [, terms] of Object.entries(FOOD_CATEGORY_KEYWORDS)) {
      terms.forEach(term => {
        if (words.some(word => word === term.toLowerCase())) {
          exactMatches.push(term);
        }
      });
    }
    
    // If we found exact matches, prioritize those
    if (exactMatches.length > 0) {
      keywords = exactMatches.map(match => {
        const matchWords = match.split(' ');
        return [
          match,
          `fresh ${match}`,
          `${matchWords[matchWords.length - 1]} food`,
          `${match} photography`
        ];
      }).flat();
      return keywords;
    }
    
    // If no exact matches, try partial matches
    for (const [, terms] of Object.entries(FOOD_CATEGORY_KEYWORDS)) {
      terms.forEach(term => {
        if (titleLower.includes(term.toLowerCase())) {
          keywords.push(term);
        }
      });
    }

    // Add relevant modifiers
    COMMON_FOOD_TERMS.modifiers.forEach(modifier => {
      if (titleLower.includes(modifier)) {
        keywords.push(modifier);
      }
    });

    // If still no matches, use the title with enhanced terms
    if (keywords.length === 0) {
      const cleanTitle = title.replace(/[^\w\s]/g, '').trim();
      keywords = [
        `${cleanTitle} food`,
        `fresh ${cleanTitle}`,
        `${cleanTitle} dish`,
        `${cleanTitle} meal`,
        `${cleanTitle} ingredient`
      ];
    }

    return keywords;
  }

  static async getFoodImages(title: string): Promise<{
    url: string;
    thumbnail: string;
    alt: string;
  }[]> {
    const searchTerms = this.detectFoodCategory(title);
    const searchPromises = searchTerms.map(term => this.searchPexelsImages(term));
    
    try {
      const results = await Promise.all(searchPromises);
      const allPhotos = results.flat().filter(Boolean);

      // Remove duplicates and format response
      const uniquePhotos = Array.from(new Set(allPhotos.map(photo => photo.id)))
        .map(id => allPhotos.find(photo => photo.id === id))
        .filter(Boolean)
        .slice(0, 5)
        .map(photo => ({
          url: photo!.src.large2x,
          thumbnail: photo!.src.medium,
          alt: photo!.alt || title
        }));

      return uniquePhotos;
    } catch (error) {
      console.error('Error getting food images:', error);
      return [];
    }
  }

  // Fallback images for when API fails
  static readonly FALLBACK_IMAGES = {
    fruits: 'https://images.pexels.com/photos/1132047/pexels-photo-1132047.jpeg',
    vegetables: 'https://images.pexels.com/photos/1300972/pexels-photo-1300972.jpeg',
    bakery: 'https://images.pexels.com/photos/1775043/pexels-photo-1775043.jpeg',
    meals: 'https://images.pexels.com/photos/1640772/pexels-photo-1640772.jpeg',
    dairy: 'https://images.pexels.com/photos/416656/pexels-photo-416656.jpeg',
    snacks: 'https://images.pexels.com/photos/1640774/pexels-photo-1640774.jpeg',
    desserts: 'https://images.pexels.com/photos/291528/pexels-photo-291528.jpeg',
    default: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg'
  };

  static getFallbackImage(title: string): string {
    const titleLower = title.toLowerCase();
    
    for (const [category, url] of Object.entries(this.FALLBACK_IMAGES)) {
      if (titleLower.includes(category)) {
        return url;
      }
    }
    
    return this.FALLBACK_IMAGES.default;
  }
}