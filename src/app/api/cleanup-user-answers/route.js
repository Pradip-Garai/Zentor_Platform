import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, deleteDoc, serverTimestamp, addDoc } from "firebase/firestore";

/**
 * API endpoint to clean up user answers from the UserAnswer collection
 * This can be called after feedback has been generated to ensure privacy
 * It will keep the feedback but remove the questions and user's answers
 */
export async function POST(request) {
  try {
    const data = await request.json();
    const { userId, documentId, keepFeedback = true } = data;

    if (!userId && !documentId) {
      return NextResponse.json(
        { error: "Missing required fields: must provide userId or documentId" },
        { status: 400 }
      );
    }

    // Create query based on parameters
    let q;
    if (documentId) {
      // If we have a specific document ID
      q = query(
        collection(db, "UserAnswer"),
        where("__name__", "==", documentId)
      );
    } else if (userId) {
      // If we only have userId
      q = query(collection(db, "UserAnswer"), where("userId", "==", userId));
    }

    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      return NextResponse.json({ 
        success: true, 
        message: "No user answers found to clean up",
        count: 0
      });
    }
    
    console.log(`Found ${snapshot.docs.length} user answers to clean up`);
    
    let deletedCount = 0;
    let preservedCount = 0;
    
    // Process each document
    for (const doc of snapshot.docs) {
      const data = doc.data();
      
      if (keepFeedback && data.feedback) {
        // If we're keeping feedback, we'll create a new record with just the feedback
        // and delete the original with questions and answers
        await addDoc(collection(db, "feedbackArchive"), {
          feedbackId: doc.id,
          userId: data.userId,
          mockIdRef: data.mockIdRef,
          feedback: data.feedback,
          rating: data.rating,
          communicationSkills: data.communicationSkills,
          technicalKnowledge: data.technicalKnowledge,
          problemSolving: data.problemSolving,
          culturalRoleFit: data.culturalRoleFit,
          confidenceClarity: data.confidenceClarity,
          archivedAt: serverTimestamp(),
        });
        preservedCount++;
      }
      
      // Delete the original document with questions and answers
      await deleteDoc(doc.ref);
      deletedCount++;
    }

    return NextResponse.json({
      success: true,
      message: `Successfully cleaned up user answers`,
      deletedCount,
      preservedCount
    });
  } catch (error) {
    console.error("Error cleaning up user answers:", error);
    return NextResponse.json(
      { error: "Failed to clean up user answers", details: error.message },
      { status: 500 }
    );
  }
}
