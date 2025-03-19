export type Rental = {
  id?: string;
  title: string;
  description: string;
  price: number;
  location: string;
  imageUrl?: string;
  tag?: string; // Ensure this is singular
  createdAt: number;
  ownerId: string;
  rentalRequest?: boolean; // Keep the field but ensure it defaults to false
};
