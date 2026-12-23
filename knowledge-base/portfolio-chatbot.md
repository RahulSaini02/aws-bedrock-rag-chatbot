# How I Built an AI-Powered Portfolio Chatbot Using Bedrock, Next.js, and Tailwind

## Introduction

> “To truly understand something, build with it.”

As I started exploring generative AI, I realized I needed a hands-on project to truly learn the fundamentals – something enjoyable, practical, and actually beneficial. That's when it hit me: *why not create a chatbot for my own portfolio?*

Instead of making recruiters or visitors scroll through pages to figure out what I do, I wanted them to just ask.
Ask about my skills, projects, tools I’ve worked with — and get quick, conversational answers right from the site.



> Imagine a portfolio that not only displays your work, but speaks for it.

In this blog, I’ll walk you through how I built this full-stack chatbot from scratch using:

- Amazon Bedrock’s `LLaMA 3.3` with a Retrieval-Augmented Generation (RAG) setup
- Next.js App Router and Tailwind CSS for a smooth UI
- Framer Motion for animated transitions
- Vercel for deployment
- And a carefully structured knowledge base hosted on S3

Whether you're a student, a data engineer, or an AI enthusiast — this post will help you build your own AI chatbot for any website.

## Project Overview

Here’s a quick breakdown of what the chatbot does:

| Feature                              | Description                                                              |
| ------------------------------------ | ------------------------------------------------------------------------ |
| 💬 **Interactive Q\&A**              | Users can ask questions about my work, resume, or tech stack             |
| 🧠 **RAG Retrieval**                 | Fetches context from my knowledge base (PDFs, Markdown files, web crawl) |
| 🤖 **LLM Response**                  | Uses Llama 3.3 on Bedrock to answer queries naturally            |
| 🧭 **Suggested Questions**           | Shows helpful prompts when the user first enters the chat                              |
| 🪄 **Typing Indicator & Animations** | Clean UI with Tailwind and Framer Motion                                 |
| 🔐 **Rate Limiting**                 | Prevents abuse & saves on AWS costs                                      |
| 📦 **Portable**                      | Can be plugged into any portfolio or personal site                       |


> In the next section, we’ll explore the full system architecture with a clean diagram — showing how Bedrock, S3, and your API routes all connect behind the scenes.

## Architecture
Before we dive into the code, here’s a high-level view of how everything works under the hood:

### System Architecture Diagram

```
                     ┌────────────────────────────┐
                     │        User's Browser      │
                     │  - Asks a question         │
                     │  - Views chatbot UI        │
                     └────────────┬───────────────┘
                                  │
                             HTTP POST
                                  │
                     ┌────────────▼─────────────┐
                     │  Next.js API Route (/api/query-bedrock) │
                     └────────────┬─────────────┘
                                  │
                    1️⃣ Query AWS Bedrock Agent Runtime
                                  │
              ┌──────────────────▼──────────────────┐
              │   Bedrock Knowledge Base Retrieval   │
              │  - Retrieves relevant context from S3│
              └──────────────────┬───────────────────┘
                                 │
                    2️⃣ Construct Prompt (RAG Style)
                                 │
            ┌────────────────────▼─────────────────────┐
            │     Bedrock Runtime (Model: LLaMA 3.3)    │
            │     - Prompt fed to LLM                  │
            │     - Generates conversational response  │
            └────────────────────┬─────────────────────┘
                                 │
                    3️⃣ Return JSON Response
                                 │
                 ┌───────────────▼───────────────┐
                 │   Frontend Chatbot UI (Next.js)│
                 │ - Shows response               │
                 │ - Includes typing animation    │
                 └───────────────────────────────┘

```

### Breakdown
Here’s how each piece plays a role:

🧠 **1. Knowledge Base (S3 + Bedrock Retrieval)**

Your documents (resume, about-me, projects, etc.) are stored in an S3 bucket. When a user asks something, a `RetrieveCommand` is sent to Bedrock Agent Runtime, which finds relevant documents to use as context.

✍️ **2. Prompt Construction (RAG)**

Your backend takes the user's question and retrieved context, and crafts a RAG-style prompt:

```js
export const promptText = (retrievedDocuments, userInput) => {
  return `You are an intelligent portfolio assistant for YOUR_NAME, helping users learn about YOUR_NAME's background, experience, and projects.
  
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
```

> This helps the LLM give focused, document-aware answers.

🤖 **3. Model Inference via Bedrock**

The final prompt is sent to Bedrock Runtime using the `LLaMA 3.3 model`. The model returns a clean, conversational reply.

🖥️ **4. Frontend + Chat UI**

The response is then rendered in a chat-style UI using:
  - Tailwind CSS for styling
  - Framer Motion for smooth animations
  - A persistent floating button
  - Suggested questions + typing indicator

**Rate Limiting & UX Enhancements**

To prevent abuse or overuse (especially with a paid LLM), the API route is rate-limited using a lightweight middleware. This ensures you're protected from spam and stay within budget.

## Setting Up Your Environment and Bedrock Knowledge Base

Before we write any code, we need to set up the foundation: a working knowledge base in Amazon Bedrock, connected to your own content hosted in `S3`, and backed by the `LLaMA 3.3` model.

> 🧠 What is RAG?
>
> **RAG (Retrieval-Augmented Generation)** is an AI pattern where an LLM doesn’t just rely on its pretraining — it augments its response by retrieving relevant information from your own documents or data sources.
> 
> This is perfect for making your AI chatbot answer questions based on you — your resume, your projects, your blog, etc.

### Step 1: Create an S3 Bucket for Knowledge Documents

- Log into your AWS Console.
- Go to S3 and create a bucket (e.g., `portfolio-chatbot-kb`).
- Upload files that you want your chatbot to learn from:
  - resume.pdf
  - about-me.md
  - certifications.md
  - faq.md
  - projects/*.md

### Step 2: Set Up a Knowledge Base in Amazon Bedrock

- Navigate to Amazon Bedrock > Builder Tools > Knowledge Bases
- Click Create Knowledge Base - (portfolio-chatbot-kb) (desc - Knowledge Base for Portfolio Chatbot)
- Choose Vector Store as the data type - (s3-portfolio-chatbot-kb)

  > Unlike traditional keyword search, vector stores retrieve semantically similar information — even if it doesn’t exactly match the user’s input.

- Connect your S3 bucket as the data source.

Optional: Set up a crawler with URLs like:

- https://rahulsaini-portfolio-sandy.vercel.app/
- https://github.com/RahulSaini02?tab=repositories
- https://www.linkedin.com/in/sainir02/

This way, Bedrock can index both static docs and live web pages as your knowledge base grows.


### Step 3: Enable AI Models in Bedrock

Your chatbot will need two kinds of models:
  - Embedding model – to vectorize your documents
  - Text generation model – to generate intelligent human like responses

Go to Model access settings in Amazon Bedrock and enable:

  - ✅ `Titan Embeddings V2` – for document embeddings

  - ✅ `Meta LLaMA 3.3 70b` – high-quality answers for production

💡 Note: `LLaMA 3.3 (70b)` is on-demand, giving much better results.

### Step 4: Sync Your Knowledge Base

- Go to your Knowledge Base dashboard in Bedrock.
- Under Data Sources, select your S3 integration.
- Click Sync to ingest the latest content.
- On the right panel, use Select Model to choose:
  - **Foundation model:** `Meta LLaMA 3.3 70b`
  - **Embedding model:** `Titan Embeddings V2`

This creates a full retrieval-to-response pipeline using **OpenSearch Serverless** under the hood.

### Step 5: Test the Chatbot

- Bedrock provides a test UI to validate your setup

Now that your **Bedrock RAG** setup is ready, we can move on to the actual backend API route in Next.js that connects this to your chatbot UI.

## Building the Next.js API Route for Chatbot Queries

Your chatbot needs a secure, scalable backend that does three key things:
  - Accepts user input (the question)
  - Queries your Bedrock knowledge base to retrieve context
  - Sends that context to `LLaMA 3.3` to generate a smart response

We’ll build this using a route handler in `app/api/query-bedrock/route.ts`.

Before we start the build  Install Required Packages (locally)

Make sure these are in your package.json:

```bash
npm install @aws-sdk/client-bedrock-runtime \
             @aws-sdk/client-bedrock-agent-runtime \
             @aws-sdk/credential-provider-env \
             framer-motion react-icons 
```

**File:** `app/api/query-bedrock/route.ts`

```ts
import { NextRequest, NextResponse } from "next/server";
import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";
import { BedrockAgentRuntimeClient, RetrieveCommand } from "@aws-sdk/client-bedrock-agent-runtime";
import { fromEnv } from "@aws-sdk/credential-provider-env";
import { buildPayloadForModel } from '../../../utils/buildPayloadForModel';

const config = { region: process.env.AWS_REGION, credentials: fromEnv(), };
const bedrockRuntimeClient = new BedrockRuntimeClient(config);
const bedrockAgentRuntimeClient = new BedrockAgentRuntimeClient(config);
const jsonContentType = "application/json";

const KNOWLEDGE_BASE_ID = process.env.AWS_BEDROCK_KNOWLEDGE_BASE_ID!;
const MODEL_ID = process.env.AWS_BEDROCK_MODEL_ID! || "meta.llama3-3-70b-instruct-v1:0";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const userInput: string = body.userInput;
    const maxTokens: number = body.maxTokens || 300;

    // Step 1: Retrieve context
    const retrieveCommand = new RetrieveCommand({
      knowledgeBaseId: KNOWLEDGE_BASE_ID,
      retrievalQuery: {
        text: userInput,
      },
    });
    const retrievalResponse = await bedrockAgentRuntimeClient.send(retrieveCommand);
    const retrievalResults = retrievalResponse.retrievalResults || [];
    const retrievedDocuments = retrievalResults
      .map(result => {
        if (typeof result.content === "string") return result.content;
        if (typeof result.content === "object") return JSON.stringify(result.content); // fallback for structured content
        return "";
      })
      .join("\n");

    // Step 2: Construct Model Payload
    const modelFamily = process.env.AWS_BEDROCK_MODEL_FAMILY!;
    const payload = buildPayloadForModel({
      modelFamily,
      userInput,
      context: retrievedDocuments,
      maxTokens,
    });

    // Step 3: Invoke model
    const invokeCommand = new InvokeModelCommand({
      modelId: MODEL_ID,
      contentType: jsonContentType,
      accept: jsonContentType,
      body: JSON.stringify(payload),
    });

    const modelResponse = await bedrockRuntimeClient.send(invokeCommand);
    const modelOutput = JSON.parse(new TextDecoder().decode(modelResponse.body));

    return NextResponse.json({ response: modelOutput });
    // return NextResponse.json({ response: {"generation": userInput} });
  } catch (error) {
    console.error("Internal Error:", error);
    return NextResponse.json({ error: "Internal Server Error", details: error }, { status: 500 });
  }
}
```

**Supporting Utility:** `buildPayloadForModel.ts`

```ts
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
```

**Optional:** Rate Limit Middleware (`src/middleware.ts`)

To avoid unnecessary LLM charges or abuse:

```ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const RATE_LIMIT = 5; // requests
const INTERVAL = 60 * 1000; // 1 minute
const tokenBuckets: Map<string, { tokens: number; last: number }> = new Map();

export function middleware(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "unknown";

  const now = Date.now();
  const bucket = tokenBuckets.get(ip) || { tokens: RATE_LIMIT, last: now };

  const elapsed = now - bucket.last;
  bucket.tokens += elapsed * (RATE_LIMIT / INTERVAL);
  bucket.tokens = Math.min(bucket.tokens, RATE_LIMIT);
  bucket.last = now;

  if (bucket.tokens >= 1) {
    bucket.tokens -= 1;
    tokenBuckets.set(ip, bucket);
    return NextResponse.next();
  }

  return new NextResponse(
    JSON.stringify({ error: "Too many requests. Try again later." }),
    {
      status: 429,
      headers: { "content-type": "application/json" },
    }
  );
}

export const config = {
  matcher: ["/api/query-bedrock"], // Limit this route
};
```

✅ You now have a working server-side API that securely connects your chat frontend to Bedrock’s LLaMA model using your knowledge base as context.

## Building the Chatbot UI in Next.js + Tailwind

### Folder Structure

```
/components/Chatbot/
│
├── Chatbot.tsx            # Main floating button + window
├── ChatHeader.tsx         # Welcome banner
├── ChatInput.tsx          # Input box + send
├── ChatMessages.tsx       # Message rendering
├── ChatToggleButton.tsx   # Floating button
├── SuggestedQuestions.tsx # welcome prompts

```

1. `ChatToggleButton.tsx` - Floating Toggle Button

```ts
"use client";
import { BsChat } from "react-icons/bs";

export default function ChatToggleButton ( { isOpen, setIsOpen }: { isOpen: boolean; setIsOpen: ( v: boolean ) => void } ) {
  return (
    <button
      onClick={() => setIsOpen( !isOpen )}
      className="group fixed bottom-6 right-6 bg-gray-700 text-white inline-flex items-center justify-center rounded-full shadow-lg z-50 transition-all duration-1000 ease-out p-4"
    >
      <BsChat className="h-6 w-6" />
      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full shadow">
        AI
      </span>
    </button>
  );
}

```

2. `ChatHeader.tsx`

```ts
export default function ChatHeader () {
  return (
    <div className="p-3 font-semibold bg-gray-800 text-white rounded-t-lg inline-flex items-center space-x-2">
      <span className="text-sm">👋🏻 Welcome to my portfolio chatbot!</span>
    </div>
  );
}
```

3. `ChatMessages.tsx` - Renders user and assistant messages with avatars and typing animation.

```ts
"use client";
import { useEffect, useRef } from "react";
import { GoDependabot } from "react-icons/go";
import ReactMarkdown from "react-markdown";

export default function ChatMessages ( {
  messages,
  isLoading
}: {
  messages: { role: string; content: string }[];
  isLoading: boolean;
} ) {
  const scrollRef = useRef<HTMLDivElement | null>( null );

  useEffect( () => {
    scrollRef.current?.scrollIntoView( { behavior: "smooth" } );
  }, [messages, isLoading] );

  return (
    <div className="flex-1 p-3 overflow-y-auto space-y-4 text-sm text-gray-800">
      {messages.length === 0 ? (
        <div className="flex items-start space-x-2 max-w-md text-sm text-gray-800">
          <div className="bg-gray-100 p-2 rounded-full">
            <GoDependabot className="h-6 w-6 text-gray-700" />
          </div>
          <div className="bg-gray-100 p-3 rounded-2xl rounded-tl-none">
            I’m here to help you explore my work through intelligent Q&A. Whether you're curious about my data projects, tech stack, or professional experience — just ask!
          </div>
        </div>
      ) : (
        <>
          {messages.map( ( msg, i ) =>
            msg.role === "user" ? (
              <div
                key={i}
                className="p-3 rounded-2xl rounded-br-none text-sm max-w-xs break-words w-fit bg-blue-500 text-white self-end ml-auto"
              >
                {msg.content}
              </div>
            ) : (
              <div
                key={i}
                className="flex items-start space-x-2 max-w-md text-sm text-gray-800 mr-auto"
              >
                <div className="bg-gray-100 p-2 rounded-full">
                  <GoDependabot className="h-6 w-6 text-gray-700" />
                </div>
                <div className="bg-gray-100 p-3 rounded-2xl rounded-tl-none prose prose-sm text-left text-sm max-w-xs break-words w-fit">
                  <ReactMarkdown
                    children={msg.content}
                    components={{
                      img: () => null, // Remove image rendering
                    }} />
                </div>
              </div>
            )
          )}

          {isLoading && (
            <div className="flex items-start space-x-2 max-w-md text-sm text-gray-800 mr-auto">
              <div className="bg-gray-100 p-2 rounded-full">
                <GoDependabot className="h-6 w-6 text-gray-700" />
              </div>
              <div className="bg-gray-100 p-3 rounded-2xl rounded-tl-none flex items-center space-x-1">
                <span className="h-2 w-2 bg-gray-500 rounded-full animate-bounce [animation-delay:.1s]" />
                <span className="h-2 w-2 bg-gray-500 rounded-full animate-bounce [animation-delay:.2s]" />
                <span className="h-2 w-2 bg-gray-500 rounded-full animate-bounce [animation-delay:.3s]" />
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </>
      )}
    </div>
  );
}

```

4. `ChatInput.tsx` - Styled input box with onEnter and send button.

```ts
export default function ChatInput ( {
  input,
  setInput,
  sendMessage,
}: {
  input: string;
  setInput: ( value: string ) => void;
  sendMessage: () => void;
} ) {
  return (
    <div className="p-3 border-t flex">
      <input
        type="text"
        className="flex-1 border rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-700 text-gray-800"
        placeholder="Type a question..."
        value={input}
        onChange={( e ) => setInput( e.target.value )}
        onKeyDown={( e ) => e.key === "Enter" && sendMessage()}
      />
      <button
        onClick={sendMessage}
        className="ml-2 px-3 bg-gray-700 hover:bg-gray-900 text-white rounded"
      >
        Send
      </button>
    </div>
  );
}

```

5. `SuggestedQuestions.tsx`

```ts
"use client";
import { useMemo } from "react";

const suggestedQuestions = [
  // Simple, welcoming starters
  "Who are you?",
  "What do you do?",
  "What’s your background?",
  "What are you currently working on?",

  // Technical & project-oriented
  "Tell me about your experience with data engineering.",
  "What projects showcase your skills with AWS or cloud?",
  "How did you build this portfolio chatbot?",
  "Can you summarize your technical skills?",
  "What’s your most impactful machine learning project?",
  "Walk me through your ETL pipeline design.",
  "What technologies are you currently learning?",
];

export default function SuggestedQuestions ( {
  onSelect,
}: {
  onSelect: ( question: string ) => void;
} ) {
  const randomQuestions = useMemo( () => {
    return suggestedQuestions.sort( () => 0.5 - Math.random() ).slice( 0, 3 );
  }, [] );

  return (
    <div className="p-3 text-sm text-gray-800">
      <div className="mb-2 font-semibold">You can try asking:</div>
      <ul className="space-y-1">
        {randomQuestions.map( ( q, idx ) => (
          <li
            key={idx}
            className="cursor-pointer bg-gray-100 p-2 rounded-lg text-blue-600 text-sm font-bold hover:underline"
            onClick={() => onSelect( q )}
          >
            {q}
          </li>
        ) )}
      </ul>
    </div>
  );
}

```

6. `Chatbot.tsx` - Chatbot Shell with Framer Motion

```ts
"use client";
import { useEffect, useState } from "react";
import ChatToggleButton from "./ChatToggleButton";
import ChatHeader from "./ChatHeader";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";
import { MdAutoDelete } from "react-icons/md";
import SuggestedQuestions from "./SuggestedQuestions";

import { motion, AnimatePresence } from "framer-motion";


export default function Chatbot () {
  const [isOpen, setIsOpen] = useState( false );
  const [messages, setMessages] = useState<{ role: string; content: string }[]>( [] );
  const [input, setInput] = useState( "" );
  const [isLoading, setIsLoading] = useState( false );

  // Send messages
  const sendMessage = async ( customInput?: string ) => {
    const question = typeof customInput === "string" ? customInput : input;
    if ( !question.trim() ) return;

    const newMessages = [...messages, { role: "user", content: question }];
    setMessages( newMessages );
    setInput( "" );
    setIsLoading( true );

    try {
      const res = await fetch( "/api/query-bedrock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify( { userInput: question } ),
      } );

      console.log( `Response from API`, res )

      if ( res.status == 429 ) {
        // Rate limit exceeded
        setMessages( [
          ...newMessages,
          {
            role: "assistant",
            content: "⚠️ You’ve hit the rate limit. Please try again in 60 seconds.",
          },
        ] );
        return;
      }

      if ( !res.ok ) throw new Error( "Unexpected server error" );

      const data = await res.json();
      const aiReply = data.response?.generation || "Sorry, I couldn't generate a response.";
      setMessages( [...newMessages, { role: "assistant", content: aiReply }] );
    } catch ( error ) {
      setMessages( [
        ...newMessages,
        { role: "assistant", content: "⚠️ Something went wrong. Please try again." },
      ] );
    } finally {
      setIsLoading( false );
    }
  };

  // Clear messages from use-state and local storage
  const clearMessages = () => {
    setMessages( [] )
    localStorage.setItem( "chatbot-messages", JSON.stringify( [] ) );

  }

  // Load messages from local storage
  useEffect( () => {
    const storedMessages = localStorage.getItem( "chatbot-messages" );
    if ( storedMessages ) {
      setMessages( JSON.parse( storedMessages ) );
    }
  }, [] );

  // Update messages in local storage
  useEffect( () => {
    localStorage.setItem( "chatbot-messages", JSON.stringify( messages ) );
  }, [messages] );


  return (
    <>
      <ChatToggleButton isOpen={isOpen} setIsOpen={setIsOpen} />
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ duration: 0.3 }}
            className="fixed bottom-24 right-6 w-96 h-[600px] bg-white border rounded-lg shadow-xl flex flex-col z-50 overflow-x-hidden break-words max-w-full">
            <ChatHeader />
            <ChatMessages messages={messages} isLoading={isLoading} />
            {messages.length === 0 && !isLoading ? (
              <SuggestedQuestions onSelect={sendMessage} />
            ) : <button
              onClick={clearMessages}
              className="text-xs text-gray-600 hover:text-red-500 self-center mt-1 p-1 bg-gray-100 w-full font-semibold inline-flex justify-center items-center space-x-2"
            >
              <MdAutoDelete className="h-4 w-4" />
              Clear chat history
            </button>}
            <ChatInput input={input} setInput={setInput} sendMessage={sendMessage} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

```

> Call the Chatbot.tsx component inside the layout.tsx file to show it on all pages.

**Root Layout File** - `layout.tsx`

```ts
export default async function RootLayout ( {
  children,
}: Readonly<{
  children: React.ReactNode;
}> ) {
  return (
    <html lang="en" className='hide-scrollbar min-h-screen'>
      <body
        className={`${ fontHeading.variable } ${ fontBody.variable } antialiased`}
      >
        <>
          {children}
          <Chatbot />
        </>
      </body>
    </html>
  );
}
```

### ✅ Result

You now have:
  - Floating chat button visible on all pages
  - Animated chatbot panel (Framer Motion)
  - Tailwind-powered UX
  - Reusable components
  - Support for suggested questions, input, loading indicator

## Deployment & Environment Setup on Vercel

To make your chatbot accessible on the web, you need to deploy your **Next.js** app (with App Router) to Vercel and securely configure your AWS Bedrock environment.

We’ll cover:
- ✅ Setting up your repo for deployment
- 🔐 Adding .env secrets on Vercel
- 🧪 Testing after deployment

## ✅ 1. Prepare for Deployment

Push the code to Github repo

```bash
git init
git remote add origin https://github.com/yourusername/portfolio-chatbot
git push -u origin main
```
> Then connect this repo to Vercel via the dashboard:
> https://vercel.com/new

### 🔐 2. Add Environment Variables to Vercel

Go to your project on Vercel Dashboard, and add the following under Settings > Environment Variables:

| Key                             | Value                                  |
| ------------------------------- | -------------------------------------- |
| `AWS_REGION`                    | `us-east-2` *(or your Bedrock region)* |
| `AWS_ACCESS_KEY_ID`             | **(your IAM user key)**                |
| `AWS_SECRET_ACCESS_KEY`         | **(your IAM user secret)**             |
| `AWS_BEDROCK_KNOWLEDGE_BASE_ID` | from Bedrock console                   |
| `AWS_BEDROCK_MODEL_ID`          | `meta.llama3-3-70b-instruct-v1:0`      |
| `AWS_BEDROCK_MODEL_FAMILY`      | `llama`                                |

> 💡 Note: `us-east-2` support wide variety of options compared to other regions


### 🧪 3. Test in Production

Once deployed:
  - Go to https://your-vercel-domain.com
  - Open the chatbot
  - Ask something like “Tell me about your certifications” or “What’s your tech stack?”

✅ You should see your chatbot retrieve info from your resume and markdown files — formatted neatly.


> 🎉 That’s it! Your chatbot is now:
>  - Hosted ✅
>  - Secure ✅
>  - Powered by LLaMA + RAG ✅
>  - Accessible across your portfolio ✅

## What I Learned (and Why This Was Worth It)

This project was so much more than adding a chatbot to my website. It pushed me to connect multiple domains:

  - I deepened my understanding of **LLM architectures**, especially how `Retrieval-Augmented Generation (RAG)` can make models context-aware.

  - I got hands-on with **Amazon Bedrock**, exploring both the strengths and quirks of working with hosted models like `LLaMA 3.3` and embedding engines like `Titan V2`.

  - I refined my skills in building scalable API routes in Next.js, using modern patterns (App Router, server actions), while making the UI smooth with Tailwind and Framer Motion.

  - I also explored rate limiting, vector stores, and ways to optimize for both user experience and cost — lessons that are incredibly practical for real-world AI apps.

  - But most importantly, I learned how to transform a **static portfolio into an intelligent experience** — one that can answer questions, guide conversations, and evolve over time.

### Why This Project Was Valuable
- ✅ It made me think like an architect, balancing infrastructure, UX, and ML
- ✅ It forced me to document everything clearly, since it wasn’t just for me

> Building this chatbot helped me level up in AI, MLOps, and full-stack engineering — and the best part? It’s real, it’s live, and it works.
