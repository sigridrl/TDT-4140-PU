import { db } from "./firebase";
import { doc, updateDoc, getDoc } from "firebase/firestore";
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

export const getRental = async (id: string): Promise<Rental | null> => {
  try {
    const rentalRef = doc(db, "rentals", id);
    const rentalSnap = await getDoc(rentalRef);
    if (rentalSnap.exists()) {
      return { id: rentalSnap.id, ...rentalSnap.data() } as Rental;
    } else {
      console.log("No such rental found!");
      return null;
    }
  } catch (error) {
    console.error("Error fetching rental:", error);
    return null;
  }
};

export const getUser = async (userId: string): Promise<any> => {
  const userDoc = await getDoc(doc(db, 'users', userId));
  if (userDoc.exists()) {
    return userDoc.data();
  } else {
    console.error("No such user!");
    return null;
  }
};