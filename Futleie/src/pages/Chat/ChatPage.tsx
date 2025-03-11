import React, { useEffect, useState } from "react";
import { db } from "../../services/firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import ChatSidebar from "./ChatSidebar";
import ChatView from "./ChatView";
import { Conversation } from "../../types/conversation";
import './chat.css';

interface ChatPageProps {
    userId: string;
}

const ChatPage: React.FC<ChatPageProps> = ({ userId }) => {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);

    // Hent samtaler der innlogget bruker er deltaker
    useEffect(() => {
        const conversationsRef = collection(db, "conversations");
        const q = query(conversationsRef, where("participants", "array-contains", userId));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            console.log(snapshot.docs.map((doc) => doc.data()));
            const fetchedConversations: Conversation[] = snapshot.docs.map((doc) => ({
                conversationId: doc.id,
                ...doc.data(),
            })) as Conversation[];
            setConversations(fetchedConversations);
        });

        return () => unsubscribe();
    }, [userId]);

    return (
        <div className="chat-container">
            <div className="chat-header">Chat</div>
            <div className="chat-body">
                <ChatSidebar
                    conversations={conversations}
                    onSelectConversation={setSelectedConversation}
                    selectedConversationId={selectedConversation?.conversationId || ""}
                />
                <ChatView conversation={selectedConversation} userId={userId} />
            </div>
        </div>
    );
};

export default ChatPage;
