export interface FoodListing {
  _id?: string;
  title: string;
  description: string;
  category: string;
  quantity: string;
  expiresIn: string;
  location: string;
  donor: string;
  donorName: string;
  organizationName?: string;
  imageUrl: string;
  claimed: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}