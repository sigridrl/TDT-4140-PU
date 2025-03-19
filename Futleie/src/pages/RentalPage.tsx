import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getRental } from "../services/rentalService";
import { getUser } from "../services/userService";
import { getCurrentUser } from "../services/authService";
import { Rental } from "../types/rental";
import { MessageCircle, ShoppingBag, Edit, Gavel } from "lucide-react";
import { collection, addDoc } from "firebase/firestore"; // Import Firestore methods
import "./RentalPage.css";
import { db } from "../services/firebase";

const RentalPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [rental, setRental] = useState<Rental | null>(null);
  const [ownerName, setOwnerName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [showReviewPopup, setShowReviewPopup] = useState(false); // State for review popup
  const [reviewText, setReviewText] = useState(""); // State for review text
  const [reviewRating, setReviewRating] = useState<number | null>(null); // State for review rating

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

  const toggleReviewPopup = () => {
    setShowReviewPopup((prev) => !prev);
  };

  const handleReviewSubmit = async () => {
    if (!reviewRating || reviewRating < 1 || reviewRating > 5) {
      alert("Vennligst gi en vurdering mellom 1 og 5 stjerner.");
      return;
    }

    if (!reviewText.trim()) {
      alert("Vennligst skriv en begrunnelse.");
      return;
    }

    try {
      const review = {
        rating: reviewRating,
        reviewText: reviewText.trim(),
        reviewedUserId: rental?.ownerId,
        reviewerUserId: currentUser,
      };

      await addDoc(collection(db, "reviewes"), review);
      alert("Anmeldelsen ble sendt!");
      setShowReviewPopup(false);
      setReviewText("");
      setReviewRating(null);
    } catch (error) {
      console.error("Feil ved innsending av anmeldelse:", error);
      alert("Noe gikk galt. Vennligst prøv igjen.");
    }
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

        <button onClick={toggleReviewPopup} className="btn btn-primary">
          Gi tilbakemelding
        </button>
      </div>

      {showReviewPopup && (
        <div className="review-popup">
          <div className="review-popup-content">
            <button className="close-popup-btn" onClick={toggleReviewPopup}>
              ✖
            </button>
            <h3>Skriv en tilbakemelding</h3>
            <label>
              Vurdering (1-5):
              <input
                type="number"
                min="1"
                max="5"
                value={reviewRating || ""}
                onChange={(e) => setReviewRating(Number(e.target.value))}
              />
            </label>
            <label>
              Begrunnelse:
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Skriv din begrunnelse her..."
              />
            </label>
            <button className="submit-review-btn" onClick={handleReviewSubmit}>
              Send vurdering
            </button>
          </div>
        </div>
      )}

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
