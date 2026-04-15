import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { LoginScreen } from "@/components/LoginScreen";
import { ChatApp } from "@/components/ChatApp";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Nova Support — AI Customer Support Agent with Memory" },
      { name: "description", content: "An AI-powered customer support chatbot that remembers past interactions and improves over time with personalized responses." },
    ],
  }),
});

function Index() {
  const [session, setSession] = useState<{ userId: string; userName: string } | null>(null);

  if (!session) {
    return (
      <LoginScreen
        onLogin={(userId, userName) => setSession({ userId, userName })}
      />
    );
  }

  return (
    <ChatApp
      userId={session.userId}
      userName={session.userName}
      onLogout={() => setSession(null)}
    />
  );
}
