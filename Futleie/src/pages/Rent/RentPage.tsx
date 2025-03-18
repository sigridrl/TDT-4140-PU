import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import RentalCard from "../RentalCard";
import "./rentpage.css"; // Adjusted the path to the CSS file
import { db } from "../../services/firebase";
import { arrayUnion, doc, getDoc, updateDoc } from "firebase/firestore";

const RentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const rental = location.state?.rental;
  const [ownerName, setOwnerName] = useState(
    location.state?.ownerName || "Ukjent eier"
  );

  useEffect(() => {
    const fetchOwnerName = async () => {
      if (rental && rental.ownerId) {
        const ownerDoc = doc(db, "users", rental.ownerId);
        const userDoc = await getDoc(ownerDoc);
        if (userDoc.exists()) {
          setOwnerName(
            `${userDoc.data().firstName} ${userDoc.data().lastName}`
          );
        }
      }
    };
    fetchOwnerName();
  }, [rental]);

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
  
    if (rental && rental.id && rental.ownerId) {
      try {
        const rentalDoc = doc(db, "rentals", rental.id);
        const ownerDoc = doc(db, "users", rental.ownerId);
  
        // Update the rental request status
        await updateDoc(rentalDoc, { rentalRequest: true });
  
        // Add a notification for the owner
        await updateDoc(ownerDoc, {
          notifications: arrayUnion(`Du har mottatt en leieforespørsel for ${rental.title}.`)
        });
  
        navigate(`/`); // Navigate to the homepage after updating
      } catch (error) {
        console.error("Error updating rental request or sending notification:", error);
      }
    }
  };
  

  if (!rental) {
    return <div className="error">Rental data not found.</div>;
  }

  return (
    <div className="rent-page-outer">
      <div className="rent-container">
        <h2>Er du sikker på at du vil leie dette utleieobjektet?</h2>
        <Link 
          to="/" 
          className="submit-btn" 
          onClick={(e) => {
            handleSubmit(e);
          }}
        >
          Ja jeg er sikker
      </Link>

      </div>
      <div className="rental-card-container">
        <RentalCard
          title={rental.title}
          description={rental.description}
          price={rental.price}
          location={rental.location}
          imageUrl={rental.imageUrl || "/default-image.jpg"}
          createdAt={rental.createdAt}
          ownerName={ownerName}
          rentalRequest={rental.rentalRequest}
          isOwnerProfile={false}
        />
      </div>
    </div>
  );
};

export default RentPage;