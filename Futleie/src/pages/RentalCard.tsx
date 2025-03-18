import React from "react";
import { Timestamp } from "firebase/firestore"; // Importer Timestamp fra Firebase
import "./RentalCard.css";

// Import the placeholder image
import placeholderImage from "../assets/futleie.jpg"; // Update the path if needed
import { ShoppingBag } from "lucide-react";

interface RentalCardProps {
  title: string;
  description: string;
  price: number;
  location: string;
  tag?: string; 
  imageUrl?: string;
  createdAt: number | Timestamp; // Endre type til å inkludere Firebase.firestore.Timestamp
  ownerName: string;
  rentalRequest: boolean;
  isOwnerProfile: boolean;
}

const RentalCard: React.FC<RentalCardProps> = ({
  title,
  description,
  price,
  location,
  tag,
  imageUrl,
  createdAt,
  ownerName,
  rentalRequest,
  isOwnerProfile,
}) => {
  // Funksjon for å formatere datoen som "16. mars"
  const formatDate = (timestamp: number | Timestamp) => {
    const date =
      timestamp instanceof Timestamp ? timestamp.toDate() : new Date(timestamp);

    const options: Intl.DateTimeFormatOptions = {
      day: "numeric",
      month: "long",
    };
    return date.toLocaleDateString("no-NO", options); // Formaterer datoen til norsk format
  };

  // Funksjon for å håndtere feilmeldinger ved bildeinnlasting
  const handleImageError = (
    e: React.SyntheticEvent<HTMLImageElement, Event>
  ) => {
    // If image fails to load, use the imported placeholder
    e.currentTarget.src = placeholderImage;
  };

  const handleRentalRequest = () => {
    if (rentalRequest && isOwnerProfile) {
      return (
        <div className="rental-request-icon">
          <ShoppingBag size={16} />
        </div>
      );
    }
    return null;
  };

  return (
    <div className="card">
      {/* If imageUrl is unavailable or fails, use the placeholder */}
      <img
        className="card-image"
        src={imageUrl || placeholderImage} // Fallback to placeholder if imageUrl is missing
        alt={title}
        onError={handleImageError} // Use the placeholder on error
      />
      <h2 className="title">{title}</h2>
      <p className="description">{description}</p>
      <p className="price">{price} kr/dag</p>
      <p className="location">📍 {location}</p>
      {tag && <p className="tag">🏷️ {tag}</p>}
      <p className="owner">Eier: {ownerName}</p>
      <p className="createdAt">⏳ Opprettet: {formatDate(createdAt)}</p>{" "}
      {/* Bruker formatDate for å vise datoen */}
      {handleRentalRequest()}
      {/* Viser melding hvis det er en leieforespørsel og brukeren er på sin egen profilside */}
    </div>
  );
};

export default RentalCard;
