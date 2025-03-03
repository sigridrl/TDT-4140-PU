export type Conversation = {
    conversationId: string;
    participants: string[];
    lastMessage?: string;
    lastMessageTimestamp?: Date;
    rentalID?: string;
};
