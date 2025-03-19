import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./rentpage.css"; // Adjusted the path to the CSS file
import { db } from "../../services/firebase";
import { arrayUnion, doc, getDoc, updateDoc } from "firebase/firestore";
import { auth } from "../../services/firebase"; // Import auth from firebase
import DatePicker from "react-datepicker"; // Import DatePicker
import "react-datepicker/dist/react-datepicker.css"; // Import DatePicker styles

const RentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const rental = location.state?.rental;
  const [startDate, setStartDate] = useState<Date | null>(null); // State for start date
  const [endDate, setEndDate] = useState<Date | null>(null); // State for end date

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

    if (rental && rental.id && rental.ownerId) {
      try {
        const ownerDoc = doc(db, "users", rental.ownerId);
        const renter = auth.currentUser; // Get the current user

        if (!renter) {
          console.error("Renter is not logged in.");
          return;
        }

        // Calculate the total price (inclusive of both start and end dates)
        const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        const totalPrice = rental.price * days;

        // Fetch renter's full name
        const renterRef = doc(db, "users", renter.uid);
        const renterDoc = await getDoc(renterRef);
        const renterFullName = renterDoc.exists()
          ? `${renterDoc.data().firstName} ${renterDoc.data().lastName}`
          : "Ukjent bruker";

        // Create the notification with a flag for original requests
        const notificationMessage = JSON.stringify({
          type: "request", // Flag to indicate this is an original request
          renterFullName,
          rentalTitle: rental.title,
          startDate: startDate.toLocaleDateString(),
          endDate: endDate.toLocaleDateString(),
          price: rental.price,
          totalPrice, // Include total price
        });
        console.log("Creating notification:", notificationMessage); // Debugging log

        // Update the owner's notifications
        await updateDoc(ownerDoc, {
          notifications: arrayUnion(notificationMessage),
        });

        // Ensure rentalRequest is explicitly set to false
        await updateDoc(doc(db, "rentals", rental.id), {
          rentalRequest: false,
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
        <h2>Når ønsker du å leie dette utleieobjektet?</h2>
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
        <Link
          to="/"
          className="submit-btn"
          onClick={(e) => {
            handleSubmit(e);
          }}
        >
          Send forespørsel
        </Link>
      </div>
    </div>
  );
};

export default RentPage; // Fixed export