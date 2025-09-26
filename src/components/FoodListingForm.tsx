import React, { useState } from 'react';
import { LoadingSpinner } from './LoadingSpinner';
import FoodImageSelector from './FoodImageSelector';
import { useFoodListings } from '../hooks/useFoodListings.new';
import { authService } from '../services/authService';

interface FoodListingFormProps {
  onSubmit?: () => void;
  className?: string;
}

interface FormData {
  title: string;
  description: string;
  quantity: string;
  category: string;
  expiryDate: string;
  location: string;
  imageUrl: string;
}

const FoodListingForm: React.FC<FoodListingFormProps> = ({ 
  onSubmit, 
  className = '' 
}) => {
  const { createListing: createFoodListing, loading } = useFoodListings();
  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    quantity: '1',
    category: 'other',
    expiryDate: new Date().toISOString().split('T')[0],
    location: '',
    imageUrl: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const currentUser = await authService.getCurrentUser();
      if (!currentUser) throw new Error('User not authenticated');
      
      await createFoodListing({
        title: formData.title,
        description: formData.description,
        category: formData.category,
        quantity: formData.quantity,
        expiresIn: formData.expiryDate,
        location: formData.location,
        imageUrl: formData.imageUrl,
        donor: currentUser._id,
        donorName: currentUser.name,
        organizationName: currentUser.organizationName
      });
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        quantity: '1',
        category: 'other',
        expiryDate: new Date().toISOString().split('T')[0],
        location: '',
        imageUrl: ''
      });
      
      onSubmit?.();
    } catch (error) {
      console.error('Error creating food listing:', error);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageSelect = (imageUrl: string) => {
    setFormData(prev => ({ ...prev, imageUrl }));
  };

  if (loading) {
    return <div className="flex justify-center p-4"><LoadingSpinner /></div>;
  }

  return (
    <form onSubmit={handleSubmit} className={`space-y-4 ${className}`}>
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
          Food Title
        </label>
        <input
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleInputChange}
          required
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm 
                    focus:border-green-500 focus:ring-green-500"
          placeholder="e.g., Fresh Organic Apples"
        />
      </div>

      {formData.title && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select an Image
          </label>
          <FoodImageSelector
            foodTitle={formData.title}
            onImageSelect={handleImageSelect}
            className="mb-4"
          />
        </div>
      )}

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          required
          rows={3}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm 
                    focus:border-green-500 focus:ring-green-500"
          placeholder="Describe the food items (condition, quantity, etc.)"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">
            Quantity
          </label>
          <input
            type="number"
            id="quantity"
            name="quantity"
            value={formData.quantity}
            onChange={handleInputChange}
            required
            min="1"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm 
                      focus:border-green-500 focus:ring-green-500"
          />
        </div>

        <div>
          <label htmlFor="expiryDate" className="block text-sm font-medium text-gray-700">
            Expiry Date
          </label>
          <input
            type="date"
            id="expiryDate"
            name="expiryDate"
            value={formData.expiryDate}
            onChange={handleInputChange}
            required
            min={new Date().toISOString().split('T')[0]}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm 
                      focus:border-green-500 focus:ring-green-500"
          />
        </div>
      </div>

      <div>
        <label htmlFor="location" className="block text-sm font-medium text-gray-700">
          Pickup Location
        </label>
        <input
          type="text"
          id="location"
          name="location"
          value={formData.location}
          onChange={handleInputChange}
          required
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm 
                    focus:border-green-500 focus:ring-green-500"
          placeholder="Enter pickup location"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 
                    focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2
                    transition-colors duration-200"
        >
          Create Listing
        </button>
      </div>
    </form>
  );
};

export default FoodListingForm;