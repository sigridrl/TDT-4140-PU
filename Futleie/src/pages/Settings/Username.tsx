import React from "react";
import './Username.css';  // Importer CSS-filen


const Username: React.FC = () => {
    return (
        <div className="username-container">
            <h1 className="username-title">Brukernavn</h1>
            <form>
                <p className="info-text">Brukernavnet må være mellom 4-30 tegn, og kan bare inneholde bokstaver (a-z), tall og understreker (_).</p> {/* Infotekst */}
                <input type="text" id="username" name="Username" />
                <button type="submit">Oppdater brukernavn</button>
            </form>
        </div>
    );
};

export default Username;