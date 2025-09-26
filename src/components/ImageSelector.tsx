import { useState, useEffect } from 'react';
import { foodImageService, FoodImage } from '../services/foodImageService';

interface ImageSelectorProps {
  foodTitle: string;
  onImageSelect: (imageUrl: string) => void;
}

export default function ImageSelector({ foodTitle, onImageSelect }: ImageSelectorProps) {
  const [images, setImages] = useState<FoodImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    const fetchImages = async () => {
      if (!foodTitle.trim()) return;
      
      setLoading(true);
      try {
        const foodImages = await foodImageService.searchFoodImages(foodTitle);
        setImages(foodImages);
        // Automatically select the first image if available
        if (foodImages.length > 0 && !selectedImage) {
          setSelectedImage(foodImages[0].url);
          onImageSelect(foodImages[0].url);
        }
      } catch (error) {
        console.error('Error fetching images:', error);
      } finally {
        setLoading(false);
      }
    };

    // Debounce the image search to prevent too many API calls
    const timeoutId = setTimeout(() => {
      fetchImages();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [foodTitle]);

  const handleImageSelect = (image: FoodImage) => {
    setSelectedImage(image.url);
    onImageSelect(image.url);
  };

  if (!foodTitle.trim()) return null;

  return (
    <div className="image-selector">
      <h3 className="text-lg font-medium mb-2">Select an image for your food listing</h3>
      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Finding relevant images...</p>
        </div>
      ) : (
        <div className="image-grid">
          {images.map((image) => (
            <div
              key={image.id}
              className={`image-option ${selectedImage === image.url ? 'selected' : ''}`}
              onClick={() => handleImageSelect(image)}
            >
              <img
                src={image.thumbnailUrl}
                alt={image.description}
                className="image-thumbnail"
              />
              <div className="image-overlay">
                <span className="check-icon">✓</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}