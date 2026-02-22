"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Search, UserPlus, Trophy, Activity, MessageSquare, Check, Clock, X, Mail } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { sendFriendRequest, acceptFriendRequest, getPendingRequests, getFriendsList, checkIsFriend } from "@/lib/blockchain/friends";
import { getUserProfile, searchUsersByEmail } from "@/lib/blockchain/users";
import { ethers } from "ethers";

interface User {
  address: string;
  name: string; // Will be "User [Address]" or email hash if we want
  avatar: string;
  rank: number;
  steps: number;
  status: string;
  isFriend?: boolean;
  isPending?: boolean;
}

export default function FriendsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [pendingRequests, setPendingRequests] = useState<string[]>([]);
  const [friends, setFriends] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ show: boolean; message: string }>({ show: false, message: "" });

  const currentUserAddress = typeof window !== "undefined" ? localStorage.getItem("evmAddress") : null;

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    if (!currentUserAddress) return;
    try {
      const [pending, friendsList] = await Promise.all([
        getPendingRequests(currentUserAddress),
        getFriendsList(currentUserAddress)
      ]);
      setPendingRequests(pending);
      setFriends(friendsList);

      // Load friend profiles
      if (friendsList.length > 0) {
        const friendProfiles = await Promise.all(friendsList.map(async (addr) => {
          const profile = await getUserProfile(addr);
          return {
            address: addr,
            name: "Friend " + addr.substring(0, 6),
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${addr}`,
            rank: 0,
            steps: 0,
            status: "Online",
            isFriend: true
          } as User;
        }));
        setUsers(friendProfiles);
      }

    } catch (error) {
      console.error("Error loading initial data:", error);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm || !currentUserAddress) return;

    setLoading(true);
    try {
      const normalizedSearch = searchTerm.toLowerCase().trim();
      console.log("Searching for:", normalizedSearch);

      // 1. Search Backend (Fast & No limits)
      try {
        const res = await fetch(`${BACKEND_URL}/search-users`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ term: normalizedSearch })
        });
        const data = await res.json();

        if (data.success && data.users.length > 0) {
          console.log("Found users in backend:", data.users);
          const backendUsers = data.users.map((u: any) => ({
            address: u.evmAddress,
            name: u.name || u.email,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.evmAddress}`,
            rank: 0,
            steps: 0,
            status: "Online",
            isFriend: friends.includes(u.evmAddress),
            isPending: pendingRequests.includes(u.evmAddress)
          }));
          setUsers(backendUsers);
          setLoading(false);
          return;
        }
      } catch (backendErr) {
        console.warn("Backend search failed, falling back to blockchain:", backendErr);
      }

      // 2. Fallback to Blockchain (Slower, limited range)
      const emailHash = ethers.id(normalizedSearch);
      console.log("Searching blockchain for email hash:", emailHash);

      const foundAddresses = await searchUsersByEmail(emailHash);
      console.log("Found addresses on chain:", foundAddresses);

      if (foundAddresses.length === 0) {
        alert("Aucun utilisateur trouvé (vérifiez l'email exact).");
        setUsers([]);
      } else {
        // Fetch profiles
        const foundUsers = await Promise.all(foundAddresses.map(async (addr) => {
          const profile = await getUserProfile(addr);
          const isFriend = friends.includes(addr);
          const isPending = pendingRequests.includes(addr);

          return {
            address: addr,
            name: searchTerm,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${addr}`,
            rank: 0,
            steps: profile?.weight || 0,
            status: "Online",
            isFriend,
            isPending
          } as User;
        }));
        setUsers(foundUsers);
      }

    } catch (error) {
      console.error("Search error:", error);
      alert("Erreur lors de la recherche.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddFriend = async (userAddress: string, userName: string) => {
    try {
      setToast({ show: true, message: `Sending request to ${userName}...` });
      await sendFriendRequest(userAddress);
      setToast({ show: true, message: `Friend request sent to ${userName}!` });
      setTimeout(() => setToast({ show: false, message: "" }), 3000);
    } catch (error) {
      console.error("Error sending friend request:", error);
      setToast({ show: true, message: "Error sending request. Please try again." });
      setTimeout(() => setToast({ show: false, message: "" }), 3000);
    }
  };

  const handleAcceptRequest = async (fromAddress: string) => {
    try {
      setToast({ show: true, message: "Accepting request..." });
      await acceptFriendRequest(fromAddress);
      setToast({ show: true, message: "Friend request accepted!" });
      setTimeout(() => setToast({ show: false, message: "" }), 3000);
      loadInitialData();
    } catch (error) {
      console.error("Error accepting request:", error);
      setToast({ show: true, message: "Error accepting request." });
      setTimeout(() => setToast({ show: false, message: "" }), 3000);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h1 className="text-4xl font-bold mb-2">
            Social <span className="text-neon-pink">Hub</span>
          </h1>
          <p className="text-gray-400">Connect with runners by email</p>
        </div>
        <div className="w-full md:w-auto flex gap-2">
          <Input
            placeholder="Search by email..."
            icon={<Mail className="w-4 h-4" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full md:w-64"
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Button onClick={handleSearch} disabled={loading}>
            <Search className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Pending Requests Section */}
      {pendingRequests.length > 0 && (
        <Card variant="neon" className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-neon-yellow" />
            Pending Requests ({pendingRequests.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingRequests.map((address) => (
              <div key={address} className="flex items-center gap-3 p-3 bg-black/40 rounded-lg border border-neon-yellow/20">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${address}`} alt="Avatar" className="w-10 h-10 rounded-full" />
                <div className="flex-1">
                  <h4 className="font-bold text-sm">{address.substring(0, 10)}...</h4>
                  <p className="text-xs text-gray-400">Wants to be your friend</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-neon-green hover:bg-neon-green/20"
                    onClick={() => handleAcceptRequest(address)}
                  >
                    <Check className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-neon-pink hover:bg-neon-pink/20">
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            Searching blockchain...
          </div>
        ) : users.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            {searchTerm ? "No users found with this email" : "Your friends will appear here"}
          </div>
        ) : (
          users.map((user) => (
            <Card key={user.address} variant="glass" className="flex items-center gap-4 p-4">
              <div className="relative">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-16 h-16 rounded-full border-2 border-white/10"
                />
                <div className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-black ${user.status === "Online" ? "bg-neon-green" : "bg-gray-500"}`} />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-lg truncate">{user.name}</h3>
                <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                  <span className="flex items-center gap-1">
                    <Activity className="w-3 h-3 text-neon-blue" /> {user.address.substring(0, 6)}...
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                {user.isFriend && (
                  <Link href={`/messages?userId=${user.address}`}>
                    <Button variant="ghost" size="sm" className="shrink-0 text-neon-blue hover:text-white hover:bg-neon-blue/20">
                      <MessageSquare className="w-5 h-5" />
                    </Button>
                  </Link>
                )}

                <Button
                  variant="ghost"
                  size="sm"
                  className={`shrink-0 ${user.isFriend ? "text-neon-green" :
                    user.isPending ? "text-neon-yellow" :
                      "text-neon-pink hover:text-white hover:bg-neon-pink/20"
                    }`}
                  onClick={() => !user.isFriend && !user.isPending && handleAddFriend(user.address, user.name)}
                  disabled={user.isFriend || user.isPending}
                >
                  {user.isFriend ? <Check className="w-5 h-5" /> :
                    user.isPending ? <Clock className="w-5 h-5" /> :
                      <UserPlus className="w-5 h-5" />}
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Toast Notification */}
      {toast.show && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-8 right-8 bg-glass-200 border border-neon-green/30 text-white px-6 py-4 rounded-xl shadow-[0_0_20px_rgba(57,255,20,0.3)] backdrop-blur-md z-50"
        >
          <div className="flex items-center gap-3">
            <Check className="w-5 h-5 text-neon-green" />
            <p className="font-medium">{toast.message}</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
