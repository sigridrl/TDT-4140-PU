import { useEffect, useState } from "react";
import { db } from "../services/firebase";
import { collection, query, orderBy, getDocs } from "firebase/firestore";
import { Rental } from "../types/rental";

const RentalList = () => {
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchRentals = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, "rentals"), orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(q);
        const rentalsData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Rental[];
        setRentals(rentalsData);
      } catch (error) {
        console.error("Error fetching rentals:", error);
      }
      setLoading(false);
    };

    fetchRentals();
  }, []);

  return (
    <div>
      <h2>Rental Listings</h2>
      {loading && <p>Loading...</p>}
      {rentals.map((rental) => (
        <div key={rental.id} style={{ border: "1px solid #ccc", padding: "10px", marginBottom: "10px" }}>
          <h3>{rental.title}</h3>
          <p>{rental.description}</p>
          <p>Price: ${rental.price}</p>
          <p>Location: {rental.location}</p>
          {rental.imageUrl && <img src={rental.imageUrl} alt={rental.title} style={{ maxWidth: "100px" }} />}
        </div>
      ))}
    </div>
  );
};

export default RentalList;
