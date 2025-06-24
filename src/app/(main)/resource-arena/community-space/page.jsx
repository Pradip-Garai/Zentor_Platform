"use client";

import React, { useState, useEffect } from "react";
import { DotBackground } from "@/components/ui/DotBackground";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/firebase";
import { collection, addDoc, getDocs, updateDoc, doc, arrayUnion, Timestamp, orderBy, query } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { LoadingScreen } from "@/components/ui/loading-screen";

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
	"motivation-stories",
	"other",
];

const CommunitySpacePage = () => {
	const { user } = useAuth();
	const [question, setQuestion] = useState("");
	const [posts, setPosts] = useState([]); // Start with no posts
	const [tab, setTab] = useState("all");
	const [replyingTo, setReplyingTo] = useState(null); // post id
	const [replyText, setReplyText] = useState("");
	const [category, setCategory] = useState("general");
	const [customCategory, setCustomCategory] = useState("");
	const [loading, setLoading] = useState(true);

	// Fetch posts from Firestore on mount
	useEffect(() => {
		const fetchPosts = async () => {
			setLoading(true);
			const q = query(collection(db, "communityPosts"), orderBy("createdAt", "desc"));
			const querySnapshot = await getDocs(q);
			const postsData = querySnapshot.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() }));
			setPosts(postsData);
			setLoading(false);
		};
		fetchPosts();
	}, []);

	const handleAsk = async () => {
		const finalCategory = category === "other" && customCategory.trim() ? customCategory.trim() : category;
		if (question.trim() && user) {
			const newPost = {
				user: user.displayName || user.email || "Anonymous",
				content: question,
				tags: [finalCategory],
				replies: [],
				createdAt: Timestamp.now(),
			};
			const docRef = await addDoc(collection(db, "communityPosts"), newPost);
			setPosts(prev => [{ id: docRef.id, ...newPost }, ...prev]);
			setQuestion("");
			setCategory("general");
			setCustomCategory("");
		}
	};

	const handleReply = async (postId) => {
		if (!replyText.trim() || !user) return;
		const reply = { id: Date.now(), user: user.displayName || user.email || "Anonymous", content: replyText };
		const postDoc = doc(db, "communityPosts", postId);
		await updateDoc(postDoc, { replies: arrayUnion(reply) });
		setPosts(prevPosts => prevPosts.map(post => post.id === postId ? { ...post, replies: [...(post.replies || []), reply] } : post));
		setReplyingTo(null);
		setReplyText("");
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
				{post.tags.map((tag) => (
					<Badge key={tag} variant="secondary">
						{tag}
					</Badge>
				))}
			</div>
			<div className="text-zinc-600 dark:text-zinc-300">{post.content}</div>
			<div className="text-xs text-zinc-400">
				Replies: {post.replies?.length || 0}
			</div>
			<div className="space-y-2 mt-2">
				{post.replies && post.replies.length > 0 && (
					<div className="pl-4 border-l border-zinc-300 dark:border-zinc-700 space-y-2">
						{post.replies.map((reply) => (
							<div key={reply.id} className="flex gap-2 items-start">
								<span className="font-semibold text-xs text-zinc-500 dark:text-zinc-400">
									{reply.user}:
								</span>
								<span className="text-xs text-zinc-700 dark:text-zinc-200">{reply.content}</span>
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
							<Button size="sm" onClick={() => handleReply(post.id)} disabled={!replyText.trim()}>
								Reply
							</Button>
							<Button size="sm" variant="ghost" onClick={() => { setReplyingTo(null); setReplyText(""); }}>
								Cancel
							</Button>
						</div>
					</div>
				) : (
					<Button size="sm" variant="outline" onClick={() => setReplyingTo(post.id)}>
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
					<div className="flex flex-col md:flex-row gap-2 mb-2">
						<select
							value={category}
							onChange={e => setCategory(e.target.value)}
							className="rounded-md border px-3 py-2 text-base bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-primary"
							style={{ minWidth: 140 }}
						>
							{categoryOptions.map(opt => (
								<option key={opt} value={opt}>{
									opt === "general" ? "General" :
									opt === "frontend" ? "Frontend" :
									opt === "backend" ? "Backend" :
									opt === "ai-ml" ? "AI / ML" :
									opt === "blockchain" ? "Blockchain" :
									opt === "data-structures-algorithms" ? "Data Structures & Algorithms" :
									opt === "career-interview" ? "Career & Interview" :
									opt === "project-help" ? "Project Help" :
									opt === "resources-links" ? "Resources & Links" :
									opt === "motivation-stories" ? "Motivation & Stories" :
									opt === "other" ? "Other" : opt
								}</option>
							))}
						</select>
						{category === "other" && (
							<input
								type="text"
								value={customCategory}
								onChange={e => setCustomCategory(e.target.value)}
								placeholder="Enter custom category"
								maxLength={30}
								className="rounded-md border px-3 py-2 text-base bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-primary"
								style={{ minWidth: 120, maxWidth: 220 }}
							/>
						)}
						<Textarea
							value={question}
							onChange={e => setQuestion(e.target.value)}
							placeholder="Type your question here..."
							className="flex-1 min-h-10"
						/>
					</div>
					<Button onClick={handleAsk} disabled={!question.trim() || (category === "other" && !customCategory.trim())}>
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
							{posts.filter((p) => (user && (p.user === user.displayName || p.user === user.email))).length === 0 && (
								<div className="text-center text-zinc-400">
									You haven't posted yet.
								</div>
							)}
							{posts
								.filter((p) => user && (p.user === user.displayName || p.user === user.email))
								.map(renderPost)}
						</div>
					</TabsContent>
				</Tabs>
			</div>
		</div>
	);
};

export default CommunitySpacePage;