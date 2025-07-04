import { resourcesDb } from "@/lib/firebase";
import { collection, addDoc, getDocs } from "firebase/firestore";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { question, suggestion } = await request.json();

    if (!question) {
      return NextResponse.json({ error: "Question is required" }, { status: 400 });
    }

    const docRef = await addDoc(collection(resourcesDb, "hrQuestions"), {
      question: question,
      suggestion: suggestion || "", // Store suggestion, default to empty string if not provided
      createdAt: new Date(),
    });

    return NextResponse.json({ message: "Question added successfully", id: docRef.id }, { status: 201 });
  } catch (error) {
    console.error("Error adding HR question:", error);
    return NextResponse.json({ error: "Failed to add question" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const querySnapshot = await getDocs(collection(resourcesDb, "hrQuestions"));
    const questions = [];
    querySnapshot.forEach((doc) => {
      questions.push({ id: doc.id, ...doc.data() });
    });
    return NextResponse.json(questions, { status: 200 });
  } catch (error) {
    console.error("Error fetching HR questions:", error);
    return NextResponse.json({ error: "Failed to fetch questions" }, { status: 500 });
  }
}
