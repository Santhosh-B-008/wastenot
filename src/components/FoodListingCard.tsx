import React from 'react';
import { FoodListing } from '../types/FoodListing';

interface FoodListingCardProps {
  listing: FoodListing;
  onClaim?: (id: string) => void;
  showClaimButton?: boolean;
}

const FoodListingCard: React.FC<FoodListingCardProps> = ({
  listing,
  onClaim,
  showClaimButton = true
}) => {
  const handleClaim = () => {
    if (onClaim) {
      onClaim(listing._id || '');
    }
  };

  const formatDate = (dateString?: Date) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <img
        src={listing.imageUrl}
        alt={listing.title}
        className="w-full h-48 object-cover"
      />
      <div className="p-4">
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-start">
            <h3 className="text-xl font-semibold text-gray-800">{listing.title}</h3>
            <span className="px-2 py-1 bg-green-100 text-green-800 text-sm rounded-full">
              {listing.quantity}
            </span>
          </div>
          
          {listing.organizationName && (
            <div className="inline-flex items-center bg-blue-50 text-blue-700 px-3 py-1 rounded-md">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
              </svg>
              <span className="font-medium">{listing.organizationName}</span>
            </div>
          )}
        </div>
        
        <p className="text-gray-600 mb-4">{listing.description}</p>
        
        <div className="text-sm text-gray-500 space-y-1 mb-4">
          <div>
            <span className="font-medium">Location:</span> {listing.location}
          </div>
          <div>
            <span className="font-medium">Expires:</span> {listing.expiresIn}
          </div>
          <div>
            <span className="font-medium">Posted by:</span> {listing.donorName}
          </div>
          {listing.createdAt && (
            <div>
              <span className="font-medium">Posted on:</span> {formatDate(listing.createdAt)}
            </div>
          )}
        </div>

        {showClaimButton && !listing.claimed && (
          <button
            onClick={handleClaim}
            className="w-full px-4 py-2 bg-green-600 text-white rounded-md 
                     hover:bg-green-700 focus:outline-none focus:ring-2 
                     focus:ring-green-500 focus:ring-offset-2 transition-colors"
          >
            Claim Food
          </button>
        )}
        
        {listing.claimed && (
          <div className="text-center py-2 bg-gray-100 text-gray-600 rounded-md">
            Already Claimed
          </div>
        )}
      </div>
    </div>
  );
};

export default FoodListingCard;