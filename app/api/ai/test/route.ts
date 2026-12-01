
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  // Keep this test endpoint available only during development.
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "This test endpoint is disabled in production." },
      { status: 404 }
    );
  }

  try {
    const baseUrl = process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";
    const response = await fetch(new URL("/api/chat", baseUrl), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OLLAMA_MODEL || "qwen2.5:1.5b",
        messages: [
          {
            role: "user",
            content:
              "A candidate knows React.js, Next.js and TypeScript. A job requires React.js, Next.js, TypeScript and Node.js. Identify matching and missing skills. Answer briefly.",
          },
        ],
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama returned status ${response.status}`);
    }

    const data = await response.json();

    return NextResponse.json({
      success: true,
      model: data.model,
      aiResponse: data.message?.content,
    });
  } catch (error) {
    console.error("Ollama connection error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to connect to Ollama. Make sure Ollama is running.",
      },
      { status: 500 }
    );
  }
}
