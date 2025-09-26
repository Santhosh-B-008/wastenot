import axios from 'axios';
import { FoodListing } from '../types/FoodListing';
import { authService } from './authService';

const API_URL = 'http://localhost:5003/api';

export const foodListingService = {
  async getListings(): Promise<FoodListing[]> {
    const response = await axios.get(`${API_URL}/food-listings`);
    return response.data;
  },

  async getUserListings(): Promise<FoodListing[]> {
    const token = authService.getCurrentUser()?.token;
    const response = await axios.get(`${API_URL}/food-listings/user`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  async createListing(listing: Omit<FoodListing, '_id' | 'claimed' | 'createdAt' | 'updatedAt'>): Promise<FoodListing> {
    const token = authService.getCurrentUser()?.token;
    const user = authService.getCurrentUser();
    if (!user || !token) {
      throw new Error('You must be logged in to create a listing');
    }

    const response = await axios.post(API_URL, {
      ...listing,
      donor: user.name
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  async claimListing(id: string): Promise<FoodListing> {
    const token = authService.getCurrentUser()?.token;
    if (!token) {
      throw new Error('You must be logged in to claim a listing');
    }

    try {
      const response = await axios.put(`${API_URL}/${id}/claim`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error(error.response.data.error || 'Failed to claim listing');
      }
      throw error;
    }
  },

  async getClaimedListings(): Promise<FoodListing[]> {
    const token = authService.getCurrentUser()?.token;
    if (!token) {
      throw new Error('You must be logged in to view claimed listings');
    }

    const response = await axios.get(`${API_URL}/claimed`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  }
};