export type Rental = {
  rentalRequest: boolean;
  id?: string; 
  title: string;
  description: string;
  price: number;
  location: string;
  imageUrl?: string;
  tags?: string[];
  createdAt: number;
  ownerId: string;
  rentaltRequest: boolean
  isOwnerProfile: boolean
};
