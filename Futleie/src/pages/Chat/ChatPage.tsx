import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { db } from "../../services/firebase";
import { collection, query, where, onSnapshot, addDoc, getDoc, doc } from "firebase/firestore";
import ChatSidebar from "./ChatSidebar";
import ChatView from "./ChatView";
import { Conversation } from "../../types/conversation";
import './chat.css';

const ChatPage: React.FC<{ userId: string }> = ({ userId }) => {
    const { rentalID } = useParams(); // Hent rentalID fra URL
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [tempConversation, setTempConversation] = useState<Conversation | null>(null);

    useEffect(() => {
        const conversationsRef = collection(db, "conversations");
        const q = query(conversationsRef, where("participants", "array-contains", userId));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedConversations: Conversation[] = snapshot.docs.map((doc) => ({
                conversationId: doc.id,
                ...doc.data(),
            })) as Conversation[];
            setConversations(fetchedConversations);

            // Sjekk om samtalen allerede finnes for denne rentalID
            const existingConversation = fetchedConversations.find(conv => conv.rentalID === rentalID);
            if (existingConversation) {
                setSelectedConversation(existingConversation);
            } else {
                createNewConversation();
            }
        });

        return () => unsubscribe();
    }, [userId, rentalID]);

    const createNewConversation = async () => {
        if (!rentalID) return;

        const rentalDocRef = doc(db, "rentals", rentalID);
        const rentalDoc = await getDoc(rentalDocRef);

        if (!rentalDoc.exists()) return; // Hvis rental ikke finnes, gjør ingenting

        const rentalData = rentalDoc.data();
        const ownerId = rentalData?.ownerId;

        if (!ownerId || ownerId === userId) return; // Hvis ingen eier eller brukeren selv eier den

        const newConversationRef = await addDoc(collection(db, "conversations"), {
            rentalID,
            participants: [userId, ownerId], // Legger til både eier og leietaker
            lastMessage: "",
            lastUpdated: new Date(),
        });

        const newConversation: Conversation = {
            conversationId: newConversationRef.id,
            rentalID,
            participants: [userId, ownerId],
            lastMessage: "",
            lastMessageTimestamp: new Date(),
        };

        setSelectedConversation(newConversation);
        setTempConversation(null);
    };

    return (
        <div className="chat-container">
            <div className="chat-header">Chat</div>
            <div className="chat-body">
                <ChatSidebar
                    conversations={conversations}
                    onSelectConversation={setSelectedConversation}
                    selectedConversationId={selectedConversation?.conversationId || ""}
                />
                <ChatView
                    conversation={selectedConversation || tempConversation} 
                    userId={userId}
                    onFirstMessageSent={(conv) => {
                        setConversations([...conversations, conv]);
                        setSelectedConversation(conv);
                        setTempConversation(null);
                    }}
                />
            </div>
        </div>
    );
};

export default ChatPage;
