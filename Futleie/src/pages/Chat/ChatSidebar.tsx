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
                if (conv.rentalID && !details[conv.rentalID]) {
                    const rentalDocRef = doc(db, "rentals", conv.rentalID);
                    const rentalDoc = await getDoc(rentalDocRef);

                    if (rentalDoc.exists()) {
                        const rentalData = rentalDoc.data();
                        const rentalName = rentalData?.title || "Ukjent rental";
                        const ownerId = rentalData?.ownerId;

                        let ownerName = "Ukjent eier";

                        if (ownerId) {
                            const ownerDocRef = doc(db, "users", ownerId);
                            const ownerDoc = await getDoc(ownerDocRef);

                            if (ownerDoc.exists()) {
                                const ownerData = ownerDoc.data();
                                ownerName = `${ownerData.firstName} ${ownerData.lastName}` || "Ukjent eier";
                            }
                        }

                        details[conv.rentalID] = { rentalName, ownerName };
                    } else {
                        details[conv.rentalID] = { rentalName: "Ukjent rental", ownerName: "Ukjent eier" };
                    }
                }
            }));

            setRentalDetails(details);
        };

        fetchRentalDetails();
    }, [conversations]);

    // Funksjon for å kutte meldingen til 25 tegn for visning i oversikten (sadebaren)
    const truncateMessage = (message: string, maxLength: number = 25) => {
        if (message.length > maxLength) {
            return message.substring(0, maxLength) + "...";
        }
        return message;
    };

    return (
        <div className="chat-sidebar">
            {conversations.map((conv) => (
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
                            {truncateMessage(conv.lastMessage)} {/* Bruker truncateMessage her */}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ChatSidebar;
