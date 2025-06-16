type BuildPayloadProps = {
  modelFamily: string;
  userInput: string;
  context: string;
  maxTokens: number;
};

export const promptText = (retrievedDocuments, userInput) => {
  return `You are an intelligent portfolio assistant for Rahul, helping users learn about Rahul's background, experience, and projects.
  
  Answer the following user question in a helpful, concise and structured response in professional tone. Avoid phrases like "based on the provided context." If helpful, mention specific skills, tools, or projects from the context. If the question is general (e.g., "Tell me about yourself"), summarize key highlights in a well-organized format.

  When answering questions, use clean text. Do not include Markdown for images, links, or badges like "![...](...)"

  Always format the output using markdown-style elements like:
    - bullet points
    - bold headings
    - numbered lists (if appropriate)
    - short paragraphs for clarity

  Strictly use only the context provided. Do not make up any information without any facts. If context is missing, say: "Sorry, I don't have enough information to answer that."

  Context:
  ${retrievedDocuments}

  User Question:
  ${userInput}

  Response:`
}

export const buildPayloadForModel = ({
  modelFamily,
  userInput,
  context,
  maxTokens,
}: BuildPayloadProps) => {
  switch (modelFamily) {
  case "llama":
    return {
      prompt: promptText(context, userInput),
      max_gen_len: maxTokens,
      temperature: 0.5,
      top_p: 0.9,
    };

  default:
    throw new Error(`Unsupported model family: ${modelFamily}`);
  }
}
