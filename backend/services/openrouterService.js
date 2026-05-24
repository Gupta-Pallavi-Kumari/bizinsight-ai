import dotenv from "dotenv";
dotenv.config();

export const streamOpenRouter = async function* (messages) {
    if (!process.env.OPENROUTER_API_KEY) throw new Error("OPENROUTER_API_KEY is missing");

    // Using native fetch (Available in Node.js 18+)
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
            "HTTP-Referer": "http://localhost:3000", 
            "X-Title": "BizInsight AI",
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            model: "openrouter/auto", 
            messages: messages,
            stream: true
        })
    });

    if (!response.ok) throw new Error(`OpenRouter HTTP error: ${response.status}`);

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop(); // Hold incomplete chunk

        for (const line of lines) {
            if (line.startsWith("data: ")) {
                const data = line.slice(6).trim();
                if (data === "[DONE]") return;
                try {
                    const parsed = JSON.parse(data);
                    const content = parsed.choices[0]?.delta?.content || "";
                    if (content) yield content;
                } catch (e) {
                    // Ignore incomplete JSON parses during stream chunks
                }
            }
        }
    }
};
