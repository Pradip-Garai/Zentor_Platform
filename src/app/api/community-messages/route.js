import { db } from "@/lib/firebase";
import { collection, addDoc, getDocs, orderBy, query, Timestamp } from "firebase/firestore";

export async function GET() {
  try {
    const q = query(collection(db, "community-messages"), orderBy("createdAt", "asc"));
    const querySnapshot = await getDocs(q);
    const messages = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return Response.json(messages);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const { user, content, avatar } = await req.json();
    if (!user || !content) {
      return Response.json({ error: "Missing user or content" }, { status: 400 });
    }
    const docRef = await addDoc(collection(db, "community-messages"), {
      user,
      content,
      avatar: avatar || null,
      createdAt: Timestamp.now(),
    });
    return Response.json({ id: docRef.id, user, content, avatar, createdAt: Date.now() });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
