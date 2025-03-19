import React, { useEffect, useState } from "react";
import { auth, db } from "../../services/firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  setDoc,
  query,
  where,
  deleteDoc,
} from "firebase/firestore";

interface User {
  id: string;
  userName: string;
  isAdmin: boolean;
}

const ManageUsers: React.FC = () => {
  const [user] = useAuthState(auth);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "users"));
        const usersList: User[] = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          userName: doc.data().userName,
          isAdmin: doc.data().isAdmin || false,
        }));
        setUsers(usersList);
      } catch (err) {
        setError("Noe gikk galt. Prøv igjen senere.");
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchUsers();
  }, [user]);

  const handleAdminToggle = async (userId: string, currentStatus: boolean) => {
    try {
      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, { isAdmin: !currentStatus });
      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user.id === userId ? { ...user, isAdmin: !currentStatus } : user
        )
      );
    } catch {
      setError("Kunne ikke oppdatere admin-status.");
    }
  };

  const handleDeleteUserData = async (userId: string) => {
    if (
      !window.confirm(
        "Dette sletter alle brukerdata og utleieobjekter brukeren har opprettet. Vil du fortsette?"
      )
    )
      return;

    try {
      // 1. Slett/overskriv brukerdata med tomme verdier (inkludert tomt brukernavn)
      const userRef = doc(db, "users", userId);
      await setDoc(userRef, {
        bio: "",
        createdAt: null,
        firstName: "",
        isAdmin: false,
        lastName: "",
        phoneNumber: "",
        postLocation: "",
        postNumber: "",
        streetName: "",
        streetNumber: "",
        uid: userId,
        userName: "", // ✅ Brukernavn settes til tom streng
      });

      // 2. Finn og slett alle rentals laget av brukeren
      const rentalsRef = collection(db, "rentals");
      const q = query(rentalsRef, where("ownerId", "==", userId));
      const rentalsSnapshot = await getDocs(q);

      const deletePromises = rentalsSnapshot.docs.map((rentalDoc) =>
        deleteDoc(doc(db, "rentals", rentalDoc.id))
      );
      await Promise.all(deletePromises);

      // 3. Oppdater UI
      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user.id === userId ? { ...user, userName: "" } : user
        )
      );
    } catch (err) {
      console.error("Error deleting user data:", err);
      setError("Kunne ikke slette alle brukerdata. Prøv igjen senere.");
    }
  };

  if (loading) return <p>Laster brukere...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="manage-users">
      <h2>Administrer brukere</h2>
      <table>
        <thead>
          <tr>
            <th>Brukernavn</th>
            <th>Admin-status</th>
            <th>Handlinger</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.userName}</td>
              <td>{user.isAdmin ? "Admin" : "Ikke admin"}</td>
              <td>
                <button
                  onClick={() => handleAdminToggle(user.id, user.isAdmin)}
                  disabled={user.id === auth.currentUser?.uid}
                >
                  {user.isAdmin ? "Fjern admin" : "Gjør til admin"}
                </button>
                <button
                  style={{ marginLeft: 10, color: "red" }}
                  onClick={() => handleDeleteUserData(user.id)}
                  disabled={user.id === auth.currentUser?.uid}
                >
                  Slett brukerdata
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ManageUsers;
