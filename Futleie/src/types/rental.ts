export type Rental = {
  id?: string; 
  title: string;
  description: string;
  price: number;
  location: string;
  imageUrl?: string;
  tags?: string[];
  createdAt: number;
  ownerId: string;
  rentalRequest: boolean
};
