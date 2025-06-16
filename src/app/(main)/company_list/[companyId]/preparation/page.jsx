"use client";
import { HoverEffect } from "@/components/ui/card-hover-effect";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";

const preparationSections = [
	{
		title: "APTITUDE PREPARATION",
		description:
			"Master quantitative aptitude, logical reasoning, and verbal ability sections with comprehensive practice materials and mock tests.",
		link: "/company_list/{companyId}/preparation/aptitude",
		color: "from-purple-500 to-blue-500",
	},
	{
		title: "CODING PREPARATION",
		description:
			"Practice data structures, algorithms, and coding problems with solutions and explanations tailored for technical interviews.",
		link: "/company_list/{companyId}/preparation/coding",
		color: "from-green-500 to-emerald-500",
	},
	{
		title: "TECHNICAL ROUNDS",
		description:
			"Prepare for technical interviews with comprehensive subject knowledge, system design, and programming concepts.",
		link: "/company_list/{companyId}/preparation/technical",
		color: "from-orange-500 to-red-500",
	},
	{
		title: "HR ROUNDS",
		description:
			"Get ready for HR interviews with common questions, best practices, and interview etiquette guidance.",
		link: "/company_list/{companyId}/preparation/hr",
		color: "from-blue-500 to-violet-500",
	},
];

export default function Page() {
	const params = useParams();
	const companyId = params.companyId;

	return (
		<div className="min-h-screen bg-black/95">
			<div className="max-w-7xl mx-auto px-4 py-8">
				<div className="mb-8">
					<Link href={`/company_list/${companyId}`}>
						<motion.button
							className="inline-flex items-center text-gray-400 hover:text-white transition-colors text-sm md:text-base group"
							whileHover={{ x: -4 }}
							whileTap={{ scale: 0.95 }}
						>
							<svg
								className="w-5 h-5 mr-2"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M15 19l-7-7 7-7"
								/>
							</svg>
							Back to Company Details
						</motion.button>
					</Link>
				</div>

				{/* Header with Company Context */}
				<div className="text-center mb-12">
					<h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text mb-4">
						Preparation Dashboard
					</h1>
					<p className="text-gray-400 max-w-2xl mx-auto">
						Choose a preparation area to begin your interview preparation
						journey
					</p>
				</div>

				{/* Preparation Cards with Hover Effect */}
				<div className="max-w-5xl mx-auto">
					<HoverEffect
						items={preparationSections.map((section) => ({
							...section,
							link: section.link.replace("{companyId}", companyId),
						}))}
					/>
				</div>
			</div>
		</div>
	);
}


