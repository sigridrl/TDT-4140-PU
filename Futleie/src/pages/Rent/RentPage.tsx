import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import RentalCard from "../RentalCard";
import "./rentpage.css"; // Adjusted the path to the CSS file
import { db } from "../../services/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";

const RentPage = () => {
  const location = useLocation();
  const rental = location.state?.rental;
  const [ownerName, setOwnerName] = useState(
    location.state?.ownerName || "Ukjent eier"
  );
  //const [rentalRequest, setRentalRequest] = useState(false);
  const [showPopup, setShowPopup] = useState(false); // Ny state for popup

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
    //setRentalRequest(true); // Sett leieforespørsel til true

    // Oppdater rentalRequest i Firestore
    if (rental && rental.id) {
      const rentalDoc = doc(db, "rentals", rental.id);
      await updateDoc(rentalDoc, { rentalRequest: true });
      setShowPopup(true); // Vis popup
    }
  };

  const handleClosePopup = () => {
    setShowPopup(false); // Lukk popup
  };

  if (!rental) {
    return <div className="error">Rental data not found.</div>;
  }

  return (
    <div className="rent-page-outer">
      <div className="rent-container">
        <h2>Er du sikker på at du vil leie dette utleieobjektet?</h2>
        <button onClick={handleSubmit} className="submit-btn">
          Ja jeg er sikker
        </button>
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
      {showPopup && (
        <div className="popup">
          <div className="popup-content">
            <p>Meldingen har blitt sendt!</p>
            <button onClick={handleClosePopup}>Lukk</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RentPage;
