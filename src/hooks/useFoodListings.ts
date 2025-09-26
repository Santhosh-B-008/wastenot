import { useState, useEffect } from 'react';
import { FoodListing } from '../types/FoodListing';
import { foodListingService } from '../services/foodListingService.new';

export const useFoodListings = () => {
  const [listings, setListings] = useState<FoodListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchListings = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await foodListingService.getListings();
      setListings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch listings');
    } finally {
      setLoading(false);
    }
  };

  const createListing = async (listingData: Omit<FoodListing, '_id' | 'claimed' | 'createdAt' | 'updatedAt'>) => {
    try {
      const newListing = await foodListingService.createListing(listingData);
      setListings(prev => [newListing, ...prev]);
      return newListing;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create listing');
      throw err;
    }
  };

  const claimListing = async (id: string) => {
    try {
      const claimed = await foodListingService.claimListing(id);
      if (claimed) {
        setListings(prev => prev.filter(listing => listing._id !== id));
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to claim listing';
      setError(message);
      throw new Error(message);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  return {
    listings,
    loading,
    error,
    fetchListings,
    createListing,
    claimListing
  };
};