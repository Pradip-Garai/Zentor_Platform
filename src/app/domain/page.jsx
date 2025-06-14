"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const domainData = [
	{
		title: "AI/ML",
		description:
			"Explore Machine Learning, Deep Learning, Neural Networks, Computer Vision, and Natural Language Processing",
		icon: "🤖",
		gradient: "from-purple-600 to-indigo-600",
		link: "/domain/aiml",
	},
	{
		title: "MERN Stack",
		description:
			"Master MongoDB, Express.js, React.js, and Node.js for full-stack web development",
		icon: "⚛️",
		gradient: "from-blue-600 to-cyan-600",
		link: "/domain/mern",
	},
	{
		title: "Cyber Security",
		description:
			"Learn network security, cryptography, ethical hacking, and security frameworks",
		icon: "🔒",
		gradient: "from-red-600 to-pink-600",
		link: "/domain/cybersecurity",
	},
	{
		title: "Java Spring Boot",
		description:
			"Build enterprise applications with Java Spring Boot framework and microservices",
		icon: "☕",
		gradient: "from-green-600 to-emerald-600",
		link: "/domain/java",
	},
	{
		title: "System Design",
		description:
			"Design scalable systems, microservices architecture, and distributed systems",
		icon: "🏗️",
		gradient: "from-orange-600 to-yellow-600",
		link: "/domain/system-design",
	},
	{
		title: "DSA",
		description:
			"Master Data Structures, Algorithms, and Problem-Solving techniques",
		icon: "📊",
		gradient: "from-violet-600 to-purple-600",
		link: "/domain/dsa",
	},
	{
		title: "Competitive Programming",
		description:
			"Excel in coding competitions, algorithmic problems, and optimization",
		icon: "🏆",
		gradient: "from-pink-600 to-rose-600",
		link: "/domain/competitive",
	},
	{
		title: "Programming Languages",
		description:
			"Learn Python, Java, C++, JavaScript, and other popular languages",
		icon: "💻",
		gradient: "from-teal-600 to-cyan-600",
		link: "/domain/programming",
	},
];

export default function DomainPage() {
	return (
		<div className="min-h-screen bg-[#0A0A0A]">
			<div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
				{/* Header */}
				<motion.div
					className="text-center mb-16"
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.5 }}
				>
					<h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
						Choose Your Domain
					</h1>
					<p className="text-gray-400 text-lg max-w-2xl mx-auto">
						Select your preferred technology stack and start your learning
						journey
					</p>
				</motion.div>

				{/* Domain Grid */}
				<motion.div
					className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ duration: 0.5 }}
				>
					{domainData.map((domain, index) => (
						<motion.div
							key={domain.title}
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: index * 0.1 }}
							className="relative"
						>
							<Link href={domain.link}>
								<div className="group relative overflow-hidden rounded-xl bg-[#1A1A1A] p-8 h-full hover:bg-[#222222] transition-all duration-300 cursor-pointer border border-gray-800">
									<div
										className={`absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300 bg-gradient-to-br ${domain.gradient}`}
									/>

									<div className="relative z-10">
										<div className="text-4xl mb-4">{domain.icon}</div>
										<h3 className="text-xl font-semibold text-white mb-3 group-hover:text-white/90 transition-colors">
											{domain.title}
										</h3>
										<p className="text-gray-400 text-sm group-hover:text-gray-300 transition-colors">
											{domain.description}
										</p>
									</div>

									<div className="absolute bottom-6 right-6 text-gray-400 group-hover:text-white transition-colors">
										<svg
											className="w-6 h-6"
											fill="none"
											stroke="currentColor"
											viewBox="0 0 24 24"
										>
											<path
												strokeLinecap="round"
												strokeLinejoin="round"
												strokeWidth={2}
												d="M17 8l4 4m0 0l-4 4m4-4H3"
											/>
										</svg>
									</div>
								</div>
							</Link>
						</motion.div>
					))}
				</motion.div>
			</div>
		</div>
	);
}
