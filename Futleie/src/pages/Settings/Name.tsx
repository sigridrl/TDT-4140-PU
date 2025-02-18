import React from "react";
import './Name.css';  // Importer CSS-filen

const Name: React.FC = () => {
    return (
        <div className="name-container">
                <h1 className="name-title">For- og etternavn</h1>
            <form>
                    <input type="text" id="first-name" name="First" placeholder="Fornavn" />
                    <input type="text" id="last-name" name="Last" placeholder="Etternavn" />
                    <button type="submit">Oppdater navn</button>
                </form>
            </div>
    );
};

export default Name;