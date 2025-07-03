import { resourcesDb } from "@/lib/firebase";
import { doc, getDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const hrQuestionRef = doc(resourcesDb, "hrQuestions", id);
    const docSnap = await getDoc(hrQuestionRef);
    
    if (!docSnap.exists()) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }
    
    return NextResponse.json({ id: docSnap.id, ...docSnap.data() }, { status: 200 });
  } catch (error) {
    console.error("Error fetching HR question:", error);
    return NextResponse.json({ error: "Failed to fetch question" }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const { question, suggestion } = await request.json();

    if (!question) {
      return NextResponse.json({ error: "Question is required" }, { status: 400 });
    }

    const hrQuestionRef = doc(resourcesDb, "hrQuestions", id);
    await updateDoc(hrQuestionRef, {
      question: question,
      suggestion: suggestion || "",
    });

    return NextResponse.json({ message: "Question updated successfully" }, { status: 200 });
  } catch (error) {
    console.error("Error updating HR question:", error);
    return NextResponse.json({ error: "Failed to update question" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params;

    const hrQuestionRef = doc(resourcesDb, "hrQuestions", id);
    await deleteDoc(hrQuestionRef);

    return NextResponse.json({ message: "Question deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("Error deleting HR question:", error);
    return NextResponse.json({ error: "Failed to delete question" }, { status: 500 });
  }
}
