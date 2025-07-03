import { NextResponse } from "next/server";
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import "@/lib/firebase";

// GET: /api/resume?userId=xxx OR /api/resume?id=xxx
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");
  const id = searchParams.get("id");
  const db = getFirestore();
  if (id) {
    // Fetch a single resume by id
    const docRef = doc(db, "resumes", id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return NextResponse.json({ data: docSnap.data() });
    } else {
      return NextResponse.json({ data: null }, { status: 404 });
    }
  }
  let resumes = [];
  if (userId) {
    const q = query(collection(db, "resumes"), where("userId", "==", userId));
    const querySnapshot = await getDocs(q);
    resumes = querySnapshot.docs.map((doc) => ({ ...doc.data(), _id: doc.id }));
  }
  return NextResponse.json({ data: resumes });
}

// POST: /api/resume
export async function POST(request) {
  const db = getFirestore();
  const body = await request.json();
  const docRef = await addDoc(collection(db, "resumes"), body);
  return NextResponse.json({ id: docRef.id });
}

// PATCH: /api/resume?id=xxx
export async function PATCH(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const db = getFirestore();
  const body = await request.json();
  await updateDoc(doc(db, "resumes", id), body);
  return NextResponse.json({ success: true });
}

// DELETE: /api/resume?id=xxx
export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const db = getFirestore();
  await deleteDoc(doc(db, "resumes", id));
  return NextResponse.json({ success: true });
}
