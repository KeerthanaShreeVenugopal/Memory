import { createServerFn } from "@tanstack/react-start";

export const chatHandler = createServerFn({ method: "POST" })
  .inputValidator(
    (input: {
      message: string;
      memoryContext: string;
      issueTag: string;
      sentiment: string;
      interactionCount: number;
      userName: string;
    }) => input
  )
  .handler(async ({ data }) => {
    const { message, memoryContext, issueTag, sentiment, interactionCount, userName } = data;

    const LOVABLE_API_KEY = process.env.LOVABLE_API_KEY;
    if (!LOVABLE_API_KEY) {
      return { error: "AI key not configured", content: "" };
    }

    let personalityBoost = "";
    if (sentiment === "negative") {
      personalityBoost =
        "The user seems frustrated. Be extra empathetic, acknowledge their frustration, and provide a direct solution. Use a warm and reassuring tone.";
    }

    let memoryInstruction = "";
    if (interactionCount > 0) {
      memoryInstruction = `This is interaction #${interactionCount + 1} with this user. 
IMPORTANT: You MUST reference their past interactions naturally. Say things like "I remember you mentioned..." or "Based on our previous conversation..." or "Last time we discussed...". 
Show that you're learning from past interactions by providing more specific, targeted solutions.
If the user has a repeat issue, acknowledge it and escalate your response with more detailed troubleshooting.`;
    } else {
      memoryInstruction =
        "This is the user's FIRST interaction. Give a warm welcome and a helpful general response. Introduce yourself as their personal support agent Nova.";
    }

    const systemPrompt = `You are a smart, empathetic customer support agent named "Nova" for a tech company. You have access to the user's conversation history and you use it to provide personalized, improving responses.

${memoryInstruction}

${personalityBoost}

Current issue category: ${issueTag}
User's name: ${userName}

RULES:
1. Always address the user by name
2. If you have memory of past interactions, ALWAYS reference them naturally
3. Provide clear, step-by-step solutions
4. If this is a repeat issue, provide escalated/different solutions than before
5. End with a follow-up question or offer of additional help
6. Keep responses concise but thorough (2-4 paragraphs max)
7. Use markdown formatting for clarity (bold for key points, numbered lists for steps)
8. If the user seems frustrated (sentiment: negative), be extra empathetic and prioritize quick resolution

User's history and context:
${memoryContext}`;

    try {
      const response = await fetch(
        "https://ai.gateway.lovable.dev/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-3-flash-preview",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: message },
            ],
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("AI gateway error:", response.status, errorText);
        return { error: `AI error (${response.status})`, content: "" };
      }

      const result = await response.json();
      const content = result.choices?.[0]?.message?.content || "Sorry, I couldn't generate a response.";
      return { error: null, content };
    } catch (e) {
      console.error("Chat error:", e);
      return { error: "Failed to connect to AI service", content: "" };
    }
  });
