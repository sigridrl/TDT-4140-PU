import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getRental } from "../services/rentalService";
import { getUser } from "../services/userService";
import { getCurrentUser } from "../services/authService";
import { Rental } from "../types/rental";
import { Heart, MessageCircle, ShoppingBag, Edit, Gavel } from "lucide-react";
import "./RentalPage.css";

const RentalPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [rental, setRental] = useState<Rental | null>(null);
  const [ownerName, setOwnerName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<string | null>(null); // State for the logged-in user
  const [isAdmin, setIsAdmin] = useState<boolean>(false); // State for admin status

  useEffect(() => {
    const fetchRental = async () => {
      if (!id) return;
      const data = await getRental(id);
      if (data) {
        setRental(data);
        const user = await getUser(data.ownerId);
        setOwnerName(user?.userName || "Unknown User");
      }
      setLoading(false);
    };
    fetchRental();
  }, [id]);

  useEffect(() => {
    // Fetch the current logged-in user
    const fetchCurrentUser = async () => {
      const user = await getCurrentUser();
      setCurrentUser(user?.uid || null);
      if (user) {
        const userDoc = await getUser(user.uid);
        setIsAdmin(userDoc?.isAdmin || false);
      }
    };
    fetchCurrentUser();
  }, []);

  if (loading) return <div className="loading">Laster...</div>;
  if (!rental) return <div className="error">Objekt ikke funnet.</div>;

  const isOwnerOrAdmin = rental.ownerId === currentUser || isAdmin; // Check if the current user is the owner or an admin

  const handleBidClick = () => {
    navigate(`/bid/${id}`, { state: { rental, ownerName } });
  };

  const handleRentClick = () => {
    navigate(`/rent/${id}`, { state: { rental, ownerName } });
  };

  return (
    <div className="rental-page">
      {/* User info */}
      <div className="owner-info">
        <img src="/default-user.png" alt="pfp" className="owner-avatar" />
        <span className="owner-name">{ownerName}</span>
      </div>

      <img src={rental.imageUrl} alt={rental.title} className="rental-image" />

      {/* Buttons */}
      <div className="rental-actions">
        <button className="btn btn-ghost">
          <Heart className="icon" /> Lagre
        </button>
        <button className="btn btn-ghost">
          <MessageCircle className="icon" /> Send melding
        </button>
        <button onClick={handleRentClick} className="btn btn-primary">
          <ShoppingBag className="icon" /> Lån
        </button>

        <button onClick={handleBidClick} className="btn btn-primary">
          <Gavel className="icon" /> Gi bud
        </button>

        {/* Show "Edit" button if the current user is the owner or an admin */}
        {isOwnerOrAdmin && (
          <Link to={`/edit/${id}`} className="btn btn-primary">
            <Edit className="icon" /> Rediger
          </Link>
        )}
      </div>

      {/* Rental details */}
      <div className="rental-details">
        <h2 className="rental-title">{rental.title}</h2>
        <p className="rental-price">{rental.price} NOK/dag</p>
        <p className="rental-description">{rental.description}</p>
        <p className="rental-location">📍 {rental.location}</p>
      </div>
    </div>
  );
};

export default RentalPage;
