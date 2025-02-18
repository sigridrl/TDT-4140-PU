import React, { useEffect, useState } from "react";
import './Username.css';  // Importer CSS-filen
import { auth, db } from "../../services/firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";


const Username: React.FC = () => {
    const [user] = useAuthState(auth);
    const [username, setUsername] = useState<string>("");
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        if (user) {
            const fetchUsername = async () => {
                try {
                    const userRef = doc(db, "users", user.uid);
                    const docSnapshot = await getDoc(userRef);

                    if (docSnapshot.exists()) {
                        const data = docSnapshot.data();
                        setUsername(data.userName || ""); // Henter brukernavn
                    } else {
                        setError("Brukerdata ikke funnet.");
                    }
                } catch (err) {
                    console.error("Feil ved henting av brukernavn:", err);
                    setError("Noe gikk galt. Prøv igjen senere.");
                } finally {
                    setIsLoading(false);
                }
            };

            fetchUsername();
        }
    }, [user]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setUsername(e.target.value);
    };

    const handleUpdateUsername = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;


        if (username.length < 4 || username.length > 30 || !/^[a-zA-Z0-9_]+$/.test(username)) {
            setError("Brukernavnet må være mellom 4-30 tegn og kan bare inneholde bokstaver, tall og understreker.");
            setSuccess(null); 
            return;
        }

        setIsLoading(true);
        setSuccess(null);

        try {
            const userRef = doc(db, "users", user.uid);
            await setDoc(userRef, { userName: username }, { merge: true });
            setSuccess("Brukernavnet er oppdatert!");
            setError(null); 
        } catch (err) {
            console.error("Feil ved oppdatering av brukernavn:", err);
            setError("Noe gikk galt. Prøv igjen senere.");
        } finally {
            setIsLoading(false);
        }
    };

    { isLoading && <p className="loading-message">Laster brukernavn...</p> }

    return (
        <div className="username-container">
            <h1 className="username-title">Brukernavn</h1>
            <form onSubmit={handleUpdateUsername}>
                <p className="info-text">
                    Brukernavnet må være mellom 4-30 tegn, og kan bare inneholde bokstaver (a-z), tall og understreker (_).
                </p>
                <input
                    type="text"
                    id="username"
                    name="Username"
                    value={username}
                    onChange={handleInputChange}
                    className="input-field"
                />
                <button type="submit" disabled={isLoading}>
                    {isLoading ? "Oppdaterer..." : "Oppdater brukernavn"}
                </button>
            </form>
            {success && <p className="success-message">{success}</p>}
            {error && <p className="error-message">{error}</p>} 
        </div>
    );
};


export default Username;