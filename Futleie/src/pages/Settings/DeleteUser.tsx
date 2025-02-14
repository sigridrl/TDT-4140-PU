import React from "react";
import './DeleteUser.css';  // Importer CSS-filen

const DeleteUser: React.FC = () => {
    return (
        <div className="delete-container">
            <h1>Slette bruker</h1>
                <button type="submit">Sent forespørsel om sletting</button>
        </div>
    );
};

export default DeleteUser;