"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Brain, Code2, ShieldCheck, Coffee, Network, Binary, Trophy, Languages, Cloud, GitBranch, Smartphone, LineChart, Boxes, GanttChartSquare, Sparkles, Globe } from "lucide-react";
import { useState, useEffect } from "react";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { Input } from '@/components/ui/input';

const domainData = [
	{
		title: "AI/ML",
		description:
			"Explore Machine Learning, Deep Learning, Neural Networks, Computer Vision, and Natural Language Processing",
		icon: Brain,
		gradient: "from-purple-600 to-indigo-600",
		link: "tech-stacks/aiml",
	},
	{
	title: "Web Development",
	description:
		"Master front-end and back-end development using HTML, CSS, JS, React, Node.js, and more",
	icon: Globe,
	gradient: "from-sky-500 to-indigo-500",
	link: "tech-stacks/web",
},

	{
		title: "Cyber Security",
		description:
			"Learn network security, cryptography, ethical hacking, and security frameworks",
		icon: ShieldCheck,
		gradient: "from-red-600 to-pink-600",
		link: "tech-stacks/cybersecurity",
	},
	{
		title: "Cloud Computing",
		description:
			"Learn AWS, Azure, Google Cloud, and cloud-native development practices",
		icon: Cloud,
		gradient: "from-sky-600 to-blue-600",
		link: "tech-stacks/cloud",
	},
	{
		title: "DevOps",
		description:
			"Master CI/CD, container orchestration, infrastructure as code, and automation",
		icon: GitBranch,
		gradient: "from-indigo-600 to-purple-600",
		link: "tech-stacks/devops",
	},
	{
		title: "Mobile Development",
		description:
			"Build native and cross-platform mobile applications with React Native and Flutter",
		icon: Smartphone,
		gradient: "from-emerald-600 to-green-600",
		link: "tech-stacks/mobile",
	},
	{
		title: "Data Science",
		description:
			"Learn data analysis, visualization, statistical modeling, and big data processing",
		icon: LineChart,
		gradient: "from-blue-600 to-indigo-600",
		link: "tech-stacks/data-science",
	},
	{
		title: "Blockchain",
		description:
			"Explore cryptocurrency, smart contracts, DApps, and blockchain architecture",
		icon: Boxes,
		gradient: "from-yellow-600 to-orange-600",
		link: "tech-stacks/blockchain",
	},
	{
		title: "System Design",
		description:
			"Design scalable systems, microservices architecture, and distributed systems",
		icon: Network,
		gradient: "from-orange-600 to-yellow-600",
		link: "tech-stacks/system-design",
	},
	{
		title: "AR/VR",
		description:
			"Learn about augmented reality, virtual reality, and immersive technology",
		icon: Network,
		gradient: "from-purple-500 to-pink-500",
		link: "tech-stacks/ar-vr",
	},
	{
		title: "Robotics",
		description:
			"Dive into robotics, automation, sensors, and control systems",
		icon: Binary,
		gradient: "from-orange-500 to-red-500",
		link: "tech-stacks/robotics",
	},
	{
		title: "Quantum Computing",
		description:
			"Understand quantum algorithms, qubits, and the future of computation",
		icon: Cloud,
		gradient: "from-indigo-500 to-purple-700",
		link: "tech-stacks/quantum-computing",
	},
	{
		title: "Game Development",
		description:
			"Explore game engines, 2D/3D graphics, and interactive game programming",
		icon: Trophy,
		gradient: "from-green-500 to-blue-500",
		link: "tech-stacks/game-development",
	},
	{
		title: "UI/UX Design",
		description:
			"Learn user interface and user experience design, wireframing, prototyping, and usability testing",
		icon: Sparkles,
		gradient: "from-pink-500 to-yellow-500",
		link: "tech-stacks/ui-ux-design",
	},
	{
		title: "Java Spring Boot",
		description:
			"Build enterprise applications with Java Spring Boot framework and microservices",
		icon: Coffee,
		gradient: "from-green-600 to-emerald-600",
		link: "tech-stacks/java",
	},
	{
		title: "MERN Stack",
		description:
			"Master MongoDB, Express.js, React.js, and Node.js for full-stack web development",
		icon: Code2,
		gradient: "from-blue-600 to-cyan-600",
		link: "tech-stacks/mern",
	}
];

export default function DomainPage() {
	const [query, setQuery] = useState("");
	const [isLoading, setIsLoading] = useState(true);
	const [domainDataState, setDomainDataState] = useState([]);

	useEffect(() => {
		const loadDomains = async () => {
			setIsLoading(true);
			try {
				await new Promise(resolve => setTimeout(resolve, 1000));
				setDomainDataState(domainData);
			} finally {
				setIsLoading(false);
			}
		};

		loadDomains();
	}, []);

	const filteredDomains = query === "" ? domainDataState : domainDataState.filter(domain =>
		domain.title.toLowerCase().includes(query.toLowerCase()) ||
		domain.description.toLowerCase().includes(query.toLowerCase())
	);

	return (
		<>
			<AnimatePresence>
				{isLoading && <LoadingScreen message="Loading technology domains..." />}
			</AnimatePresence>

			<motion.div 
				className="min-h-screen mt-4 bg-black/80"
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				transition={{ duration: 0.5 }}
			>
				<div className="max-w-7xl mt-9 mx-auto px-4 py-12 sm:px-6 lg:px-8">
					<motion.div
						className="text-center mb-16"
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.5 }}
					>
						<div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[200px] bg-blue-500/30 rounded-full blur-3xl opacity-20"></div>
						<div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[200px] bg-purple-500/30 rounded-full blur-3xl opacity-20 rotate-45"></div>
						<h1 className="text-3xl scale-110 md:text-5xl font-bold text-white mb-2">
							Choose Your Domain
						</h1>
						<p className="text-gray-400 text-md md:text-lg max-w-2xl mx-auto mb-8">
							Select your preferred technology stack and start your learning journey
						</p>

						<div className="max-w-2xl mx-auto mb-8">
							<div className="rounded-lg shadow-md bg-black/50 backdrop-blur-sm p-2">
								<Input
									placeholder="Search domains..."
									value={query}
									onChange={e => setQuery(e.target.value)}
									className="bg-transparent border-none text-white placeholder:text-neutral-400 focus-visible:ring-0 focus-visible:border-white"
								/>
								{query.length > 0 && (
									<div className="bg-zinc-900/95 border border-zinc-800 rounded-lg mt-2 shadow-lg max-h-60 overflow-y-auto">
										{filteredDomains.length === 0 ? (
											<div className="p-4 text-gray-400 text-center">No results found.</div>
										) : (
											filteredDomains.map((domain) => {
												const Icon = domain.icon;
												return (
													<div
														key={domain.title}
														className="flex items-center gap-3 px-4 py-2 cursor-pointer hover:bg-zinc-800/80 transition"
														onClick={() => {
															setQuery("");
															window.location.href = domain.link;
														}}
													>
														<Icon className="h-5 w-5 text-white" />
														<span className="text-white">{domain.title}</span>
													</div>
												);
											})
										)}
									</div>
								)}
							</div>
						</div>
					</motion.div>

					<motion.div
						className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ duration: 0.5 }}
					>
						{filteredDomains.map((domain, index) => {
							const Icon = domain.icon;
							return (
								<motion.div
									key={domain.title}
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ delay: index * 0.1 }}
									className="relative"
								>
									<Link href={domain.link} className="block h-full">
										<Card className="group relative items-center justify-center h-60 border border-zinc-800 rounded-2xl shadow-md hover:border-white hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden bg-gradient-to-b from-gray-700/40 to-gray-600/50 backdrop-blur-sm"
										>
											<div className="flex flex-col items-center justify-center py- px-6 gap-">
												<div className="flex items-center justify-center w-16 h-16 text-white text-3xl  mb-2">
													<Icon className="w-8 h-8" />
												</div>
												<h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1 text-center group-hover:text-primary transition-colors">{domain.title}</h2>
												<p className="text-gray-100 dark:text-gray-300 text-sm text-center mb-2">{domain.description}</p>
											</div>
										</Card>
									</Link>
								</motion.div>
							);
						})}
					</motion.div>
				</div>
			</motion.div>
		</>
	);
}
