"use client";

import React, { useState, useEffect } from "react";
import { DotBackground } from "@/components/ui/DotBackground";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { resourcesDb } from "@/lib/firebase";
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  doc,
  arrayUnion,
  Timestamp,
  serverTimestamp,
  orderBy,
  query,
  deleteDoc,
} from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { LoadingScreen } from "@/components/ui/loading-screen";
// Remove useDashboardUpdate import

const categoryOptions = [
  "general",
  "frontend",
  "backend",
  "ai-ml",
  "blockchain",
  "data-structures-algorithms",
  "career-interview",
  "project-help",
  "resources-links",
  "other",
];

const CommunitySpacePage = () => {
  const { user } = useAuth();
  const [question, setQuestion] = useState("");
  const [posts, setPosts] = useState([]);
  const [tab, setTab] = useState("all");
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [category, setCategory] = useState("general");
  const [customCategory, setCustomCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [editingPostId, setEditingPostId] = useState(null);
  const [editingPostContent, setEditingPostContent] = useState("");
  const [editingReply, setEditingReply] = useState({
    postId: null,
    replyId: null,
    content: "",
  });
  // Remove useDashboardUpdate as we're using the API directly

  // Clear success message after 3 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // Edit post handlers
  const startEditPost = (post) => {
    setEditingPostId(post.id);
    setEditingPostContent(post.content);
  };
  const cancelEditPost = () => {
    setEditingPostId(null);
    setEditingPostContent("");
  };
  const saveEditPost = async (postId) => {
    if (!editingPostContent.trim()) return;
    setLoading(true);
    try {
      const postDoc = doc(resourcesDb, "communityPosts", postId);
      await updateDoc(postDoc, { content: editingPostContent });
      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post.id === postId ? { ...post, content: editingPostContent } : post
        )
      );
      setEditingPostId(null);
      setEditingPostContent("");
    } catch (err) {
      console.error("Failed to edit post", err);
    } finally {
      setLoading(false);
    }
  };

  // Edit reply handlers
  const startEditReply = (postId, reply) => {
    setEditingReply({ postId, replyId: reply.id, content: reply.content });
  };
  const cancelEditReply = () => {
    setEditingReply({ postId: null, replyId: null, content: "" });
  };
  const saveEditReply = async (postId, replyId) => {
    if (!editingReply.content.trim()) return;
    setLoading(true);
    try {
      const postDoc = doc(resourcesDb, "communityPosts", postId);
      // Get the post's replies, update the content of the reply with replyId
      const post = posts.find((p) => p.id === postId);
      if (!post) return;
      const updatedReplies = (post.replies || []).map((r) =>
        r.id === replyId ? { ...r, content: editingReply.content } : r
      );
      await updateDoc(postDoc, { replies: updatedReplies });
      setPosts((prevPosts) =>
        prevPosts.map((p) =>
          p.id === postId ? { ...p, replies: updatedReplies } : p
        )
      );
      setEditingReply({ postId: null, replyId: null, content: "" });
    } catch (err) {
      console.error("Failed to edit reply", err);
    } finally {
      setLoading(false);
    }
  };

  // Delete post handler with custom confirmation UI
  const handleDeletePost = async (postId) => {
    if (!user) return;
    setLoading(true);
    try {
      await deleteDoc(doc(resourcesDb, "communityPosts", postId));
      setPosts((prevPosts) => prevPosts.filter((post) => post.id !== postId));
    } catch (err) {
      console.error("Failed to delete post", err);
    } finally {
      setLoading(false);
      setDeleteConfirmId(null);
    }
  };

  // Fetch posts from Firestore on mount
  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      try {
        const q = query(
          collection(resourcesDb, "communityPosts"),
          orderBy("createdAt", "desc")
        );
        const querySnapshot = await getDocs(q);
        const postsData = querySnapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setPosts(postsData);
      } catch (error) {
        console.error("Error fetching posts:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const handleAsk = async () => {
    const finalCategory =
      category === "other" && customCategory.trim()
        ? customCategory.trim()
        : category;
    if (question.trim() && user) {
      setLoading(true);
      try {
        // Create the post in community posts collection
        const postsRef = collection(resourcesDb, "communityPosts");
        const docRef = await addDoc(postsRef, {
          userId: user.uid,
          user: user.displayName || user.email || "Anonymous",
          userAvatar: user.photoURL || null,
          content: question,
          category: finalCategory,
          tags: [finalCategory], // Add tags array with the category
          createdAt: serverTimestamp(),
          likes: 0,
          replies: [],
        });

        // Fetch the new post and add it to the posts list
        const newPostDoc = await getDoc(docRef);
        const newPost = { id: docRef.id, ...newPostDoc.data() };
        setPosts((prevPosts) => [newPost, ...prevPosts]);

        // Update progress to mark community joined
        let retryCount = 0;
        const maxRetries = 3;

        while (retryCount < maxRetries) {
          try {
            const response = await fetch("/api/track-activity", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                userId: user.uid,
                action: "Posted in community",
                progressUpdate: {
                  joinedCommunity: true,
                  communityPostCreated: true, // Add both flags to ensure compatibility
                },
              }),
            });
            const result = await response.json();

            if (!response.ok) {
              throw new Error(result.message || "Failed to update progress");
            }

            // If successful, show success message with progress update
            setSuccessMessage(
              "Post created and progress updated successfully!"
            );
            // Break the retry loop
            break;
          } catch (progressError) {
            console.error(
              `Failed to update progress (attempt ${
                retryCount + 1
              }/${maxRetries}):`,
              progressError
            );
            retryCount++;

            if (retryCount === maxRetries) {
              setSuccessMessage(
                "Post created, but progress update failed. Please refresh the page to see your updated progress."
              );
            } else {
              // Wait for a short time before retrying
              await new Promise((resolve) =>
                setTimeout(resolve, 1000 * retryCount)
              );
            }
          }
        }

        // Clear form
        setQuestion("");
        setCategory("general");
        setCustomCategory("");

        // Clear success message after 3 seconds
        setTimeout(() => setSuccessMessage(""), 3000);
      } catch (error) {
        console.error("Error creating post:", error);
        setSuccessMessage("Failed to create post. Please try again.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleReply = async (postId) => {
    if (!replyText.trim() || !user) return;
    const reply = {
      id: Date.now(),
      userId: user.uid, // Store unique user ID
      user: user.displayName || user.email || "Anonymous",
      userEmail: user.email || "", // Store email for additional identification
      content: replyText,
    };
    const postDoc = doc(resourcesDb, "communityPosts", postId);
    await updateDoc(postDoc, { replies: arrayUnion(reply) });
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === postId
          ? { ...post, replies: [...(post.replies || []), reply] }
          : post
      )
    );
    setReplyingTo(null);
    setReplyText("");
  };

  // Helper function to check if current user owns a post/reply
  const isOwner = (item) => {
    if (!user || !item) return false;

    // Primary check: use userId if available (secure)
    if (item.userId) {
      return item.userId === user.uid;
    }

    // Fallback for legacy posts: use display name/email (less secure)
    return item.user === user.displayName || item.user === user.email;
  };

  const renderPost = (post) => (
    <div
      key={post.id}
      className="bg-zinc-100 dark:bg-zinc-800 rounded-lg p-4 shadow flex flex-col gap-2"
    >
      <div className="flex items-center gap-2">
        <span className="font-semibold text-zinc-700 dark:text-zinc-200">
          {post.user}
        </span>
        {/* Show user indicator if it's current user's post */}
        {isOwner(post) && (
          <Badge
            variant="secondary"
            className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
          >
            You
          </Badge>
        )}
        {(post.tags || []).map((tag) => (
          <Badge
            key={tag}
            className="border-2 bg-primary/80 text-black"
            variant="outline"
          >
            {tag}
          </Badge>
        ))}
        {/* Show edit/delete buttons if user is the post owner */}
        {isOwner(post) && (
          <>
            {deleteConfirmId === post.id ? (
              <div className="flex gap-2 ml-auto items-center">
                <span className="text-xs text-zinc-500 dark:text-zinc-300 justify-center items-center">
                  Confirm delete?
                </span>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDeletePost(post.id)}
                >
                  Yes
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setDeleteConfirmId(null)}
                >
                  No
                </Button>
              </div>
            ) : editingPostId === post.id ? (
              <div className="flex gap-2 ml-auto">
                <Button size="sm" variant="outline" onClick={cancelEditPost}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={() => saveEditPost(post.id)}
                  disabled={!editingPostContent.trim()}
                >
                  Save
                </Button>
              </div>
            ) : (
              <div className="flex gap-2 ml-auto">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => startEditPost(post)}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => setDeleteConfirmId(post.id)}
                >
                  Delete
                </Button>
              </div>
            )}
          </>
        )}
      </div>
      {editingPostId === post.id ? (
        <Textarea
          value={editingPostContent}
          onChange={(e) => setEditingPostContent(e.target.value)}
          className="mb-2"
          autoFocus
        />
      ) : (
        <div className="text-zinc-600 dark:text-zinc-300">{post.content}</div>
      )}
      <div className="text-xs text-zinc-400">
        Replies: {post.replies?.length || 0}
      </div>
      <div className="space-y-2 mt-2">
        {post.replies && post.replies.length > 0 && (
          <div className="pl-4 border-l border-zinc-300 dark:border-zinc-700 space-y-2">
            {post.replies.map((reply) => (
              <div key={reply.id} className="flex gap-2 items-center">
                <span className="font-semibold text-xs text-zinc-500 dark:text-zinc-400">
                  {reply.user}:
                </span>
                {editingReply.postId === post.id &&
                editingReply.replyId === reply.id ? (
                  <>
                    <Textarea
                      value={editingReply.content}
                      onChange={(e) =>
                        setEditingReply((r) => ({
                          ...r,
                          content: e.target.value,
                        }))
                      }
                      className="mb-1"
                      autoFocus
                      style={{ minHeight: 30, fontSize: 12 }}
                    />
                    <Button
                      className="text-xs h-6 w-12"
                      size="xs"
                      variant="outline"
                      onClick={cancelEditReply}
                    >
                      Cancel
                    </Button>
                    <Button
                      className="text-xs h-6 w-9"
                      size="xs"
                      onClick={() => saveEditReply(post.id, reply.id)}
                      disabled={!editingReply.content.trim()}
                    >
                      Save
                    </Button>
                  </>
                ) : (
                  <>
                    <span className="text-xs text-zinc-700 dark:text-zinc-200">
                      {reply.content}
                    </span>
                    {isOwner(reply) && (
                      <Button
                        className="text-xs h-6 w-12"
                        size="md"
                        variant="outline"
                        onClick={() => startEditReply(post.id, reply)}
                      >
                        Edit
                      </Button>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        )}
        {replyingTo === post.id ? (
          <div className="flex flex-col gap-2 mt-2">
            <Textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write your reply..."
              className="mb-1"
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => handleReply(post.id)}
                disabled={!replyText.trim()}
              >
                Reply
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setReplyingTo(null);
                  setReplyText("");
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setReplyingTo(post.id)}
          >
            Reply
          </Button>
        )}
      </div>
    </div>
  );

  if (loading) {
    return <LoadingScreen message="Loading community posts..." />;
  }

  return (
    <div className="relative mt-8 bg-black/70 min-h-screen flex flex-col items-center justify-start py-10 px-2 md:px-0">
      <DotBackground />
      <div className="max-w-7xl px-2 w-full z-10">
        <h1 className="text-3xl md:text-4xl font-bold mb-2 text-center">
          Community Space
        </h1>
        <p className="text-center text-gray-400 mb-8">
          Ask questions, share knowledge, and connect with peers!
        </p>
        <div className="bg-white/80 dark:bg-zinc-900/80 rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-2">Ask a Question</h2>
          {successMessage && (
            <div className="mb-4 p-2 bg-green-100 text-green-700 rounded-md text-sm">
              {successMessage}
            </div>
          )}
          <div className="flex flex-col md:flex-row gap-2 mb-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-md px-3 py-2 text-base bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-primary h-full border-2"
              style={{ minWidth: 140 }}
            >
              {categoryOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === "general"
                    ? "General"
                    : opt === "frontend"
                    ? "Frontend"
                    : opt === "backend"
                    ? "Backend"
                    : opt === "ai-ml"
                    ? "AI / ML"
                    : opt === "blockchain"
                    ? "Blockchain"
                    : opt === "data-structures-algorithms"
                    ? "Data Structures & Algorithms"
                    : opt === "career-interview"
                    ? "Career & Interview"
                    : opt === "project-help"
                    ? "Project Help"
                    : opt === "resources-links"
                    ? "Resources & Links"
                    : opt === "other"
                    ? "Other"
                    : opt}
                </option>
              ))}
            </select>
            {category === "other" && (
              <input
                type="text"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Enter custom category"
                maxLength={30}
                className="rounded-md border px-3 py-2 text-base bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-primary"
                style={{ minWidth: 120, maxWidth: 220 }}
              />
            )}
            <Textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Type your question here..."
              className="flex-1 min-h-10"
            />
          </div>
          <Button
            onClick={handleAsk}
            disabled={
              !question.trim() ||
              (category === "other" && !customCategory.trim())
            }
          >
            Post
          </Button>
        </div>
        <Tabs value={tab} onValueChange={setTab} className="mb-6">
          <TabsList>
            <TabsTrigger value="all">All Posts</TabsTrigger>
            <TabsTrigger value="mine">My Posts</TabsTrigger>
          </TabsList>
          <TabsContent value="all">
            <div className="space-y-4">
              {posts.length === 0 && (
                <div className="text-center text-zinc-400">No posts yet.</div>
              )}
              {posts.map(renderPost)}
            </div>
          </TabsContent>
          <TabsContent value="mine">
            <div className="space-y-4">
              {posts.filter((p) => isOwner(p)).length === 0 && (
                <div className="text-center text-zinc-400">
                  You haven't posted yet.
                </div>
              )}
              {posts.filter((p) => isOwner(p)).map(renderPost)}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default CommunitySpacePage;
