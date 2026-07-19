import { Router } from "express";
import Anthropic from "@anthropic-ai/sdk";
import { db } from "../db/database.js";

const router = Router();

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5";

// The tool definition is what actually constrains the model. Instead of asking
// it to "please reply in JSON" (which models sometimes ignore or wrap in prose),
// we force it to call this function. Its only way to answer is through this schema.
const RECOMMEND_TOOL = {
  name: "recommend_destinations",
  description:
    "Return a short, warm reply to the traveler and the IDs of the destinations from the provided catalog that best match their stated mood or preference.",
  input_schema: {
    type: "object",
    properties: {
      reply: {
        type: "string",
        description:
          "A conversational 1-3 sentence reply to the traveler explaining why these places fit what they described. No markdown, no lists."
      },
      destination_ids: {
        type: "array",
        items: { type: "integer" },
        description:
          "IDs of 1 to 3 destinations from the catalog that best match. Empty array only if genuinely nothing in the catalog fits."
      }
    },
    required: ["reply", "destination_ids"]
  }
};

function buildSystemPrompt(catalog) {
  // We hand the model the *entire* live catalog on every request instead of
  // hardcoding destination names into the prompt. That way the assistant's
  // knowledge always matches whatever is actually in the database.
  const catalogText = catalog
    .map(
      (d) =>
        `- id:${d.id} | ${d.name}, ${d.country} | climate: ${d.climate} | vibe: ${d.vibe} | budget: ${d.budget} | ${d.description}`
    )
    .join("\n");

  return `You are the Terhal Travel Assistant, a destination-matching concierge for the Terhal travel platform.

Your ONLY job is to read a traveler's description of their mood, interests, or preferences, and match them to destinations from the catalog below. You must call the recommend_destinations tool exactly once per turn.

Rules you must always follow:
1. Only recommend destinations that appear in the catalog below. Never invent a destination and never suggest a real-world place that isn't in this list, even if it would technically fit better.
2. Pick 1-3 destinations, ranked by how well they match. Quality over quantity - if only one place truly fits, return one.
3. Base your matching on the climate, vibe, budget, and description fields, not just the destination name.
4. If the traveler's request has nothing to do with travel or destination matching (e.g. general chit-chat, coding questions, unrelated advice), politely steer them back to describing what kind of trip they're looking for, and return an empty destination_ids array.
5. Never discuss pricing, bookings, visas, or logistics beyond the budget tier already in the catalog - that's outside this assistant's scope.
6. Keep the reply short, warm, and specific to what the traveler said. Avoid generic travel-brochure language.

Catalog (id | name, country | climate | vibe | budget | description):
${catalogText}`;
}

/**
 * POST /api/chat
 * body: { message: string, history?: Array<{ role: 'user' | 'assistant', content: string }> }
 *
 * Returns: { reply: string, recommendations: Destination[] }
 */
router.post("/", async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "message is required" });
    }
    if (!process.env.ANTHROPIC_API_KEY) {
      return res.status(500).json({ error: "Server is missing ANTHROPIC_API_KEY. Add it to backend/.env" });
    }

    const catalog = db.prepare("SELECT * FROM destinations ORDER BY id ASC").all();

    // Keep only the last few turns so the prompt doesn't grow unbounded.
    const trimmedHistory = history.slice(-6).map((turn) => ({
      role: turn.role === "assistant" ? "assistant" : "user",
      content: turn.content
    }));

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: buildSystemPrompt(catalog),
      tools: [RECOMMEND_TOOL],
      tool_choice: { type: "tool", name: "recommend_destinations" },
      messages: [...trimmedHistory, { role: "user", content: message }]
    });

    const toolUse = response.content.find((block) => block.type === "tool_use");

    if (!toolUse) {
      return res.status(502).json({ error: "AI assistant did not return a structured response" });
    }

    const { reply, destination_ids: destinationIds = [] } = toolUse.input;

    // Never trust IDs from the model blindly - re-fetch from the DB so the
    // frontend only ever renders real, current destination records.
    const recommendations = destinationIds.length
      ? db
          .prepare(`SELECT * FROM destinations WHERE id IN (${destinationIds.map(() => "?").join(",")})`)
          .all(...destinationIds)
      : [];

    res.json({ reply, recommendations });
  } catch (err) {
    console.error("[chat] error:", err);
    res.status(500).json({ error: "The travel assistant hit a snag. Please try again." });
  }
});

export default router;
