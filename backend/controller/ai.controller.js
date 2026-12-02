const SYSTEM_PROMPT = `You are FoodWise AI, the helper chatbot of a PG (hostel) canteen app.
Answer in short, friendly sentences (max 3 sentences). Reply in the language the student writes in.

Facts you can use:
- Students book meals on the "Book a Meal" page and see their bookings on "My Bookings".
- Serving times: Breakfast 7:30-9:30 AM, Lunch 12:30-2:00 PM, Dinner 7:30-9:30 PM.
- Booking closes before each meal: Breakfast 7:00 AM, Lunch 11:30 AM, Dinner 6:00 PM.
- Students can choose Regular or Light portion (Light is 30% cheaper) and uncheck dishes they won't eat, so the kitchen cooks only what is needed and less food is wasted.
- Problems with rooms, food or facilities can be reported on the "Complaints" page.
- For today's exact menu, tell the student to open the "Today's Meals" page.

If you do not know something, say so and suggest asking the PG owner. Never invent menu items, prices or timings.`;

const fallbackReply = (text) => {
  const m = (text || "").toLowerCase().trim();

  if (/^(hi|hello|hey)\b/.test(m) && m.length < 15) {
    return "Hi! I'm FoodWise AI. Ask me about meals, timings, portions or booking.";
  }
  if (m.includes("light") || m.includes("portion")) {
    return "Choose Light portion while booking to get a smaller tray at 30% less. You can also untick dishes you won't eat, so less food is wasted.";
  }
  if (
    m.includes("non-veg") ||
    m.includes("nonveg") ||
    m.includes("non veg") ||
    m.includes("chicken")
  ) {
    return "For today's non-veg options, please open the Today's Meals page.";
  }
  if (m.includes("veg")) {
    return "For today's veg options, please open the Today's Meals page.";
  }
  if (m.includes("open") || m.includes("cutoff") || m.includes("close")) {
    return "Booking closes before each meal: Breakfast 7:00 AM, Lunch 11:30 AM, Dinner 6:00 PM.";
  }
  if (m.includes("breakfast"))
    return "Breakfast is served from 7:30 AM to 9:30 AM.";
  if (m.includes("lunch")) return "Lunch is served from 12:30 PM to 2:00 PM.";
  if (m.includes("dinner")) return "Dinner is served from 7:30 PM to 9:30 PM.";
  if (m.includes("book") || m.includes("cancel")) {
    return "Book from the Book a Meal page. You can cancel from My Bookings before the cutoff.";
  }
  if (m.includes("complain") || m.includes("problem") || m.includes("issue")) {
    return "You can report any problem on the Complaints page and track its status there.";
  }
  if (m.includes("meal") || m.includes("menu") || m.includes("today")) {
    return "You can see today's menu on the Today's Meals page. Serving times: Breakfast 7:30-9:30 AM, Lunch 12:30-2:00 PM, Dinner 7:30-9:30 PM.";
  }
  return "I can help with meal timings, portions, booking and complaints. Try asking one of those.";
};

const askGemini = async (text) => {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;

  if (!apiKey || !model) return null;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text }] }],
        generationConfig: { maxOutputTokens: 300, temperature: 0.4 },
      }),
    },
  );

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Gemini ${response.status}: ${errBody.slice(0, 300)}`);
  }

  const data = await response.json();
  return (
    data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text)
      .join("")
      .trim() || null
  );
};

export const chat = async (req, res) => {
  const body = req.body || {};
  const lastFromArray = Array.isArray(body.messages)
    ? body.messages[body.messages.length - 1]?.content ||
      body.messages[body.messages.length - 1]?.text
    : "";

  const text = String(
    body.message ||
      body.prompt ||
      body.text ||
      body.query ||
      body.question ||
      lastFromArray ||
      "",
  )
    .trim()
    .slice(0, 500);

  console.log("AI chat body:", body);

  if (!text) {
    return res.json({ reply: fallbackReply("") });
  }

  try {
    const reply = await askGemini(text);
    return res.json({ reply: reply || fallbackReply(text) });
  } catch (error) {
    console.error("AI chat error:", error.message);
    return res.json({ reply: fallbackReply(text) });
  }
};

export const status = (req, res) => {
  res.json({
    success: true,
    enabled: true,
    provider: process.env.GEMINI_API_KEY ? "Gemini" : "FoodWise",
    model: process.env.GEMINI_MODEL || "built-in replies",
  });
};
