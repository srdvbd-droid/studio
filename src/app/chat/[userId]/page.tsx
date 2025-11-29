
'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser, useCollection, useDoc, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import {
  collection,
  query,
  orderBy,
  doc,
  setDoc,
  serverTimestamp,
  getDoc,
  getFirestore,
} from 'firebase/firestore';
import type { UserProfile, Message } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Loader } from '@/components/loader';
import { format } from 'date-fns';
import { Card } from '@/components/ui/card';

function getConversationId(uid1: string, uid2: string): string {
  return [uid1, uid2].sort().join('_');
}

export default function ConversationPage() {
  const { user: currentUser, isUserLoading } = useUser();
  const params = useParams();
  const otherUserId = params.userId as string;
  const router = useRouter();
  const firestore = getFirestore();

  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const otherUserDocRef = useMemoFirebase(
    () => (otherUserId ? doc(firestore, 'users', otherUserId) : null),
    [firestore, otherUserId]
  );
  const { data: otherUser, isLoading: isOtherUserLoading } = useDoc<UserProfile>(otherUserDocRef);

  const conversationId = useMemoFirebase(
    () => (currentUser ? getConversationId(currentUser.uid, otherUserId) : null),
    [currentUser, otherUserId]
  );

  const messagesCollectionRef = useMemoFirebase(
    () => (conversationId ? collection(firestore, 'conversations', conversationId, 'messages') : null),
    [firestore, conversationId]
  );

  const messagesQuery = useMemoFirebase(
    () => (messagesCollectionRef ? query(messagesCollectionRef, orderBy('timestamp', 'asc')) : null),
    [messagesCollectionRef]
  );

  const { data: messages, isLoading: areMessagesLoading } = useCollection<Message>(messagesQuery);
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !currentUser || !conversationId || !messagesCollectionRef || !otherUser) return;

    const messageData = {
      text: newMessage,
      senderId: currentUser.uid,
      timestamp: serverTimestamp(),
    };

    await addDocumentNonBlocking(messagesCollectionRef, messageData);
    setNewMessage('');

    // Update conversation document with last message info
    const conversationRef = doc(firestore, 'conversations', conversationId);
    const currentUserProfile = await getDoc(doc(firestore, 'users', currentUser.uid));
    
    setDoc(conversationRef, {
        participants: [currentUser.uid, otherUserId],
        lastMessage: newMessage,
        lastMessageTimestamp: serverTimestamp(),
        lastMessageSenderId: currentUser.uid,
        participantProfiles: {
          [currentUser.uid]: {
            displayName: currentUserProfile.data()?.displayName || currentUser.email,
            email: currentUser.email,
          },
          [otherUserId]: {
            displayName: otherUser.displayName || otherUser.email,
            email: otherUser.email,
          },
        }
    }, { merge: true });
  };
  
  useEffect(() => {
    if(!isUserLoading && currentUser && otherUserId === currentUser.uid) {
        router.push('/chat');
    }
  }, [currentUser, isUserLoading, otherUserId, router]);

  const isLoading = isUserLoading || isOtherUserLoading || areMessagesLoading;
  
  if (isLoading) {
    return <Loader />
  }

  if (!otherUser) {
    return <div className="text-center p-8">User not found.</div>;
  }

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)]">
        <div className="flex items-center gap-4 mb-4">
            <Avatar>
                <AvatarImage src={undefined} alt={otherUser.displayName || otherUser.email} />
                <AvatarFallback>{otherUser.displayName?.[0] || otherUser.email[0].toUpperCase()}</AvatarFallback>
            </Avatar>
            <h1 className="text-xl font-bold">{otherUser.displayName || otherUser.email}</h1>
        </div>

        <Card className="flex-1 flex flex-col">
            <div className="flex-1 p-6 overflow-y-auto">
                <div className="space-y-6">
                {messages?.map((message, index) => {
                    const isCurrentUser = message.senderId === currentUser?.uid;
                    const showDate =
                    index === 0 ||
                    (messages[index - 1].timestamp &&
                        format(messages[index-1].timestamp.toDate(), 'yyyy-MM-dd') !== format(message.timestamp.toDate(), 'yyyy-MM-dd'));

                    return (
                    <div key={message.id}>
                        {showDate && (
                            <div className="text-center text-xs text-muted-foreground my-4">
                                {format(message.timestamp.toDate(), 'MMMM d, yyyy')}
                            </div>
                        )}
                        <div className={`flex items-end gap-2 ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
                        {!isCurrentUser && (
                            <Avatar className="h-8 w-8">
                                <AvatarImage src={undefined} alt={otherUser.displayName || otherUser.email}/>
                                <AvatarFallback>{otherUser.displayName?.[0] || otherUser.email[0].toUpperCase()}</AvatarFallback>
                            </Avatar>
                        )}
                        <div
                            className={`max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-2xl ${
                            isCurrentUser
                                ? 'bg-primary text-primary-foreground rounded-br-none'
                                : 'bg-muted rounded-bl-none'
                            }`}
                        >
                            <p className="text-sm">{message.text}</p>
                            <p className={`text-xs mt-1 ${isCurrentUser ? 'text-primary-foreground/70' : 'text-muted-foreground/70'}`}>
                                {message.timestamp ? format(message.timestamp.toDate(), 'p') : 'sending...'}
                            </p>
                        </div>
                         {isCurrentUser && (
                            <Avatar className="h-8 w-8">
                                <AvatarImage src={currentUser.photoURL || undefined} alt={currentUser.displayName || ''} />
                                <AvatarFallback>{currentUser.displayName?.[0] || currentUser.email?.[0].toUpperCase()}</AvatarFallback>
                            </Avatar>
                        )}
                        </div>
                    </div>
                    );
                })}
                <div ref={messagesEndRef} />
                </div>
            </div>

            <div className="p-4 border-t">
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    autoComplete="off"
                />
                <Button type="submit" size="icon" disabled={!newMessage.trim()}>
                    <Send className="h-4 w-4" />
                </Button>
                </form>
            </div>
        </Card>
    </div>
  );
}
