
'use client';

import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, getFirestore } from 'firebase/firestore';
import type { Chat } from '@/lib/types';
import { Loader } from '@/components/loader';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { useMemo } from 'react';

export default function ChatPage() {
  const { user } = useUser();
  const firestore = getFirestore();

  const chatsQuery = useMemoFirebase(
    () =>
      user
        ? query(
            collection(firestore, 'conversations'),
            where('participants', 'array-contains', user.uid)
            // orderBy('lastMessageTimestamp', 'desc') // This requires a composite index. Removing for now to prevent crash.
          )
        : null,
    [user, firestore]
  );

  const { data: chats, isLoading } = useCollection<Chat>(chatsQuery);

  // Manual sort on the client-side as a temporary workaround
  const sortedChats = useMemo(() => {
    if (!chats) return [];
    return [...chats].sort((a, b) => {
      const aTimestamp = a.lastMessageTimestamp?.toDate() || 0;
      const bTimestamp = b.lastMessageTimestamp?.toDate() || 0;
      return bTimestamp - aTimestamp;
    });
  }, [chats]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Conversations" />
      <Card>
        <CardHeader>
          <CardTitle>Your Chats</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading && <Loader />}
          {!isLoading && sortedChats && sortedChats.length > 0 && (
            <div className="space-y-4">
              {sortedChats.map((chat) => {
                const otherParticipantId = chat.participants.find(p => p !== user?.uid);
                if (!otherParticipantId) return null;
                const otherProfile = chat.participantProfiles[otherParticipantId];
                const otherUserName = otherProfile?.displayName || otherProfile?.email || 'Unknown User';

                return (
                  <Link href={`/chat/${otherParticipantId}`} key={chat.id}>
                    <div className="flex items-center gap-4 p-3 rounded-lg hover:bg-accent transition-colors cursor-pointer">
                      <Avatar>
                        <AvatarImage src={undefined} alt={otherUserName} />
                        <AvatarFallback>{otherUserName.charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex justify-between">
                          <p className="font-semibold">{otherUserName}</p>
                          {chat.lastMessageTimestamp && (
                            <p className="text-xs text-muted-foreground">
                              {formatDistanceToNow(chat.lastMessageTimestamp.toDate(), { addSuffix: true })}
                            </p>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground truncate">
                          {chat.lastMessageSenderId === user?.uid ? 'You: ' : ''}
                          {chat.lastMessage}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
          {!isLoading && (!chats || chats.length === 0) && (
            <div className="text-center text-muted-foreground py-12">
              You have no conversations. Start one from the Users page.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
