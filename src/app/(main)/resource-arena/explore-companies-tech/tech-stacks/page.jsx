"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Brain, Code2, ShieldCheck, Coffee, Network, Binary, Trophy, Languages, Cloud, GitBranch, Smartphone, LineChart, Boxes, GanttChartSquare } from "lucide-react";
import { useState, useEffect } from "react";
import { LoadingScreen } from "@/components/ui/loading-screen";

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
		title: "MERN Stack",
		description:
			"Master MongoDB, Express.js, React.js, and Node.js for full-stack web development",
		icon: Code2,
		gradient: "from-blue-600 to-cyan-600",
		link: "tech-stacks/mern",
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
		title: "Java Spring Boot",
		description:
			"Build enterprise applications with Java Spring Boot framework and microservices",
		icon: Coffee,
		gradient: "from-green-600 to-emerald-600",
		link: "tech-stacks/java",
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
		title: "DSA",
		description:
			"Master Data Structures, Algorithms, and Problem-Solving techniques",
		icon: Binary,
		gradient: "from-violet-600 to-purple-600",
		link: "tech-stacks/dsa",
	},
	{
		title: "Competitive Programming",
		description:
			"Excel in coding competitions, algorithmic problems, and optimization",
		icon: Trophy,
		gradient: "from-pink-600 to-rose-600",
		link: "tech-stacks/competitive",
	},
	{
		title: "Programming Languages",
		description:
			"Learn Python, Java, C++, JavaScript, and other popular languages",
		icon: Languages,
		gradient: "from-teal-600 to-cyan-600",
		link: "tech-stacks/programming",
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
		title: "Project Management",
		description:
			"Learn Agile, Scrum, project planning, and team management methodologies",
		icon: GanttChartSquare,
		gradient: "from-cyan-600 to-teal-600",
		link: "tech-stacks/project-management",
	},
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
				<div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
					<motion.div
						className="text-center mb-16"
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.5 }}
					>
						<div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[200px] bg-blue-500/30 rounded-full blur-3xl opacity-20"></div>
						<div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[200px] bg-purple-500/30 rounded-full blur-3xl opacity-20 rotate-45"></div>
						<h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
							Choose Your Domain
						</h1>
						<p className="text-gray-400 text-lg max-w-2xl mx-auto mb-8">
							Select your preferred technology stack and start your learning journey
						</p>

						<div className="max-w-2xl mx-auto mb-8">
							<Command className="rounded-lg border shadow-md bg-black/50 backdrop-blur-sm">
								<CommandInput
									placeholder="Search domains..."
									value={query}
									onValueChange={setQuery}
								/>
								{query.length > 0 && (
									<CommandList>
										<CommandEmpty>No results found.</CommandEmpty>
										<CommandGroup>
											{filteredDomains.map((domain) => {
												const Icon = domain.icon;
												return (
													<CommandItem
														key={domain.title}
														value={domain.title}
														onSelect={() => {
															setQuery("");
															window.location.href = domain.link;
														}}
													>
														<Icon className={`mr-2 h-4 w-4 ${domain.gradient.split(' ')[1]}`} />
														<span>{domain.title}</span>
													</CommandItem>
												);
											})}
										</CommandGroup>
									</CommandList>
								)}
							</Command>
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
									<Link href={domain.link}>
										<Card className="group relative overflow-hidden h-full hover:shadow-lg transition-all duration-300 cursor-pointer border-background hover:border-card-foreground bg-card/50 backdrop-blur-sm">
											<div
												className={`absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300 bg-gray-400`}
											/>
											<CardHeader>
												<div className="relative z-10">
													<div className="mb-4 p-2 w-12 h-12 rounded-lg flex items-center justify-center">
														<Icon className={`w-6 h-6 group-hover:text-white transition-colors ${domain.gradient.split(' ')[1]}`} />
													</div>
													<CardTitle className="text-xl mb-2 group-hover:text-white/90 transition-colors">
														{domain.title}
													</CardTitle>
													<CardDescription className="text-sm group-hover:text-gray-300 transition-colors">
														{domain.description}
													</CardDescription>
												</div>
											</CardHeader>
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
