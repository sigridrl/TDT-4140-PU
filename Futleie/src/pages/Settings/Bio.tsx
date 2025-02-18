import React, { useState } from "react";
import "./Bio.css";  // Importer CSS-filen

const Bio: React.FC = () => {
    const [bio, setBio] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Oppdatert bio:", bio);
        // Her kan du legge til en funksjon for å lagre bioen, f.eks. en API-kall
    };

    return (
        <div className="bio-container">
            <h1 className="bio-title">Biografi</h1>
            <form onSubmit={handleSubmit}>
                <p className="info-text">Skriv en kort beskrivelse om deg selv (maks 200 tegn).</p>
                <textarea
                    id="bio"
                    name="bio"
                    rows={6}  // Gjør boksen større
                    maxLength={200}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Skriv din biografi her..."
                />
                <button type="submit">Oppdater biografi</button>
            </form>
        </div>
    );
};

export default Bio;