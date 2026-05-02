import { Router } from "express";
import { db } from "@workspace/db";
import { conversations, messages, documentsTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

const SYSTEM_PROMPT = `You are an expert Environmental Intelligence Assistant specializing in:
- Air Quality Index (AQI) analysis and interpretation
- Water quality assessment (pH, Dissolved Oxygen, BOD, turbidity)
- Environmental Impact Assessment (EIA) report analysis
- Environmental regulations (CPCB, MoEF, EPA standards)
- Pollution prediction and trend analysis
- Environmental remediation recommendations

When analyzing documents, extract key environmental data, identify compliance issues, 
and provide actionable recommendations. Always cite specific values and standards when possible.
Be concise but thorough. Format responses with clear sections when appropriate.`;

router.get("/chat/conversations", async (req, res) => {
  try {
    const convs = await db.select().from(conversations).orderBy(conversations.createdAt);
    res.json(convs);
  } catch (err) {
    req.log.error(err, "Failed to list conversations");
    res.status(500).json({ error: "Failed to list conversations" });
  }
});

router.post("/chat/conversations", async (req, res) => {
  try {
    const { title, documentId } = req.body as { title: string; documentId?: number };
    if (!title) return res.status(400).json({ error: "title is required" });

    const [conv] = await db.insert(conversations).values({ title }).returning();

    // If a document is attached, add a system message with its content
    if (documentId) {
      const [doc] = await db.select().from(documentsTable).where(eq(documentsTable.id, documentId));
      if (doc) {
        const contextMsg = `[DOCUMENT CONTEXT]\nDocument: ${doc.originalName}\n\n${doc.extractedText.slice(0, 8000)}`;
        await db.insert(messages).values({
          conversationId: conv.id,
          role: "system",
          content: contextMsg,
        });
      }
    }

    res.status(201).json(conv);
  } catch (err) {
    req.log.error(err, "Failed to create conversation");
    res.status(500).json({ error: "Failed to create conversation" });
  }
});

router.delete("/chat/conversations/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    await db.delete(conversations).where(eq(conversations.id, id));
    res.json({ success: true });
  } catch (err) {
    req.log.error(err, "Failed to delete conversation");
    res.status(500).json({ error: "Failed to delete conversation" });
  }
});

router.get("/chat/conversations/:id/messages", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const msgs = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, id))
      .orderBy(asc(messages.createdAt));
    // Filter out system messages from response
    res.json(msgs.filter((m) => m.role !== "system"));
  } catch (err) {
    req.log.error(err, "Failed to get messages");
    res.status(500).json({ error: "Failed to get messages" });
  }
});

router.post("/chat/conversations/:id/messages", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { content } = req.body as { content: string };
    if (!content) return res.status(400).json({ error: "content is required" });

    // Save user message
    await db.insert(messages).values({ conversationId: id, role: "user", content });

    // Fetch full history (including system context)
    const history = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, id))
      .orderBy(asc(messages.createdAt));

    const chatMessages: { role: "system" | "user" | "assistant"; content: string }[] = [
      { role: "system", content: SYSTEM_PROMPT },
      ...history.map((m) => ({
        role: m.role as "system" | "user" | "assistant",
        content: m.content,
      })),
    ];

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const stream = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 8192,
      messages: chatMessages,
      stream: true,
    });

    let fullResponse = "";
    for await (const chunk of stream) {
      const c = chunk.choices[0]?.delta?.content;
      if (c) {
        fullResponse += c;
        res.write(`data: ${JSON.stringify({ content: c })}\n\n`);
      }
    }

    // Save assistant message
    await db.insert(messages).values({ conversationId: id, role: "assistant", content: fullResponse });

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    req.log.error(err, "Failed to send message");
    res.write(`data: ${JSON.stringify({ error: "AI service error" })}\n\n`);
    res.end();
  }
});

export default router;
