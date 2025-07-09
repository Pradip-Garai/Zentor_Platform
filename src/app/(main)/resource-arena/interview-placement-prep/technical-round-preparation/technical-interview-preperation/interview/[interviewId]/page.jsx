"use client";
import { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";

export default function Interview() {
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    if (params?.interviewId) {
      router.replace(`/resource-arena/interview-placement-prep/technical-round-preparation/technical-interview-preperation/interview/${params.interviewId}/start`);
    }
    // eslint-disable-next-line
  }, [params, router]);

  return null;
}
