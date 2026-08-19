"use client";

// Root gate: send the user to /chat if logged in, otherwise /login.
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "@/lib/api";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace(getUser() ? "/chat" : "/login");
  }, [router]);

  return null;
}
