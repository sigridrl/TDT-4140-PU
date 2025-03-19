import { useState, useEffect } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db, auth } from "../services/firebase"; 
import { User } from "../types/user"; 
import './FirstLogin.css'; 

const FirstLogin = () => {
  const [user] = useAuthState(auth); 
  const [userData, setUserData] = useState<User | null>(null); 
  const [isLoading, setIsLoading] = useState<boolean>(true); 
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      const fetchUserData = async () => {
        try {
          const userRef = doc(db, "users", user.uid);
          const docSnapshot = await getDoc(userRef);
  
          if (docSnapshot.exists()) {
            const data = docSnapshot.data() as User;
            setUserData(data); 
          } else {
            // Her lager du en ny bruker med isAdmin satt til false som standard
            const newUser: User = {
              uid: user.uid,
              createdAt: new Date(),
              userName: "",
              firstName: "",
              lastName: "",
              streetName: "",
              streetNumber: "",
              postNumber: "",
              postLocation: "",
              phoneNumber: "",
              bio: "",
              isAdmin: false,  // <-- Her settes standardverdien
              recentSearches: [],
              notifications: [],
            };
            await setDoc(userRef, newUser);
            setUserData(newUser);
          }
        } catch (err) {
          console.error("Feil ved henting av brukerdata:", err);
          setError("Noe gikk galt. Prøv igjen senere.");
        } finally {
          setIsLoading(false); 
        }
      };
  
      fetchUserData();
    }
  }, [user]);
  

  if (isLoading) {
    return <div className="loading">Laster brukerdata...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setUserData((prevState) => {
      if (prevState) {
        return {
          ...prevState,
          [name]: value,
        };
      }
      return prevState!;
    });
  };

  const handleSubmit = async () => {
    if (user && userData) {
      setIsLoading(true);
      setError(null);

      try {
        const userRef = doc(db, "users", user.uid);
        await setDoc(userRef, userData, { merge: true });
        window.location.href = "/";
      } catch (err) {
        console.error("Feil ved oppdatering:", err);
        setError("Noe gikk galt. Prøv igjen senere.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="first-login-container">
      <h2>Fullfør din profil</h2>
      <div className="form-container">
        {userData ? (
          <>
            <div className="input-group">
              <label htmlFor="userName">Brukernavn</label>
              <input
                type="text"
                id="userName"
                name="userName"
                value={userData.userName}
                onChange={handleInputChange}
                placeholder="Skriv inn brukernavn"
                className="input-field"
              />
            </div>
            <div className="input-group">
              <label htmlFor="firstName">Fornavn</label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={userData.firstName}
                onChange={handleInputChange}
                placeholder="Skriv inn fornavn"
                className="input-field"
              />
            </div>
            <div className="input-group">
              <label htmlFor="lastName">Etternavn</label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={userData.lastName}
                onChange={handleInputChange}
                placeholder="Skriv inn etternavn"
                className="input-field"
              />
            </div>
            <div className="input-group">
              <label htmlFor="streetName">Gateadresse</label>
              <input
                type="text"
                id="streetName"
                name="streetName"
                value={userData.streetName}
                onChange={handleInputChange}
                placeholder="Skriv inn gatenavn"
                className="input-field"
              />
            </div>
            <div className="input-group">
              <label htmlFor="streetNumber">Gatenummer</label>
              <input
                type="text"
                id="streetNumber"
                name="streetNumber"
                value={userData.streetNumber}
                onChange={handleInputChange}
                placeholder="Skriv inn gatenummer"
                className="input-field"
              />
            </div>
            <div className="input-group">
              <label htmlFor="postNumber">Postnummer</label>
              <input
                type="text"
                id="postNumber"
                name="postNumber"
                value={userData.postNumber}
                onChange={handleInputChange}
                placeholder="Skriv inn postnummer"
                className="input-field"
              />
            </div>
            <div className="input-group">
              <label htmlFor="postLocation">Poststed</label>
              <input
                type="text"
                id="postLocation"
                name="postLocation"
                value={userData.postLocation}
                onChange={handleInputChange}
                placeholder="Skriv inn poststed"
                className="input-field"
              />
            </div>
            <div className="input-group">
              <label htmlFor="phoneNumber">Telefonnummer</label>
              <input
                type="text"
                id="phoneNumber"
                name="phoneNumber"
                value={userData.phoneNumber}
                onChange={handleInputChange}
                placeholder="Skriv inn telefonnummer"
                className="input-field"
              />
            </div>
            <div className="input-group">
              <label htmlFor="bio">Bio</label>
              <input
                id="bio"
                name="bio"
                value={userData.bio}
                onChange={handleInputChange}
                placeholder="Skriv litt om deg selv"
                className="input-field"
              />
            </div>
          </>
        ) : (
          <div>Brukerdata er ikke tilgjengelig.</div>
        )}
      </div>
      {error && <p className="error-message">{error}</p>}
      <button onClick={handleSubmit} disabled={isLoading} className="submit-button">
        {isLoading ? "Oppdaterer..." : "Oppdater"}
      </button>
    </div>
  );
};

export default FirstLogin;
