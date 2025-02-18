import React, { useEffect, useState } from "react";
import './Name.css';  // Importer CSS-filen
import { auth, db } from "../../services/firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";




const Name: React.FC = () => {
    const [user] = useAuthState(auth);
    const [firstName, setFirstName] = useState<string>("");
    const [lastName, setLastName] = useState<string>("");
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
                        setFirstName(data.firstName || ""); // Henter fornavn
                        setLastName(data.lastName || ""); // Henter etternavn
                    } else {
                        setError("Brukerdata ikke funnet.");
                    }
                } catch (err) {
                    console.error("Feil ved henting av fornavn eller etternavn:", err);
                    setError("Noe gikk galt. Prøv igjen senere.");
                } finally {
                    setIsLoading(false);
                }
            };

            fetchUsername();
        }
    }, [user]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (name === "firstName") {
            setFirstName(value);
        } else if (name === "lastName") {
            setLastName(value);
        }
    };

    const validateNames = (names: string) => {
        const nameList = names.split(" ").filter((name) => name.trim() !== ""); 
        for (let name of nameList) {
            if (name.length < 2 || !/^[a-zA-Z]+$/.test(name)) {
                return false; 
            }
            if (name.length === 0 || name === null) {
                return false;
            }
        }
        return true;
    };


    const handleUpdateName = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;


        if (!validateNames(firstName) || !validateNames(lastName)) {
            setError("Hvert navn må bestå av mint to bokstaver, og kun bokstaver.");
            setSuccess(null);
            return;
        }

        setIsLoading(true);
        setSuccess(null);

        try {
            const userRef = doc(db, "users", user.uid);
            await setDoc(userRef, { firstName, lastName }, { merge: true });
            setSuccess("For- og etternavn er oppdatert!");
            setError(null);
        } catch (err) {
            console.error("Error updating name:", err);
            setError("Something went wrong. Please try again later.");
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) return <p className="loading-message">Loading...</p>;

    return (
        <div className="name-container">
            <h1 className="name-title">For- og etternavn</h1>
            <form onSubmit={handleUpdateName}>
                <p className="info-text">
                    For-og etternavn må bestå av minst 2 tegn hver, og kan kun være bokstaver.
                </p>
                <input
                    type="text"
                    id="first-name"
                    name="firstName"
                    placeholder="Fornavn"
                    value={firstName}
                    onChange={handleInputChange}
                    className="input-field"
                />
                <input
                    type="text"
                    id="last-name"
                    name="lastName"
                    placeholder="Etternavn"
                    value={lastName}
                    onChange={handleInputChange}
                    className="input-field"
                />
                <button type="submit" disabled={isLoading}>
                    {isLoading ? "Updating..." : "Update Name"}
                </button>
            </form>
            {success && <p className="success-message">{success}</p>}
            {error && <p className="error-message">{error}</p>} 
        </div>
    );
};

export default Name;

