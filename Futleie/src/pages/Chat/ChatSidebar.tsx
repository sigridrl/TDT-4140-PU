import React, { useEffect, useState } from "react";
import { Conversation } from "../../types/conversation";
import { getFirestore, doc, getDoc } from "firebase/firestore"; // Firebase Firestore
import './chat.css';

interface ChatSidebarProps {
    conversations: Conversation[];
    onSelectConversation: (conversation: Conversation) => void;
    selectedConversationId: string;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ conversations, onSelectConversation, selectedConversationId }) => {
    const [rentalDetails, setRentalDetails] = useState<{ [key: string]: { rentalName: string; ownerName: string } }>({});

    useEffect(() => {
        const fetchRentalDetails = async () => {
            const db = getFirestore();
            const details: { [key: string]: { rentalName: string; ownerName: string } } = {};

            await Promise.all(conversations.map(async (conv) => {
                if (!conv.rentalID || details[conv.rentalID]) return; // Hopp over hvis allerede hentet

                try {
                    const rentalDocRef = doc(db, "rentals", conv.rentalID);
                    const rentalDoc = await getDoc(rentalDocRef);

                    let rentalName = "Ukjent rental";
                    let ownerName = "Ukjent eier";

                    if (rentalDoc.exists()) {
                        const rentalData = rentalDoc.data();
                        rentalName = rentalData?.title || rentalName;
                        const ownerId = rentalData?.ownerId;

                        if (ownerId) {
                            const ownerDocRef = doc(db, "users", ownerId);
                            const ownerDoc = await getDoc(ownerDocRef);
                            if (ownerDoc.exists()) {
                                const ownerData = ownerDoc.data();
                                ownerName = `${ownerData.firstName} ${ownerData.lastName}`.trim() || ownerName;
                            }
                        }
                    }

                    details[conv.rentalID] = { rentalName, ownerName };
                } catch (error) {
                    console.error("Feil ved henting av rental-detaljer:", error);
                }
            }));

            setRentalDetails((prevDetails) => ({ ...prevDetails, ...details })); // Unngå å overskrive eksisterende detaljer
        };

        if (conversations.length > 0) {
            fetchRentalDetails();
        }
    }, [conversations]);

    // Funksjon for å forkorte meldinger i oversikten
    const truncateMessage = (message: string, maxLength: number = 25) => {
        return message.length > maxLength ? message.substring(0, maxLength) + "..." : message;
    };

    return (
        <div className="chat-sidebar">
            {conversations.length === 0 ? (
                <p className="chat-sidebar-empty">Ingen samtaler ennå</p>
            ) : (
                conversations
                    .filter((conv) => conv.lastMessage?.trim() !== "") // Vis kun samtaler med meldinger
                    .map((conv) => (
                        <div
                            key={conv.conversationId}
                            className={`chat-sidebar-item ${conv.conversationId === selectedConversationId ? "selected" : ""}`}
                            onClick={() => onSelectConversation(conv)}
                        >
                            <div>
                                <p className="chat-sidebar-owner">
                                    {rentalDetails[conv.rentalID]?.ownerName || "Laster..."}
                                </p>
                                <p className="chat-sidebar-user">
                                    {rentalDetails[conv.rentalID]?.rentalName || "Laster..."}
                                </p>
                                <p className="chat-sidebar-preview">
                                    {truncateMessage(conv.lastMessage || "Ingen meldinger")}
                                </p>
                            </div>
                        </div>
                    ))
            )}
        </div>
    );
};

export default ChatSidebar;
