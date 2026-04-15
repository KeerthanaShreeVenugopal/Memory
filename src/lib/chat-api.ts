import { buildMemoryContext, detectIssueTag, detectSentiment } from "./memory-store";
import { chatHandler } from "./chat.functions";

interface ChatRequest {
  userId: string;
  userName: string;
  message: string;
  interactionCount: number;
}

export async function sendChatMessage(
  req: ChatRequest,
  onDelta: (text: string) => void,
  onDone: () => void
) {
  const memoryContext = buildMemoryContext(req.userId);
  const issueTag = detectIssueTag(req.message);
  const sentiment = detectSentiment(req.message);

  try {
    const result = await chatHandler({
      data: {
        message: req.message,
        memoryContext,
        issueTag,
        sentiment,
        interactionCount: req.interactionCount,
        userName: req.userName,
      },
    });

    if (result.error) {
      onDelta("Sorry, I encountered an error: " + result.error);
    } else {
      onDelta(result.content);
    }
    onDone();
    return { issueTag, sentiment };
  } catch (err) {
    console.error("Chat API error:", err);
    onDelta("Sorry, I encountered an error. Please try again.");
    onDone();
    return { issueTag, sentiment };
  }
}
