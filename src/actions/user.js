"use server";
import { getSession, auth } from './auth';
// import { db } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { generateAIInsights } from "./dashboard";
 
export async function updateUser(data) {
    const { userId } = await auth();
    if (!userId) {
        throw new Error("Unauthorized");
    }

    // Since the db import is commented out, mock a successful update
    // In a real application, you would update the user in the database
    try {
        // Return mock data
        return {
            id: 'mock-user-id',
            industry: data.industry || 'Technology',
            experience: data.experience || '1-3 years',
            skills: data.skills || ['JavaScript', 'React', 'Node.js'],
            bio: data.bio || 'A software developer',
        };
    } catch (error) {
        console.error("Error updating user:", error);
        throw new Error("Failed to update user");
    }
}

export async function getUserOnboardingStatus() {
    const { userId } = await auth();
    if (!userId) {
        throw new Error("Unauthorized");
    }

    // Since the db import is commented out, return mock data
    // In a real application, you would fetch from the database
    return {
        isOnboarded: true,  // Always return true for static build
    };
}