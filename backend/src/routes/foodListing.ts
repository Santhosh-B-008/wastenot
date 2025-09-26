import express from 'express';
import { createListing, getListings, getUserListings, claimListing } from '../controllers/foodListingController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.post('/', protect, createListing);
router.get('/', getListings);
router.get('/user', protect, getUserListings);
router.post('/:id/claim', protect, claimListing);

export default router;