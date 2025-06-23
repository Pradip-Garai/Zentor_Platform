"use client";

import React, { useState, useRef, useEffect } from "react";
import { DotBackground } from "@/components/ui/DotBackground";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

const mockMessages = [
	{ id: 1, user: "Jane Doe", content: "Hey everyone! Welcome to the community chat." },
	{ id: 2, user: "John Smith", content: "Hi Jane! Excited to connect with everyone." },
	{ id: 3, user: "You", content: "Hello! Let's share resources and help each other." },
]; 

const userProfiles = {
	"Jane Doe": {
		name: "Jane Doe",
		avatar: "https://ui-avatars.com/api/?name=Jane+Doe&background=0D8ABC&color=fff",
	},
	"John Smith": {
		name: "John Smith",
		avatar: "https://ui-avatars.com/api/?name=John+Smith&background=F39C12&color=fff",
	},
	You: {
		name: "You",
		avatar: "https://ui-avatars.com/api/?name=You&background=2ECC71&color=fff",
	},
};

const CommunityChatPage = () => {
	const [messages, setMessages] = useState(mockMessages);
	const [input, setInput] = useState("");
	const messagesEndRef = useRef(null);

	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages]);

	const handleSend = () => {
		if (input.trim()) {
			setMessages([
				...messages,
				{
					id: Date.now(),
					user: "You",
					content: input,
				},
			]);
			setInput("");
		}
	};

	const handleKeyDown = (e) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSend();
		}
	};

	return (
		<div className="fixed inset-0 z-10 flex flex-col items-center justify-center bg-black/80">
			<DotBackground />
			<div className="w-full h-full max-w-none max-h-none flex flex-col bg-white/80 dark:bg-zinc-900/80 rounded-none shadow-none p-0 overflow-hidden">
				<div className="bg-zinc-900/90 text-white py-4 px-6 text-xl font-bold text-center border-b border-zinc-800">
					Community Group Chat
				</div>
				<div
					className="flex-1 overflow-y-auto px-2 py-4 space-y-2"
					style={{ background: "rgba(0,0,0,0.03)" }}
				>
					{messages.map((msg) => {
						const profile = userProfiles[msg.user] || {
							name: msg.user,
							avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(msg.user)}&background=888&color=fff`,
						};
						return (
							<div
								key={msg.id}
								className={`flex items-end gap-2 ${
									msg.user === "You" ? "justify-end" : "justify-start"
								}`}
							>
								{msg.user !== "You" && (
									<Avatar className="w-8 h-8">
										<AvatarImage src={profile.avatar} alt={profile.name} />
										<AvatarFallback>{profile.name[0]}</AvatarFallback>
									</Avatar>
								)}
								<div
									className={`max-w-[70%] px-4 py-2 rounded-2xl shadow text-sm whitespace-pre-line ${
										msg.user === "You"
											? "bg-blue-500 text-white rounded-br-none"
											: "bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-bl-none"
									}`}
								>
									<span className="block font-semibold text-xs mb-1 opacity-70">
										{msg.user}
									</span>
									{msg.content}
								</div>
								{msg.user === "You" && (
									<Avatar className="w-8 h-8">
										<AvatarImage src={profile.avatar} alt={profile.name} />
										<AvatarFallback>{profile.name[0]}</AvatarFallback>
									</Avatar>
								)}
							</div>
						);
					})}
					<div ref={messagesEndRef} />
				</div>
				<form
					className="flex gap-2 p-4 border-t border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80"
					onSubmit={(e) => {
						e.preventDefault();
						handleSend();
					}}
				>
					<Textarea
						value={input}
						onChange={(e) => setInput(e.target.value)}
						onKeyDown={handleKeyDown}
						placeholder="Type a message..."
						className="flex-1 min-h-10 max-h-24 resize-none"
					/>
					<Button
						type="submit"
						disabled={!input.trim()}
						className="h-10 px-6 self-end"
					>
						Send
					</Button>
				</form>
			</div>
		</div>
	);
};

export default CommunityChatPage;
