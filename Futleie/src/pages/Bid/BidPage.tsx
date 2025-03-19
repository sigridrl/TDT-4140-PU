import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./bidpage.css"; // Adjusted the path to the CSS file
import { db } from "../../services/firebase";
import { arrayUnion, doc, getDoc, updateDoc } from "firebase/firestore";
import { auth } from "../../services/firebase"; // Import auth from firebase
import DatePicker from "react-datepicker"; // Import DatePicker
import "react-datepicker/dist/react-datepicker.css"; // Import DatePicker styles

const BidPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const rental = location.state?.rental;
  const [startDate, setStartDate] = useState<Date | null>(null); // State for start date
  const [endDate, setEndDate] = useState<Date | null>(null); // State for end date
  const [customPrice, setCustomPrice] = useState<number | null>(null); // State for custom price

  useEffect(() => {
    const fetchOwnerName = async () => {
      if (rental && rental.ownerId) {
        const ownerDoc = doc(db, "users", rental.ownerId);
        const userDoc = await getDoc(ownerDoc);
        if (userDoc.exists()) {
          console.log(
            `Owner Name: ${userDoc.data().firstName} ${userDoc.data().lastName}`
          ); // Debugging log
        }
      }
    };
    fetchOwnerName();
  }, [rental]);

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    if (!startDate || !endDate) {
      alert("Vennligst velg start- og sluttdato.");
      return;
    }

    if (startDate > endDate) {
      alert("Startdato må være før eller lik sluttdato.");
      return;
    }

    if (!customPrice || customPrice <= 0) {
      alert("Vennligst oppgi en gyldig pris.");
      return;
    }

    if (rental && rental.id && rental.ownerId) {
      try {
        const ownerDoc = doc(db, "users", rental.ownerId); // Removed rentalDoc
        const renter = auth.currentUser; // Get the current user

        if (!renter) {
          console.error("Renter is not logged in.");
          return;
        }

        // Calculate the total price based on the custom price (inclusive of both start and end dates)
        const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        const totalPrice = customPrice * days;

        // Fetch renter's full name
        const renterRef = doc(db, "users", renter.uid);
        const renterDoc = await getDoc(renterRef);
        const renterFullName = renterDoc.exists()
          ? `${renterDoc.data().firstName} ${renterDoc.data().lastName}`
          : "Ukjent bruker";

        // Create the notification with a flag for bid requests
        const notificationMessage = JSON.stringify({
          type: "bid", // Flag to indicate this is a bid request
          renterFullName,
          rentalTitle: rental.title,
          startDate: startDate.toLocaleDateString(),
          endDate: endDate.toLocaleDateString(),
          customPrice,
          totalPrice, // Include total price
        });
        console.log("Creating bid notification:", notificationMessage); // Debugging log

        // Update the owner's notifications
        await updateDoc(ownerDoc, {
          notifications: arrayUnion(notificationMessage),
        });

        navigate(`/`); // Navigate to the homepage after updating
      } catch (error) {
        console.error("Error updating rental request or sending bid notification:", error);
      }
    }
  };

  if (!rental) {
    return <div className="error">Rental data not found.</div>;
  }

  return (
    <div className="bid-page-outer">
      <div className="bid-container">
        <h2>Gi bud på dette utleieobjektet</h2>
        <div className="date-picker-container">
          <label>Startdato:</label>
          <DatePicker
            selected={startDate || undefined} // Convert null to undefined
            onChange={(date: Date | null) => setStartDate(date)} // Explicitly type date
            selectsStart
            startDate={startDate || undefined} // Convert null to undefined
            endDate={endDate || undefined} // Convert null to undefined
            dateFormat="dd/MM/yyyy"
          />
          <label>Sluttdato:</label>
          <DatePicker
            selected={endDate || undefined} // Convert null to undefined
            onChange={(date: Date | null) => setEndDate(date)} // Explicitly type date
            selectsEnd
            startDate={startDate || undefined} // Convert null to undefined
            endDate={endDate || undefined} // Convert null to undefined
            minDate={startDate || undefined} // Convert null to undefined
            dateFormat="dd/MM/yyyy"
          />
        </div>
        <label>Foreslå en pris (kr per dag):</label>
        <input
          type="number"
          value={customPrice || ""}
          onChange={(e) => setCustomPrice(Number(e.target.value))}
          placeholder="Foreslå en pris"
        />
        <Link
          to="/"
          className="submit-btn"
          onClick={(e) => {
            handleSubmit(e);
          }}
        >
          Send bud
        </Link>
      </div>
    </div>
  );
};

export default BidPage;
