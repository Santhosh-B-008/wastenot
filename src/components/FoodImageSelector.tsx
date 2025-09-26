import React, { useState, useEffect } from 'react';
import { SmartFoodImageService } from '../services/SmartFoodImageService';
import { LoadingSpinner } from './LoadingSpinner';

interface FoodImage {
  url: string;
  thumbnail: string;
  alt: string;
}

interface FoodImageSelectorProps {
  foodTitle: string;
  onImageSelect: (imageUrl: string) => void;
  className?: string;
}

const FoodImageSelector: React.FC<FoodImageSelectorProps> = ({
  foodTitle,
  onImageSelect,
  className = ''
}) => {
  const [images, setImages] = useState<FoodImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    const fetchImages = async () => {
      if (!foodTitle.trim()) return;
      
      setLoading(true);
      setError(null);
      
      try {
        const fetchedImages = await SmartFoodImageService.getFoodImages(foodTitle);
        setImages(fetchedImages);
        
        // Auto-select first image if available
        if (fetchedImages.length > 0 && !selectedImage) {
          setSelectedImage(fetchedImages[0].url);
          onImageSelect(fetchedImages[0].url);
        }
      } catch (err) {
        setError('Failed to load images. Using fallback image.');
        const fallbackUrl = SmartFoodImageService.getFallbackImage(foodTitle);
        setSelectedImage(fallbackUrl);
        onImageSelect(fallbackUrl);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(fetchImages, 500);
    return () => clearTimeout(debounceTimer);
  }, [foodTitle, onImageSelect]);

  const handleImageSelect = (image: FoodImage) => {
    setSelectedImage(image.url);
    onImageSelect(image.url);
  };

  if (loading) {
    return <div className="flex justify-center"><LoadingSpinner /></div>;
  }

  return (
    <div className={`food-image-selector ${className}`}>
      {error && (
        <div className="text-red-500 text-sm mb-2">{error}</div>
      )}
      
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {images.map((image) => (
          <div
            key={image.url}
            className={`relative cursor-pointer rounded-lg overflow-hidden 
              transition-transform transform hover:scale-105
              ${selectedImage === image.url ? 'ring-2 ring-green-500' : ''}`}
            onClick={() => handleImageSelect(image)}
          >
            <img
              src={image.thumbnail}
              alt={image.alt}
              className="w-full h-24 object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 transition-opacity" />
          </div>
        ))}
      </div>

      {images.length === 0 && !loading && !error && (
        <div className="text-gray-500 text-center py-4">
          Type a food title to see suggested images
        </div>
      )}
    </div>
  );
};

export default FoodImageSelector;