import { google } from "@ai-sdk/google"
import { streamText, type UIMessage } from "ai"

export async function POST(req: Request) {
  try {
    const { messages }: { messages: UIMessage[] } = await req.json()

    // 1. Extract the text input safely from the last user message
    const lastMessage = messages[messages.length - 1]
    const textPart = lastMessage?.parts?.find((part) => part.type === "text")
    const userRoleInput = (
      textPart?.type === "text"
        ? textPart.text
        : (lastMessage as any)?.content || ""
    ).trim()

    // 2. Validation Check: Clean up and test if the input is too short or generic
    // (e.g., "hello", "hi", a single character, or empty string)
    const genericPhrases = ["hello", "hi", "hey", "test", "please", "help"]
    const isInvalidRole =
      userRoleInput.length < 2 ||
      genericPhrases.includes(userRoleInput.toLowerCase()) ||
      !isNaN(Number(userRoleInput)) // Rejects pure numbers

    let prompt = ""
    let systemInstruction = "You are a helpful technical interviewer."

    if (isInvalidRole) {
      // Prompt configuration if the input doesn't look like a valid professional job role
      systemInstruction =
        "You are a helpful assistant that guides users to provide input in the correct format."
      prompt = `The user entered: "${userRoleInput}". This does not look like a valid professional job title or engineering role. 
      Politely tell the user that you didn't recognize a role name, and ask them to submit a proper role name (e.g., "React Developer", "Data Analyst", or "Product Manager") so you can generate interview questions for them.`
    } else {
      // Prompt configuration for valid roles
      systemInstruction =
        "You are a helpful assistant that strictly outputs raw line-separated JSON data."
      prompt = `Generate 3 challenging interview questions for a "${userRoleInput}".

Requirements:
- Mix of 1 easy, 1 medium, and 1 hard questions
- Cover different areas relevant to the role
- Include practical and theoretical questions
- Questions should help prepare for real interviews

Format each question as JSON on a new line like this:
{"question": "...", "difficulty": "easy|medium|hard", "topic": "..."}

Generate questions one by one, each on a separate line. Do not wrap the output in markdown code blocks (\`\`\`json).`
    }

    // 3. Stream the response using our conditional prompt variables
    const result = await streamText({
      model: google("gemini-2.5-flash"),
      system: systemInstruction,
      prompt: prompt,
    })

    return result.toUIMessageStreamResponse()
  } catch (error: any) {
    console.error("API ERROR:", error)
    return new Response(
      JSON.stringify({
        error: "Something went wrong",
        reason: error?.message || "Unknown error",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      }
    )
  }
}
