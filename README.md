# 🤖 Portfolio Chatbot – AI Assistant Powered by AWS Bedrock

Welcome to the repo that documents how I built an intelligent, AI-powered chatbot integrated directly into my personal portfolio – designed to answer questions about my work, projects, and skills in real time.

## 📌 Project Overview

Instead of making visitors scroll endlessly, I built a conversational assistant using Amazon Bedrock’s LLaMA 3.3 model and a Retrieval-Augmented Generation (RAG) architecture. This chatbot provides:

- 💬 Interactive Q&A on skills, projects, and experience
- 🧠 Document-aware answers using RAG
- 🤖 Smart LLM responses via LLaMA 3.3
- 🪄 Typing animation and responsive UI with Tailwind & Framer Motion
- ⚡ Rate-limiting and efficient inference to manage AWS costs

## 🧠 Architecture Overview

```txt
User Question
     ↓
Retrieve relevant context from Knowledge Base (PDFs, markdown, web)
     ↓
Construct RAG-style prompt
     ↓
Send to LLaMA 3.3 via Bedrock
     ↓
Return clean, markdown-formatted response
     ↓
Render via Next.js chat UI
```

- **Knowledge Base**: Documents stored in an S3 bucket (resume, about, projects, certifications)
- **Embedding Model**: Titan Embeddings v2
- **LLM**: Meta LLaMA 3.3 (70B, on-demand)
- **Frontend**: Next.js App Router + Tailwind + Framer Motion
- **Deployment**: Vercel

## 🚀 Step-by-Step Guide

### 1. Upload Knowledge Documents to S3
Upload:
- `resume.pdf`
- `about-me.md`
- `certifications.md`
- `projects/*.md`

### 2. Create Knowledge Base in Amazon Bedrock
- Go to **Builder Tools > Knowledge Bases**
- Connect your S3 bucket as a data source
- Optional: Add crawler links for GitHub, LinkedIn, etc.

### 3. Enable Models in Bedrock
- ✅ Titan Embeddings v2
- ✅ Meta LLaMA 3.3 70B (text generation)

### 4. Sync Knowledge Base
- Sync content from S3 → Bedrock
- Select models for embedding and generation

### 5. Build Next.js API Route
The route:
- Accepts user input
- Retrieves context from Bedrock
- Sends combined context + prompt to LLaMA
- Returns markdown response

### 6. Build the Chatbot UI
Key components:
- `Chatbot.tsx`: Handles toggling and state
- `ChatInput.tsx`: Handles input + submit
- `ChatMessages.tsx`: Renders chat
- `SuggestedQuestions.tsx`: Displays sample prompts
- `Framer Motion`: Adds smooth animations

### 7. Add Rate Limiting
Middleware to prevent LLM abuse and control cost.

## 💻 Deployment Setup (Vercel)

### Add Environment Variables
```
AWS_REGION=us-east-2
AWS_ACCESS_KEY_ID=XXXX
AWS_SECRET_ACCESS_KEY=XXXX
AWS_BEDROCK_KNOWLEDGE_BASE_ID=your-kb-id
AWS_BEDROCK_MODEL_ID=meta.llama3-3-70b-instruct-v1:0
AWS_BEDROCK_MODEL_FAMILY=llama
```

Push to GitHub → Connect to Vercel → Deploy

## ✅ Results

- Write-up: https://rahulsaini-portfolio-sandy.vercel.app/projects/how-i-built-an-ai-powered-portfolio-chatbot-using-bedrock-next-js-and-tailwind
- Floating AI chatbot on every page
- Serves content from personal files and markdown
- Beautifully responsive UI

## 💡 What I Learned

- Deeper understanding of **LLM architectures** and **RAG pipelines**
- Real-world use of **Amazon Bedrock**, OpenSearch, and embeddings
- Improved in **API design**, **rate limiting**, and **frontend animation**
- Learned how to design AI assistants that are scalable and cost-conscious

## 🤝 Contact

📧 sainirahul0802@gmail.com  
📞 +1 205-643-1054  
🔗 [LinkedIn](https://www.linkedin.com/in/sainir02/)  
📂 [Resume](https://cdn.sanity.io/files/urfg9e7r/production/a6cd099caa8dba177f9198a0d2004bef096e4807.pdf)

## 📂 Repo Contents

| Folder/File                    | Purpose                                 |
|-------------------------------|-----------------------------------------|
| `app/api/query-bedrock/`      | API handler for LLM + RAG               |
| `components/Chatbot/`         | All UI components                       |
| `utils/buildPayload.ts`       | Prompt formatter for Bedrock LLM        |
| `.env`                        | AWS + Bedrock config                    |

## 📣 Blog Post

📝 [How I Built an AI-Powered Portfolio Chatbot](https://rahulsaini-portfolio-sandy.vercel.app/projects/how-i-built-an-ai-powered-portfolio-chatbot-using-bedrock-next-js-and-tailwind)
