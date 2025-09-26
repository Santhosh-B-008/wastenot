import { useState, useEffect } from 'react';
import { FoodListing } from '../types/FoodListing';
import { foodListingService } from '../services/foodListingService';
import { authService } from '../services/authService';

export function useFoodListings() {
  const [listings, setListings] = useState<FoodListing[]>([]);
  const [userListings, setUserListings] = useState<FoodListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchListings = async () => {
    try {
      setLoading(true);
      setError(null);
      const [allListings, myListings] = await Promise.all([
        foodListingService.getListings(),
        authService.getCurrentUser() ? foodListingService.getUserListings() : Promise.resolve([])
      ]);
      setListings(allListings);
      setUserListings(myListings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch listings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const createListing = async (listing: Omit<FoodListing, '_id' | 'claimed' | 'createdAt' | 'updatedAt'>) => {
    try {
      const newListing = await foodListingService.createListing(listing);
      setListings(prev => [newListing, ...prev]);
      setUserListings(prev => [newListing, ...prev]);
      return newListing;
    } catch (err) {
      throw err;
    }
  };

  const claimListing = async (id: string) => {
    try {
      const updatedListing = await foodListingService.claimListing(id);
      setListings(prev => prev.map(listing => 
        listing._id === id ? updatedListing : listing
      ));
      return updatedListing;
    } catch (err) {
      throw err;
    }
  };

  const filterByCategory = (category: string) => {
    return listings.filter(listing => category === 'All' || listing.category === category);
  };

  const searchListings = (searchTerm: string) => {
    return listings.filter(listing => 
      listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      listing.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  return {
    listings,
    userListings,
    loading,
    error,
    createListing,
    claimListing,
    searchListings,
    filterByCategory,
    fetchListings
  };
}