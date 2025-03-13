import React, { useState } from "react";
import './DeleteUser.css';
import { deleteDoc, doc, collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "../../services/firebase";
import { useNavigate } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { GoogleAuthProvider, reauthenticateWithPopup } from "firebase/auth";

const DeleteUser: React.FC = () => {
    const [user] = useAuthState(auth);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const navigate = useNavigate();

    const handleDeleteUser = async () => {
        if (!user) {
            setError("Du må være innlogget for å slette bruker.");
            return;
        }

        setError(null);
        setIsLoading(true);
        setSuccess(null);

        try {
            const provider = new GoogleAuthProvider();
            await reauthenticateWithPopup(user, provider);

            const userRef = doc(db, "users", user.uid);
            await deleteDoc(userRef);

            const userPostsQuery = query(collection(db, "rentals"), where("ownerId", "==", user.uid));
            const userPostsSnapshot = await getDocs(userPostsQuery);
            await Promise.all(userPostsSnapshot.docs.map((doc) => deleteDoc(doc.ref)));

            await user.delete();

            setSuccess("Brukeren ble slettet!");

            navigate("/login");

        } catch (err) {
            console.error("Feil ved sletting av bruker:", err);
            setError("Noe gikk galt. Prøv igjen senere.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="delete-container">
            <h1 className="title">Slett bruker</h1>
            <button
                type="button"
                onClick={handleDeleteUser}
                disabled={isLoading}
            >
                {isLoading ? "Sletter..." : "Slett bruker"}
            </button>
            {error && <p className="error-message">{error}</p>}
            {success && <p className="success-message">{success}</p>}
        </div>
    );
};

export default DeleteUser;
