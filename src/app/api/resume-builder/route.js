import { NextResponse } from 'next/server';
import { getFirestore, collection, addDoc, getDoc, doc, updateDoc, deleteDoc, query, where, getDocs } from 'firebase/firestore';
import '@/lib/firebase';

// GET: /api/resume-builder?userEmail=xxx
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const userEmail = searchParams.get('userEmail');
  const db = getFirestore();
  let resumes = [];
  if (userEmail) {
    const q = query(collection(db, 'resumes'), where('userEmail', '==', userEmail));
    const querySnapshot = await getDocs(q);
    resumes = querySnapshot.docs.map(doc => ({ ...doc.data(), _id: doc.id }));
  }
  return NextResponse.json({ data: resumes });
}

// POST: /api/resume-builder
export async function POST(request) {
  const db = getFirestore();
  const body = await request.json();
  const docRef = await addDoc(collection(db, 'resumes'), body);
  return NextResponse.json({ id: docRef.id });
}

// PATCH: /api/resume-builder?id=xxx
export async function PATCH(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const db = getFirestore();
  const body = await request.json();
  await updateDoc(doc(db, 'resumes', id), body);
  return NextResponse.json({ success: true });
}

// DELETE: /api/resume-builder?id=xxx
export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const db = getFirestore();
  await deleteDoc(doc(db, 'resumes', id));
  return NextResponse.json({ success: true });
}
