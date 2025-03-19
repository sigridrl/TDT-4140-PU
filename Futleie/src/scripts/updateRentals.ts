import { collection, getDocs, updateDoc, doc } from "firebase/firestore";
import { db } from "../services/firebase";

const updateRentalRequests = async () => {
  try {
    const rentalsRef = collection(db, "rentals");
    const querySnapshot = await getDocs(rentalsRef);

    querySnapshot.forEach(async (rentalDoc) => {
      const rentalData = rentalDoc.data();
      if (rentalData.rentalRequest !== false) {
        console.log(`Updating rental: ${rentalDoc.id}`);
        await updateDoc(doc(db, "rentals", rentalDoc.id), {
          rentalRequest: false,
        });
      }
    });

    console.log("All rentals updated successfully.");
  } catch (error) {
    console.error("Error updating rentals:", error);
  }
};

updateRentalRequests();
