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