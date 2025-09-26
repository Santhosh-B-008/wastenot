import axios from 'axios';

const UNSPLASH_API_URL = 'https://api.unsplash.com/search/photos';
const UNSPLASH_ACCESS_KEY = 'YOUR_UNSPLASH_ACCESS_KEY'; // Replace with your actual Unsplash API key

export interface FoodImage {
  id: string;
  url: string;
  thumbnailUrl: string;
  description: string;
}

export const foodImageService = {
  async searchFoodImages(query: string): Promise<FoodImage[]> {
    try {
      const response = await axios.get(UNSPLASH_API_URL, {
        params: {
          query: `${query} food`,
          per_page: 5,
          orientation: 'landscape'
        },
        headers: {
          Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}`
        }
      });

      return response.data.results.map((result: any) => ({
        id: result.id,
        url: result.urls.regular,
        thumbnailUrl: result.urls.thumb,
        description: result.description || result.alt_description || query
      }));
    } catch (error) {
      console.error('Error fetching food images:', error);
      return [];
    }
  }
};