import React, { useEffect, useState } from "react";
import './PhoneNumber.css';  // Importer CSS-filen
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../../services/firebase";
import { useAuthState } from "react-firebase-hooks/auth";

const PhoneNumber: React.FC = () => {
    const [user] = useAuthState(auth);
    const [number, setNumber] = useState<string>("");
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        if (user) {
            const fetchNumber = async () => {
                try {
                    const userRef = doc(db, "users", user.uid);
                    const docSnapshot = await getDoc(userRef);

                    if (docSnapshot.exists()) {
                        const data = docSnapshot.data();
                        setNumber(data.phoneNumber || ""); // Henter brukernavn
                    } else {
                        setError("Brukerdata ikke funnet.");
                    }
                } catch (err) {
                    console.error("Feil ved henting av telefonnummer:", err);
                    setError("Noe gikk galt. Prøv igjen senere.");
                } finally {
                    setIsLoading(false);
                }
            };

            fetchNumber();
        }
    }, [user]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setNumber(e.target.value);
    };

    const handleUpdateNumber = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;


        if (number.length != 8) {
            setError("Se til at telefonnummeret oppfyller kravene.");
            setSuccess(null);
            return;
        }

        setIsLoading(true);
        setSuccess(null);

        try {
            const userRef = doc(db, "users", user.uid);
            await setDoc(userRef, { phoneNumber: number }, { merge: true });
            setSuccess("Telefonnummeret er oppdatert!");
            setError(null);
        } catch (err) {
            console.error("Feil ved oppdatering av telefonnummer:", err);
            setError("Noe gikk galt. Prøv igjen senere.");
        } finally {
            setIsLoading(false);
        }
    };

    { isLoading && <p className="loading-message">Laster telefonnummer...</p> }

    return (
        <div className="phone-container">
            <h1 className="phone-title">Telefonnummer</h1>
            <form onSubmit={handleUpdateNumber}>
                <p className="info-text">Telefonnummeret må være gyldig, 8 tall, og inneholde kun tall.</p> 
                <input type="text" id="phone" name="PhoneNumber" value={number}
                    onChange={handleInputChange} placeholder="Telefonnummer" />
                <button type="submit" disabled={isLoading}>
                    {isLoading ? "Oppdaterer..." : "Oppdater telefonnummer"}
                </button>
            {error && <p className="error-message">{error}</p>}
            {success && <p className="success-message">{success}</p>}
            </form>
        </div>
    );
};

export default PhoneNumber;