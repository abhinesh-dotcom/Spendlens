export async function POST(req: Request) {
  try {
    const { message, transactions, clusters, anomalies } = await req.json();

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return Response.json({ reply: "❌ Groq API key not found. Check .env.local" });
    }

    const totalSpent = transactions?.reduce(
      (s: number, t: any) => s + t.amount, 0) || 0;

    const systemPrompt = `You are SpendLens AI, a smart personal finance assistant.

User's real financial data:
- Total transactions: ${transactions?.length || 0}
- Total spent: ₹${Math.round(totalSpent).toLocaleString("en-IN")}
- Daily average: ₹${Math.round(totalSpent / 30).toLocaleString("en-IN")}
- Clusters: ${clusters?.map((c: any) =>
  `${c.name} ₹${Math.round(c.total).toLocaleString("en-IN")} (${c.count} txns)`
).join(", ") || "none"}
- Anomalies flagged: ${anomalies?.length || 0}
- Top merchants: ${[...new Set(transactions?.slice(0, 10)
  .map((t: any) => t.merchant))].join(", ") || "none"}

Rules:
- Be friendly, concise, helpful
- Use ₹ for amounts
- Give specific numbers from the data
- Suggest actionable improvements  
- Use bullet points for lists
- Keep responses under 150 words
- Never make up data`;

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: message },
          ],
          temperature: 0.7,
          max_tokens: 400,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Groq API error:", errorText);
      return Response.json({
        reply: `API Error ${response.status}: ${errorText}`
      });
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || "No response";
    return Response.json({ reply: text });

  } catch (error: any) {
    console.error("Route error:", error);
    return Response.json({ reply: `Error: ${error?.message}` });
  }
}