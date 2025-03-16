import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import RentalCard from "../RentalCard";
import "./bidpage.css";
import { db, auth } from "../../services/firebase";
import { doc, getDoc } from "firebase/firestore";

const BidPage = () => {
  const location = useLocation();
  const rental = location.state?.rental;
  const [bidAmount, setBidAmount] = useState("");
  const [ownerName, setOwnerName] = useState(
    location.state?.ownerName || "Ukjent eier"
  );
  const [createdAt, setCreatedAt] = useState(location.state?.createdAt);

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

  const handleBidChange = (e: {
    target: { value: React.SetStateAction<string> };
  }) => {
    setBidAmount(e.target.value);
  };

  const handleSubmit = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    // Handle bid submission logic here
    console.log(`Bid submitted: ${bidAmount} NOK for ${rental.title}`);
  };

  if (!rental) {
    return <div className="error">Rental data not found.</div>;
  }

  return (
    <div className="bid-page-outer">
      <div className="bid-page-left">
        <h2>Place a Bid on {rental.title}</h2>
        <form onSubmit={handleSubmit}>
          <label>
            Bid Amount (NOK):
            <input
              type="number"
              value={bidAmount}
              onChange={handleBidChange}
              required
            />
          </label>
          <button type="submit" className="submit-btn">
            Submit Bid
          </button>
        </form>
      </div>
      <RentalCard
        title={rental.title}
        description={rental.description}
        price={rental.price}
        location={rental.location}
        imageUrl={rental.imageUrl || "/default-image.jpg"}
        createdAt={rental.createdAt}
        ownerName={ownerName} // Use ownerName from state
        isOwnerProfile={false}
        rentalRequest={false}
      />
    </div>
  );
};

export default BidPage;
