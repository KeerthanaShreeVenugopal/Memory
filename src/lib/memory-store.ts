// In-memory + localStorage persistence for chat memory

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  issueTag?: string;
  sentiment?: "positive" | "negative" | "neutral";
  usedMemory?: boolean;
}

export interface UserMemory {
  userId: string;
  userName: string;
  conversations: ChatMessage[];
  issueHistory: string[];
  interactionCount: number;
  lastSeen: number;
  createdAt: number;
}

const STORAGE_KEY = "support-agent-memory";

function loadStore(): Record<string, UserMemory> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveStore(store: Record<string, UserMemory>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function getOrCreateUser(userId: string, userName?: string): UserMemory {
  const store = loadStore();
  if (!store[userId]) {
    store[userId] = {
      userId,
      userName: userName || userId,
      conversations: [],
      issueHistory: [],
      interactionCount: 0,
      lastSeen: Date.now(),
      createdAt: Date.now(),
    };
    saveStore(store);
  }
  return store[userId];
}

export function addMessage(userId: string, message: ChatMessage) {
  const store = loadStore();
  if (!store[userId]) return;
  store[userId].conversations.push(message);
  if (message.role === "user") {
    store[userId].interactionCount++;
  }
  if (message.issueTag && !store[userId].issueHistory.includes(message.issueTag)) {
    store[userId].issueHistory.push(message.issueTag);
  }
  store[userId].lastSeen = Date.now();
  saveStore(store);
}

export function getUserHistory(userId: string): ChatMessage[] {
  const store = loadStore();
  return store[userId]?.conversations || [];
}

export function getAllUsers(): UserMemory[] {
  const store = loadStore();
  return Object.values(store);
}

export function clearUserHistory(userId: string) {
  const store = loadStore();
  if (store[userId]) {
    store[userId].conversations = [];
    store[userId].issueHistory = [];
    store[userId].interactionCount = 0;
    saveStore(store);
  }
}

export function buildMemoryContext(userId: string): string {
  const user = getOrCreateUser(userId);
  if (user.conversations.length === 0) return "No previous interactions.";

  const recentMessages = user.conversations.slice(-20);
  const issuesSummary = user.issueHistory.length > 0
    ? `Past issue categories: ${user.issueHistory.join(", ")}`
    : "No categorized past issues.";

  const conversationSummary = recentMessages
    .map((m) => `${m.role === "user" ? "User" : "Agent"}: ${m.content}`)
    .join("\n");

  return `User: ${user.userName}
Total interactions: ${user.interactionCount}
First seen: ${new Date(user.createdAt).toLocaleDateString()}
Last seen: ${new Date(user.lastSeen).toLocaleDateString()}
${issuesSummary}

Recent conversation history:
${conversationSummary}`;
}

export function detectIssueTag(message: string): string {
  const lower = message.toLowerCase();
  if (/pay|payment|charge|bill|refund|transaction|card|bank/.test(lower)) return "payment";
  if (/login|password|sign.?in|auth|account.*lock|otp|2fa|verify/.test(lower)) return "login";
  if (/deliver|ship|track|order|package|dispatch|courier/.test(lower)) return "delivery";
  if (/account|profile|setting|email|name|update|change/.test(lower)) return "account";
  if (/bug|error|crash|slow|broken|not.?work|fail|issue|glitch/.test(lower)) return "technical";
  return "general";
}

export function detectSentiment(message: string): "positive" | "negative" | "neutral" {
  const lower = message.toLowerCase();
  const negativeWords = /angry|frustrated|annoyed|terrible|worst|hate|awful|useless|stupid|ridiculous|unacceptable|pathetic|still|again|not.?work|fail/;
  const positiveWords = /thank|great|awesome|perfect|excellent|love|amazing|helpful|resolved|fixed|happy|appreciate/;
  
  const negScore = (lower.match(negativeWords) || []).length;
  const posScore = (lower.match(positiveWords) || []).length;
  
  if (negScore > posScore) return "negative";
  if (posScore > negScore) return "positive";
  return "neutral";
}
