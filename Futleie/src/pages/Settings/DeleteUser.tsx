import React, { useState } from "react";
import './DeleteUser.css';  // Importer CSS-filen
import { deleteDoc, doc } from "firebase/firestore";
import { auth, db } from "../../services/firebase";
import { useNavigate } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";

const DeleteUser: React.FC = () => {
    const [user] = useAuthState(auth);
    const [isLoading, setIsLoading] = useState<boolean>(true);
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
            const userRef = doc(db, "users", user.uid);
            console.log(`Sletter bruker med UID: ${user.uid}`);

            await deleteDoc(userRef);

            setSuccess("Brukeren ble slettet!");
            setError(null);

            await auth.signOut();

            setTimeout(() => {
                navigate("/Homepage");  
            }, 5000);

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
                {isLoading ? "Slett bruker" : "Slett bruker"}
            </button>
            {error && <p className="error-message">{error}</p>}
            {success && <p className="success-message">{success}</p>}
        </div>
    );
};

export default DeleteUser;

