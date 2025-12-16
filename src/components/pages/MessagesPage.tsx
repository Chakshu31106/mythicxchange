import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useMember } from '@/integrations';
import { BaseCrudService } from '@/integrations';
import { UserProfiles } from '@/entities';
import { Image } from '@/components/ui/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { User, Send } from 'lucide-react';
import { motion } from 'framer-motion';

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: Date;
  itemName?: string;
}

export default function MessagesPage() {
  const { member } = useMember();
  const location = useLocation();
  const [users, setUsers] = useState<UserProfiles[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserProfiles | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [currentUserProfile, setCurrentUserProfile] = useState<UserProfiles | null>(null);

  useEffect(() => {
    loadData();
  }, [member]);

  const loadData = async () => {
    if (!member?.loginEmail) {
      setLoading(false);
      return;
    }

    setLoading(true);

    // Load all users
    const { items: allUsers } = await BaseCrudService.getAll<UserProfiles>('userprofiles');
    setUsers(allUsers);

    // Find current user profile
    const profile = allUsers.find((p) => p.contactEmail === member.loginEmail);
    setCurrentUserProfile(profile || null);

    // If coming from item detail page, select the seller
    if (location.state?.sellerId) {
      const seller = allUsers.find((u) => u._id === location.state.sellerId);
      if (seller) {
        setSelectedUser(seller);
      }
    }

    setLoading(false);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!messageText.trim() || !selectedUser || !currentUserProfile) return;

    const newMessage: Message = {
      id: crypto.randomUUID(),
      senderId: currentUserProfile._id,
      receiverId: selectedUser._id,
      content: messageText,
      timestamp: new Date(),
      itemName: location.state?.itemName,
    };

    setMessages([...messages, newMessage]);
    setMessageText('');
  };

  const getConversationMessages = () => {
    if (!selectedUser || !currentUserProfile) return [];
    
    return messages.filter(
      (msg) =>
        (msg.senderId === currentUserProfile._id && msg.receiverId === selectedUser._id) ||
        (msg.senderId === selectedUser._id && msg.receiverId === currentUserProfile._id)
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  const conversationMessages = getConversationMessages();
  const otherUsers = users.filter((u) => u._id !== currentUserProfile?._id);

  return (
    <div className="min-h-screen bg-background">
      {/* Header Section */}
      <section className="bg-gradient-to-r from-primary/20 via-secondary/20 to-primary/20 py-16 px-4">
        <div className="max-w-[100rem] mx-auto">
          <h1 className="font-heading text-4xl sm:text-5xl text-foreground mb-2">
            Messages
          </h1>
          <p className="font-paragraph text-lg text-foreground/70">
            Connect with other heroes and negotiate your trades
          </p>
        </div>
      </section>

      {/* Messages Section */}
      <section className="py-12 px-4">
        <div className="max-w-[100rem] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
            {/* Users List */}
            <div className="bg-marble-white rounded-xl shadow-lg overflow-hidden">
              <div className="p-4 border-b border-gold-accent/20">
                <h2 className="font-heading text-xl text-foreground">Conversations</h2>
              </div>
              <div className="overflow-y-auto h-[calc(600px-60px)]">
                {otherUsers.length === 0 ? (
                  <div className="p-4 text-center">
                    <p className="font-paragraph text-sm text-foreground/60">
                      No other users available
                    </p>
                  </div>
                ) : (
                  otherUsers.map((user) => (
                    <motion.button
                      key={user._id}
                      whileHover={{ backgroundColor: 'rgba(184, 134, 11, 0.05)' }}
                      onClick={() => setSelectedUser(user)}
                      className={`w-full p-4 flex items-center gap-3 border-b border-gold-accent/10 transition-colors ${
                        selectedUser?._id === user._id ? 'bg-primary/10' : ''
                      }`}
                    >
                      {user.profilePicture ? (
                        <Image
                          src={user.profilePicture}
                          alt={user.userName || 'User'}
                          width={48}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="w-6 h-6 text-primary" />
                        </div>
                      )}
                      <div className="text-left flex-1">
                        <p className="font-heading text-base text-foreground">
                          {user.userName || 'Anonymous Hero'}
                        </p>
                        {user.userLocation && (
                          <p className="font-paragraph text-xs text-foreground/60">
                            {user.userLocation}
                          </p>
                        )}
                      </div>
                    </motion.button>
                  ))
                )}
              </div>
            </div>

            {/* Chat Area */}
            <div className="lg:col-span-2 bg-marble-white rounded-xl shadow-lg overflow-hidden flex flex-col">
              {selectedUser ? (
                <>
                  {/* Chat Header */}
                  <div className="p-4 border-b border-gold-accent/20 flex items-center gap-3">
                    {selectedUser.profilePicture ? (
                      <Image
                        src={selectedUser.profilePicture}
                        alt={selectedUser.userName || 'User'}
                        width={48}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="w-6 h-6 text-primary" />
                      </div>
                    )}
                    <div>
                      <h2 className="font-heading text-xl text-foreground">
                        {selectedUser.userName || 'Anonymous Hero'}
                      </h2>
                      {selectedUser.userLocation && (
                        <p className="font-paragraph text-sm text-foreground/60">
                          {selectedUser.userLocation}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {conversationMessages.length === 0 ? (
                      <div className="text-center py-12">
                        <p className="font-paragraph text-base text-foreground/60">
                          No messages yet. Start the conversation!
                        </p>
                      </div>
                    ) : (
                      conversationMessages.map((msg) => {
                        const isSent = msg.senderId === currentUserProfile?._id;
                        return (
                          <div
                            key={msg.id}
                            className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[70%] rounded-lg p-3 ${
                                isSent
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-secondary text-secondary-foreground'
                              }`}
                            >
                              {msg.itemName && (
                                <p className="font-paragraph text-xs opacity-80 mb-1">
                                  Re: {msg.itemName}
                                </p>
                              )}
                              <p className="font-paragraph text-sm">{msg.content}</p>
                              <p className="font-paragraph text-xs opacity-70 mt-1">
                                {msg.timestamp.toLocaleTimeString()}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Message Input */}
                  <form onSubmit={handleSendMessage} className="p-4 border-t border-gold-accent/20">
                    <div className="flex gap-2">
                      <Textarea
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        placeholder="Type your message..."
                        rows={2}
                        className="flex-1"
                      />
                      <Button type="submit" size="lg" className="flex items-center gap-2">
                        <Send className="w-4 h-4" />
                        Send
                      </Button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <p className="font-paragraph text-lg text-foreground/60">
                    Select a conversation to start messaging
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
