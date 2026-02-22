"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Send, Search, MoreVertical, Phone, Video, Lock } from "lucide-react";
import { getFriendsList } from "@/lib/blockchain/friends";
import { getUserProfile, getHederaPublicKey } from "@/lib/blockchain/users";
import { createChatTopic, getChatTopicId, sendChatMessage, getMessagesFromTopic } from "@/lib/blockchain/chat";

interface Message {
  sender: string;
  text: string;
  time: string;
  isEncrypted?: boolean;
}

interface Friend {
  address: string;
  name: string;
  avatar: string;
  status: string;
  publicKey?: string;
}

export default function MessagesPage() {
  const searchParams = useSearchParams();
  const userIdParam = searchParams.get("userId");

  const [friends, setFriends] = useState<Friend[]>([]);
  const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);
  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [topicId, setTopicId] = useState<string | null>(null);
  const [isTopicCreating, setIsTopicCreating] = useState(false);

  const pollingInterval = useRef<NodeJS.Timeout | null>(null);
  const currentUserAddress = typeof window !== "undefined" ? localStorage.getItem("evmAddress") : null;

  useEffect(() => {
    loadFriends();
    return () => {
      if (pollingInterval.current) clearInterval(pollingInterval.current);
    };
  }, []);

  useEffect(() => {
    if (userIdParam && friends.length > 0) {
      const friend = friends.find(f => f.address === userIdParam);
      if (friend) {
        selectFriend(friend);
      }
    }
  }, [userIdParam, friends]);

  const loadFriends = async () => {
    if (!currentUserAddress) {
      setLoading(false);
      return;
    }

    try {
      const friendAddresses = await getFriendsList(currentUserAddress);

      const loadedFriends: Friend[] = [];

      for (const addr of friendAddresses) {
        // Get profile to find Hedera ID
        const profile = await getUserProfile(addr);
        let publicKey = undefined;

        if (profile && profile.hederaID) {
          // Try to get public key from Mirror Node
          const key = await getHederaPublicKey(profile.hederaID);
          if (key) publicKey = key;
        }

        loadedFriends.push({
          address: addr,
          name: profile?.goal || `User ${addr.slice(0, 6)}...`, // Using goal as name for now or fallback
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${addr}`,
          status: "Online",
          publicKey
        });
      }

      setFriends(loadedFriends);

      if (loadedFriends.length > 0 && !selectedFriend) {
        // Don't auto-select if we have a param, it will be handled by the other effect
        if (!userIdParam) selectFriend(loadedFriends[0]);
      }
    } catch (error) {
      console.error("Error loading friends:", error);
    } finally {
      setLoading(false);
    }
  };

  const selectFriend = async (friend: Friend) => {
    setSelectedFriend(friend);
    setChatHistory([]);
    setTopicId(null);
    if (pollingInterval.current) clearInterval(pollingInterval.current);

    if (!currentUserAddress) return;

    try {
      setIsTopicCreating(true);

      // Get or create HCS topic via backend
      let topic = await getChatTopicId(currentUserAddress, friend.address);

      if (!topic) {
        console.log("Creating new topic for", currentUserAddress, friend.address);
        topic = await createChatTopic(currentUserAddress, friend.address);
      }

      setTopicId(topic);
      setIsTopicCreating(false);

      // Start polling for messages
      pollMessages(topic);
      pollingInterval.current = setInterval(() => pollMessages(topic!), 3000);

    } catch (error) {
      console.error("Error loading chat:", error);
      setIsTopicCreating(false);
    }
  };

  const pollMessages = async (topic: string) => {
    if (!topic) return;

    try {
      const messages = await getMessagesFromTopic(topic);

      // Process messages
      const formattedMessages = await Promise.all(messages.map(async (msg: any) => {
        let text = msg.content;
        let isEncrypted = true;

        // Check if message is from me
        const isMe = msg.sender === currentUserAddress;

        return {
          sender: isMe ? "me" : "them",
          text: text,
          time: new Date(msg.timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isEncrypted
        };
      }));

      setChatHistory(formattedMessages);
    } catch (error) {
      console.error("Error polling messages:", error);
    }
  };

  const handleSend = async () => {
    if (!message.trim() || !topicId || !selectedFriend || !currentUserAddress) return;

    const msgText = message;
    setMessage(""); // Clear input immediately

    try {
      // If friend has public key, encrypt. Otherwise send plaintext (fallback)
      if (selectedFriend.publicKey) {
        await sendChatMessage(topicId, msgText, selectedFriend.publicKey, currentUserAddress);
      } else {
        // Fallback: Send plaintext (or warn user)
        alert("Cannot send encrypted message: User has no public key.");
        return;
      }

      // Refresh messages immediately
      pollMessages(topicId);
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Failed to send message");
    }
  };

  const handleDecrypt = async (msg: Message) => {
    if (!currentUserAddress) return;
    try {
      // Request decryption from MetaMask
      const decrypted = await (window as any).ethereum.request({
        method: 'eth_decrypt',
        params: [msg.text, currentUserAddress],
      });

      // Update message in state
      setChatHistory(prev => prev.map(m =>
        m.text === msg.text ? { ...m, text: decrypted, isEncrypted: false } : m
      ));
    } catch (error) {
      console.error("Decryption failed:", error);
      alert("Could not decrypt message");
    }
  };

  if (!currentUserAddress) {
    return (
      <div className="h-[calc(100vh-8rem)] flex items-center justify-center">
        <div className="text-center text-gray-500">
          <p className="text-xl mb-4">Please connect your wallet to access messages</p>
          <Button variant="neon">Connect Wallet</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-6">
      {/* Sidebar - Friends List */}
      <Card variant="glass" className="w-1/3 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-white/10 space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            Messages <span className="text-xs bg-neon-blue text-black px-2 py-0.5 rounded-full">{friends.length}</span>
          </h2>
          <Input
            placeholder="Search chats..."
            icon={<Search className="w-4 h-4" />}
          />
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : (
            friends.map((friend) => (
              <div
                key={friend.address}
                onClick={() => selectFriend(friend)}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${selectedFriend?.address === friend.address
                  ? "bg-white/10 border border-neon-blue/30"
                  : "hover:bg-white/5"
                  }`}
              >
                <div className="relative">
                  <img src={friend.avatar} alt={friend.name} className="w-10 h-10 rounded-full" />
                  <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-black ${friend.status === "Online" ? "bg-neon-green" : "bg-gray-500"
                    }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm truncate">{friend.name}</h4>
                  <p className="text-xs text-gray-400 truncate">
                    {friend.publicKey ? "Encrypted Chat" : "No Public Key"}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Main Chat Area */}
      {selectedFriend ? (
        <Card variant="glass" className="flex-1 flex flex-col overflow-hidden">
          {/* Chat Header */}
          <div className="p-4 border-b border-white/10 flex justify-between items-center bg-black/20">
            <div className="flex items-center gap-3">
              <img src={selectedFriend.avatar} alt={selectedFriend.name} className="w-10 h-10 rounded-full" />
              <div>
                <h3 className="font-bold">{selectedFriend.name}</h3>
                <p className="text-xs text-neon-green flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse" />
                  {selectedFriend.status}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm"><Phone className="w-4 h-4" /></Button>
              <Button variant="ghost" size="sm"><Video className="w-4 h-4" /></Button>
              <Button variant="ghost" size="sm"><MoreVertical className="w-4 h-4" /></Button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {isTopicCreating ? (
              <div className="flex justify-center items-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neon-blue"></div>
                <span className="ml-2">Creating secure channel...</span>
              </div>
            ) : chatHistory.length === 0 ? (
              <div className="text-center text-gray-500 mt-10">No messages yet. Start the conversation!</div>
            ) : (
              chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.sender === "me" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[70%] p-3 rounded-2xl ${msg.sender === "me"
                    ? "bg-neon-blue/20 border border-neon-blue/30 rounded-tr-none text-white"
                    : "bg-white/10 border border-white/5 rounded-tl-none text-gray-200"
                    }`}>
                    {msg.isEncrypted ? (
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 text-yellow-500 text-xs">
                          <Lock className="w-3 h-3" /> Encrypted Message
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-xs h-6 bg-white/5"
                          onClick={() => handleDecrypt(msg)}
                        >
                          Decrypt
                        </Button>
                      </div>
                    ) : (
                      <p className="text-sm">{msg.text}</p>
                    )}
                    <p className="text-[10px] opacity-50 text-right mt-1">{msg.time}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-white/10 bg-black/20 flex gap-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder={selectedFriend.publicKey ? "Type a secure message..." : "Recipient has no public key"}
              className="flex-1"
              disabled={!selectedFriend.publicKey || isTopicCreating}
            />
            <Button onClick={handleSend} variant="neon" size="sm" disabled={!selectedFriend.publicKey || isTopicCreating}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      ) : (
        <Card variant="glass" className="flex-1 flex items-center justify-center">
          <div className="text-center text-gray-500">
            <p>Select a friend to start chatting</p>
          </div>
        </Card>
      )}
    </div>
  );
}