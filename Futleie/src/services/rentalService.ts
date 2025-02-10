import { db } from "./firebase";
import { doc, updateDoc } from "firebase/firestore";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { Rental } from "../types/rental";

export const addRental = async (rental: Omit<Rental, "id" | "createdAt">) => {
  try {
    const docRef = await addDoc(collection(db, "rentals"), {
      ...rental,
      createdAt: serverTimestamp(),
    });
    return docRef.id; // Returns the generated document ID
  } catch (error) {
    console.error("Error adding rental:", error);
    throw error;
  }
};

export const updateRental = async (id: string, updatedData: Partial<Rental>) => {
  try {
    const rentalRef = doc(db, "rentals", id);
    await updateDoc(rentalRef, updatedData);
    console.log("Rental updated successfully!");
  } catch (error) {
    console.error("Error updating rental:", error);
  }
};
