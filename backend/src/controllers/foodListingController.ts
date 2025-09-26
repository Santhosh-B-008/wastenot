import { Request, Response } from 'express';
import FoodListing from '../models/FoodListing';
import { AuthRequest } from '../types';

export const createListing = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const listing = await FoodListing.create({
      ...req.body,
      userId,
      donorName: req.user?.name,
      organizationName: req.user?.organizationName
    });

    res.status(201).json(listing);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to create listing' });
  }
};

export const getListings = async (req: Request, res: Response) => {
  try {
    const listings = await FoodListing.find({ claimed: false })
      .sort({ createdAt: -1 });
    res.json(listings);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to fetch listings' });
  }
};

export const getUserListings = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const listings = await FoodListing.find({ userId })
      .sort({ createdAt: -1 });
    res.json(listings);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to fetch user listings' });
  }
};

export const claimListing = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const listing = await FoodListing.findById(id);
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (listing.claimed) {
      return res.status(400).json({ error: 'This food listing has already been claimed' });
    }

    if (listing.userId.toString() === userId.toString()) {
      return res.status(400).json({ error: 'You cannot claim your own food listing' });
    }

    listing.claimed = true;
    listing.claimedBy = userId;
    await listing.save();

    res.json(listing);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to claim listing' });
  }
};

export const getClaimedListings = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const listings = await FoodListing.find({ claimedBy: userId })
      .sort({ createdAt: -1 });
    res.json(listings);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to fetch claimed listings' });
  }
};