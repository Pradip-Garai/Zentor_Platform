'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Ban, Loader2, User, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from "@/components/ui/input"

const SuspenseUserPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredUsers, setFilteredUsers] = useState([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const usersCollection = collection(db, 'users');
        const usersSnapshot = await getDocs(usersCollection);
        const usersList = usersSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        setUsers(usersList);
        setFilteredUsers(usersList); // Initialize filtered users with all users
      } catch (error) {
        console.error('Error fetching users:', error);
        toast.error('Failed to load users');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  useEffect(() => {
    // Filter users based on search query
    const filtered = users.filter(user => {
      const searchRegex = new RegExp(searchQuery, 'i'); // 'i' for case-insensitive search
      return (
        searchRegex.test(user.displayName) ||
        searchRegex.test(user.email) ||
        searchRegex.test(user.userType)
      );
    });
    setFilteredUsers(filtered);
  }, [searchQuery, users]);

  const handleDeleteUser = async (userId) => {
    try {
      setDeletingId(userId);
      const userDocRef = doc(db, 'users', userId);
      await deleteDoc(userDocRef);
      setUsers(users.filter(user => user.id !== userId));
      setFilteredUsers(filteredUsers.filter(user => user.id !== userId)); // Update filtered users as well
      toast.success('User deleted successfully');
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to delete user');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          <p className="text-gray-400 font-light">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black p-6 pt-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-white mb-2">Manage Users</h1>
          <p className="text-gray-400">View and manage registered users</p>
        </div>

        {/* Search Input */}
        <div className="mb-6 flex items-center space-x-2">
          <Search className="h-5 w-5 text-gray-500" />
          <Input
            type="text"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-gray-900 text-white border-gray-700 focus:ring-gray-600 focus:border-gray-600"
          />
        </div>

        {/* User Cards Grid */}
        {filteredUsers.length === 0 ? (
          <div className="bg-black border border-gray-800 rounded-lg p-8 text-center">
            <p className="text-gray-400">No users found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredUsers.map(user => (
              <Card
                key={user.id}
                className="bg-black border border-gray-800 rounded-lg p-6 hover:border-gray-700 transition-all"
              >
                {/* User Avatar & Info */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="bg-gray-900 p-3 rounded-full border border-gray-800">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      {user.displayName || 'Unnamed User'}
                    </h2>
                    <p className="text-sm text-gray-400">{user.email}</p>
                  </div>
                </div>

                {/* User Metadata */}
                <div className="mb-6 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-gray-900 text-gray-300 px-2 py-1 rounded">
                      {user.userType || 'No role'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    ID: {user.id.substring(0, 8)}...
                  </p>
                </div>

                {/* Delete Button */}
                <Button
                  onClick={() => handleDeleteUser(user.id)}
                  disabled={deletingId === user.id}
                  className="w-full bg-red-900 hover:bg-red-800 text-white transition-all"
                >
                  {deletingId === user.id ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Ban className="h-4 w-4 mr-2" />
                  )}
                  {deletingId === user.id ? 'Deleting...' : 'Delete User'}
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SuspenseUserPage;