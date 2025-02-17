import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getRental } from "../services/rentalService";
import { getUser } from "../services/rentalService";
import { Rental } from "../types/rental";
import { Heart, MessageCircle, ShoppingBag } from "lucide-react"; // Lucide icons
import "./RentalPage.css";

const RentalPage = () => {
  const { id } = useParams();
  const [rental, setRental] = useState<Rental | null>(null);
  const [ownerName, setOwnerName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRental = async () => {
      if (!id) return;
      const data = await getRental(id);
      if (data) {
        setRental(data);
        const user = await getUser(data.ownerId);
        setOwnerName(user?.username || "Unknown User");
      }
      setLoading(false);
    };
    fetchRental();
  }, [id]);

  if (loading) return <div className="loading">Loading...</div>;
  if (!rental) return <div className="error">Listing not found.</div>;

  return (
    <div className="rental-page">
      {/* User info */}
      <div className="owner-info">
        <img src="/default-user.png" alt="User" className="owner-avatar" />
        <span className="owner-name">{ownerName}</span>
      </div>

      {/* Rental image */}
      <img src={rental.imageUrl} alt={rental.title} className="rental-image" />

      {/* Buttons */}
      <div className="rental-actions">
        <button className="btn btn-ghost">
          <Heart className="icon" /> Save
        </button>
        <button className="btn btn-outline">
          <MessageCircle className="icon" /> Message
        </button>
        <button className="btn btn-primary">
          <ShoppingBag className="icon" /> Rent
        </button>
      </div>

      {/* Rental details */}
      <div className="rental-details">
        <h2 className="rental-title">{rental.title}</h2>
        <p className="rental-price">{rental.price} NOK/day</p>
        <p className="rental-description">{rental.description}</p>
        <p className="rental-location">📍 {rental.location}</p>
      </div>
    </div>
  );
};

export default RentalPage;
