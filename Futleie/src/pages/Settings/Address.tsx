import React, { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore"; 
import { db } from "../../services/firebase"; 
import { useAuthState } from "react-firebase-hooks/auth"; 
import { auth } from "../../services/firebase";
import './Address.css';

const Address: React.FC = () => {
    const [user] = useAuthState(auth);
    const [streetName, setStreetName] = useState<string>("");
    const [streetNumber, setStreetNumber] = useState<string>("");
    const [postNumber, setPostNumber] = useState<string>("");
    const [postLocation, setPostLocation] = useState<string>("");
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null)

    useEffect(() => {
        if (user) {
            const fetchAddress = async () => {
                try {
                    const userRef = doc(db, "users", user.uid);
                    const docSnapshot = await getDoc(userRef);
                    if (docSnapshot.exists()) {
                        const data = docSnapshot.data();
                        setStreetName(data.streetName || "");
                        setStreetNumber(data.streetNumber || "");
                        setPostNumber(data.postNumber || "");
                        setPostLocation(data.postLocation || "");
                    } else {
                        setError("Brukerdata ikke funnet.");
                    }
                } catch (err) {
                    console.error("Feil ved henting av adresse:", err);
                    setError("Noe gikk galt. Prøv igjen senere.");
                } finally {
                    setIsLoading(false);
                }
            };

            fetchAddress();
        }
    }, [user]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        switch (name) {
            case "StreetName":
                setStreetName(value);
                break;
            case "StreetNumber":
                setStreetNumber(value);
                break;
            case "PostNumber":
                setPostNumber(value);
                break;
            case "PostLocation":
                setPostLocation(value);
                break;
            default:
                break;
        }
    };

    const handleUpdateAddress = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        const trimmedStreetName = streetName.trim();
        const trimmedPostLocation = postLocation.trim();
        const trimmedStreetNumber = streetNumber.trim();
        const trimmedPostNumber = postNumber.trim();

        const streetNameValid = /^[a-zA-ZåäöÅÄÖ\s]{2,20}$/.test(trimmedStreetName);
        const postLocationValid = /^[a-zA-ZåäöÅÄÖ]{2,}$/.test(trimmedPostLocation);
        const streetNumberValid = /^\d{1,3}$/.test(trimmedStreetNumber);
        const postNumberValid = /^\d{4}$/.test(trimmedPostNumber);

        if (!streetNameValid || !streetNumberValid || !postLocationValid || !postNumberValid) {
            setError("Alle adresser må være gyldige. Sjekk at alle felt er fylt ut korrekt.");
            setSuccess(null);
            return;
        }


        setIsLoading(true);
        setSuccess(null);

        try {
            const userRef = doc(db, "users", user.uid);
            await setDoc(userRef, { streetName, streetNumber, postNumber, postLocation }, { merge: true });
            setSuccess("Adressen er oppdatert!");
            setError(null);
        } catch (err) {
            console.error("Feil ved oppdatering av adresse:", err);
            setError("Noe gikk galt. Prøv igjen senere.");
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) return <div>Laster adresse...</div>;

    return (
        <div className="address-container">
            <h1 className="address-title">Adresse</h1>
            <form onSubmit={handleUpdateAddress}>
                <div className="input-group">
                    <input
                        type="text"
                        id="street-name"
                        name="StreetName"
                        value={streetName}
                        onChange={handleInputChange}
                        placeholder="Gatenavn"
                    />
                    <input
                        type="text"
                        id="street-number"
                        name="StreetNumber"
                        value={streetNumber}
                        onChange={handleInputChange}
                        placeholder="Gatenummer"
                    />
                </div>
                <div className="input-group">
                    <input
                        type="text"
                        id="postal-code"
                        name="PostNumber"
                        value={postNumber}
                        onChange={handleInputChange}
                        placeholder="Postnummer"
                    />
                    <input
                        type="text"
                        id="city"
                        name="PostLocation"
                        value={postLocation}
                        onChange={handleInputChange}
                        placeholder="Poststed"
                    />
                </div>
                <button type="submit" disabled={isLoading}>
                    {isLoading ? "Oppdaterer..." : "Oppdater adresse"}
                </button>
            </form>
            {error && <p className="error-message">{error}</p>}
            {success && <p className="success-message">{success}</p>}
        </div>
    );
};

export default Address;