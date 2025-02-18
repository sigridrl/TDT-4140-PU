import React from "react";
import { Timestamp } from "firebase/firestore"; // Importer Timestamp fra Firebase
import "./RentalCard.css";

interface RentalCardProps {
  title: string;
  description: string;
  price: number;
  location: string;
  imageUrl?: string;
  createdAt: number | Timestamp; // Endre type til å inkludere Firebase.firestore.Timestamp
  ownerName: string;
}

const RentalCard: React.FC<RentalCardProps> = ({ 
  title, 
  description, 
  price, 
  location, 
  imageUrl, 
  createdAt, 
  ownerName, 
}) => {

  // Funksjon for å formatere datoen som "16. mars"
  const formatDate = (timestamp: number | Timestamp) => {
    // Hvis createdAt er et Timestamp-objekt, konverter til number (milliseconds)
    const date = timestamp instanceof Timestamp 
      ? timestamp.toDate()  // konverterer Timestamp til JavaScript Date
      : new Date(timestamp); // Hvis det er et nummer (timestamp)

    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' };
    return date.toLocaleDateString('no-NO', options);  // Formaterer datoen til norsk format
  };

  return (
    <div className="card">
      <img className="card-image" src={imageUrl || "/placeholder.jpg"} alt={title} />
      <h2 className="title">{title}</h2>
      <p className="description">{description}</p>
      <p className="price">{price} kr/dag</p>
      <p className="location">📍 {location}</p>
      <p className="owner">Eier: {ownerName}</p>
      <p className="createdAt">⏳ Opprettet: {formatDate(createdAt)}</p> {/* Bruker formatDate for å vise datoen */}
    </div>
  );
};

export default RentalCard;
