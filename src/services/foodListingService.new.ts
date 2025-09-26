import axios from 'axios';
import { FoodListing } from '../types/FoodListing';
import { authService } from './authService';

const API_URL = 'http://localhost:5003/api/food-listings';

export const foodListingService = {
  async getListings(): Promise<FoodListing[]> {
    const response = await axios.get(API_URL);
    return response.data;
  },

  async getUserListings(): Promise<FoodListing[]> {
    const token = authService.getCurrentUser()?.token;
    const response = await axios.get(`${API_URL}/user`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  async createListing(listing: Omit<FoodListing, '_id' | 'claimed' | 'createdAt' | 'updatedAt'>): Promise<FoodListing> {
    const token = authService.getCurrentUser()?.token;
    const response = await axios.post(API_URL, listing, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  async claimListing(id: string): Promise<FoodListing> {
    const token = authService.getCurrentUser()?.token;
    const response = await axios.post(`${API_URL}/${id}/claim`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  }
};