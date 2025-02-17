import React from "react";
import './PhoneNumber.css';  // Importer CSS-filen

const PhoneNumber: React.FC = () => {
    return (
        <div className="phone-container">
            <h1 className="phone-title">Telefonnummer</h1>
            <form>
                <p className="info-text">Telefonnummeret må være gyldig og inneholde kun tall.</p> {/* Infotekst */}
                <input type="text" id="phone" name="PhoneNumber" placeholder="Telefonnummer" />
                <button type="submit">Oppdater telefonnummer</button>
            </form>
        </div>
    );
};

export default PhoneNumber;