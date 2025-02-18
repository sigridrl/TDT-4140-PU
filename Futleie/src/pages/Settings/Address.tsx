import React from "react";
import './Address.css';  // Import the CSS file

const Address: React.FC = () => {
    return (
        <div className="address-container">
            <h1 className="address-title">Adresse</h1>
            <form>
                <div className="input-group">
                    <input type="text" id="street-name" name="StreetName" placeholder="Gatenavn" />
                    <input type="text" id="street-number" name="StreetNumber" placeholder="Gatenummer" />
                </div>
                <div className="input-group">
                    <input type="text" id="postal-code" name="PostalCode" placeholder="Postnummer" />
                    <input type="text" id="city" name="City" placeholder="Poststed" />
                </div>
                <button type="submit">Oppdater adresse</button>
            </form>
        </div>
    );
};

export default Address;