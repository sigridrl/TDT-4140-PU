import { db } from "./firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { Rental } from "../types";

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
