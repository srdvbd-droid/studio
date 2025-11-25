
'use client';

import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, getFirestore, orderBy } from 'firebase/firestore';
import type { Chat } from '@/lib/types';
import { Loader } from '@/components/loader';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';

export default function ChatPage() {
  const { user } = useUser();
  const firestore = getFirestore();

  const chatsQuery = useMemoFirebase(
    () =>
      user
        ? query(
            collection(firestore, 'conversations'),
            where('participants', 'array-contains', user.uid),
            orderBy('lastMessageTimestamp', 'desc')
          )
        : null,
    [user, firestore]
  );

  const { data: chats, isLoading } = useCollection<Chat>(chatsQuery);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Conversations" />
      <Card>
        <CardHeader>
          <CardTitle>Your Chats</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading && <Loader />}
          {!isLoading && chats && (
            <div className="space-y-4">
              {chats.map((chat) => {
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
          {!isLoading && !chats?.length && (
            <div className="text-center text-muted-foreground py-12">
              You have no conversations. Start one from the Users page.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
