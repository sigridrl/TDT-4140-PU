import React, { useEffect, useState } from "react";
import "./Bio.css";  // Importer CSS-filen
import { useAuthState } from "react-firebase-hooks/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../../services/firebase";

const Bio: React.FC = () => {
    const [user] = useAuthState(auth);
    const [bio, setBio] = useState<string>("");
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        if (user) {
            const fetchBio = async () => {
                try {
                    const userRef = doc(db, "users", user.uid);
                    const docSnapshot = await getDoc(userRef);

                    if (docSnapshot.exists()) {
                        const data = docSnapshot.data();
                        setBio(data.bio || "");
                    } else {
                        setError("Brukerdata ikke funnet.");
                    }
                } catch (err) {
                    console.error("Feil ved henting av bio:", err);
                    setError("Noe gikk galt. Prøv igjen senere.");
                } finally {
                    setIsLoading(false);
                }
            };

            fetchBio();
        }
    }, [user]);

    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setBio(e.target.value);
    };

    const handleUpdateBio = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        if (bio.length < 1 || bio.length > 200) {
            setError("Biografien må være mellom 1 og 200 tegn.");
            setSuccess(null);
            return;
        }

        setIsLoading(true);
        setSuccess(null);

        try {
            const userRef = doc(db, "users", user.uid);
            await setDoc(userRef, { bio: bio }, { merge: true });
            setSuccess("Bioen er oppdatert!");
            setError(null);
        } catch (err) {
            console.error("Feil ved oppdatering av bio:", err);
            setError("Noe gikk galt. Prøv igjen senere.");
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) return <div>Laster bio...</div>;  // Loading message when data is being fetched

    return (
        <div className="bio-container">
            <h1 className="bio-title">Bio</h1>
            <form onSubmit={handleUpdateBio}>
                <p className="info-text">Skriv en kort beskrivelse om deg selv (maks 200 tegn).</p>
                <textarea
                    id="bio"
                    name="bio"
                    rows={6}
                    maxLength={200}
                    value={bio}
                    onChange={handleInputChange}
                    placeholder="Skriv din biografi her..."
                />
                <button type="submit" disabled={isLoading}>
                    {isLoading ? "Oppdaterer..." : "Oppdater bio"}
                </button>
                {error && <p className="error-message">{error}</p>}
                {success && <p className="success-message">{success}</p>}
            </form>
        </div>
    );
};

export default Bio;