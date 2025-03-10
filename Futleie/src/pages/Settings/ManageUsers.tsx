import React, { useEffect, useState } from "react";
import { auth, db } from "../../services/firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";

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
        console.error("Error fetching users:", err);
        setError("Noe gikk galt. Prøv igjen senere.");
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchUsers();
    }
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
    } catch (err) {
      console.error("Error updating user admin status:", err);
      setError("Noe gikk galt. Prøv igjen senere.");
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
            <th>Handling</th>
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
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ManageUsers;