import { db } from "./firebase";
import { doc, getDoc } from "firebase/firestore";

export const getUser = async (userId: string): Promise<any> => {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
      return userDoc.data();
    } else {
      console.error("No such user!");
      return null;
    }
  };

