import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getRental } from "../services/rentalService";
import { getUser } from "../services/userService";
import { getCurrentUser } from "../services/authService";
import { Rental } from "../types/rental";
import { MessageCircle, ShoppingBag, Edit, Gavel } from "lucide-react";
import "./RentalPage.css";

const RentalPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [rental, setRental] = useState<Rental | null>(null);
  const [ownerName, setOwnerName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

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

  const isOwnerOrAdmin = rental.ownerId === currentUser || isAdmin;

  const handleBidClick = () => {
    navigate(`/bid/${id}`, { state: { rental, ownerName } });
  };

  const handleRentClick = () => {
    navigate(`/rent/${id}`, { state: { rental, ownerName } });
  };

  return (
    <div className="rental-page">
      
      <div className="owner-info">
        <img src="/default-user.png" alt="pfp" className="owner-avatar" />
        <span className="owner-name">{ownerName}</span>
      </div>

      <img src={rental.imageUrl} alt={rental.title} className="rental-image" />

      <div className="rental-actions">
        <Link to={`/chat/${id}`} className="btn btn-ghost">
          <MessageCircle className="icon" /> Send melding
        </Link>

        <button onClick={handleRentClick} className="btn btn-primary">
          <ShoppingBag className="icon" /> Lån
        </button>

        <button onClick={handleBidClick} className="btn btn-primary">
          <Gavel className="icon" /> Gi bud
        </button>

      
        {isOwnerOrAdmin && (
          <Link to={`/edit/${id}`} className="btn btn-primary">
            <Edit className="icon" /> Rediger
          </Link>
        )}
      </div>

      <div className="rental-details">
        <h2 className="rental-title">{rental.title}</h2>
        <p className="rental-price">{rental.price} NOK/dag</p>
        <p className="rental-description">{rental.description}</p>
        <p className="rental-location">📍 {rental.location}</p>
        {rental.tag && <p className="tag">🏷️ {rental.tag}</p>}
      </div>
    </div>
  );
};

export default RentalPage;
