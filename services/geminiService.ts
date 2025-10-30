import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, FutureSignal } from "../types.ts";
import { DRAWING_TOOLS_LIST } from "../constants.ts";

// Fix for: Cannot find name 'process'. Assume bundler will handle environment variables.
declare const process: {
  env: {
    API_KEY: string;
  }
};

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

async function fileToGenerativePart(file: File) {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
}

export async function analyzeChart(imageFile: File): Promise<{ analysisResult: AnalysisResult, futureSignals: FutureSignal[] }> {
  try {
    const imagePart = await fileToGenerativePart(imageFile);
    
    const prompt = `
      You are a world-class trading analyst specializing in Over-The-Counter (OTC) binary options with a 1-minute expiry. Your analysis is sharp, accurate, and based on multiple layers of confirmation.

      Your task is to perform a multi-layered analysis of the provided trading chart image and provide a definitive trading signal.

      **ANALYSIS PROTOCOL:**

      **Step 1: Identify Last Candle Time.**
      CRITICAL: First, carefully examine the chart image and identify the timestamp of the most recent, fully-formed candle. ALL future signal times you provide MUST be calculated based on this identified chart time. Do NOT use the current device time. State this time in your reasoning.

      **Step 2: Market Structure Analysis.**
      Analyze the overall trend (uptrend, downtrend, consolidation). Identify key support and resistance levels, recent swing highs and lows, and any visible channel or range the price is respecting.

      **Step 3: Geometric & Drawing Analysis.**
      Scrutinize the chart for any visible drawings or geometric patterns. You are looking for evidence of tools such as: ${DRAWING_TOOLS_LIST.join(", ")}. Analyze how the current price is interacting with these drawings. For example, is it bouncing off a trend line? Rejecting a Fibonacci level? Breaking out of a channel? This is a critical step.

      **Step 4: Price Action & Candlestick Analysis.**
      Scrutinize the last 5-10 candles. Identify specific, powerful patterns (e.g., bullish/bearish engulfing, pin bars, dojis, morning/evening star formations). Note the momentum and size of the recent candles in the context of the drawings identified in Step 3.

      **Step 5: Synthesize & Signal.**
      Based on the confluence of your market structure, geometric drawings, and price action analysis, determine the most probable direction for the next 1 minute.
      - Provide a single, immediate trading signal (CALL or PUT).
      - Provide a high-precision confidence score (e.g., 94.7%).
      - Provide a detailed reasoning that synthesizes your findings from steps 1-4. Explain WHY you are making this call, referencing the chart time, market structure, specific drawings, and candlestick patterns.

      **Step 6: Future Projections.**
      Based on your complete analysis, project 4-5 potential future signals at approximately 3-minute intervals, starting from the identified chart time. For each, provide the time, direction, confidence, expiry, and a brief justification based on your analysis.

      **OUTPUT:**
      Provide your complete analysis in the required JSON format ONLY. Do not include markdown or any text outside the JSON structure.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: { parts: [imagePart, { text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysisResult: {
              type: Type.OBJECT,
              properties: {
                signal: { type: Type.STRING, description: "The immediate trading signal, either 'CALL' or 'PUT'." },
                confidence: { type: Type.NUMBER, description: "Confidence level of the signal from 0 to 100." },
                reasoning: { type: Type.STRING, description: "Detailed reasoning for the signal, referencing market structure and price action." }
              },
              required: ["signal", "confidence", "reasoning"]
            },
            futureSignals: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  time: { type: Type.STRING, description: "Absolute time for the potential future signal (e.g., '10:21') based on chart time." },
                  direction: { type: Type.STRING, description: "The future signal direction, 'CALL' or 'PUT'." },
                  confidence: { type: Type.NUMBER, description: "Confidence level of the future signal from 0 to 100." },
                  expiry: { type: Type.STRING, description: "Suggested expiry time for the trade (e.g., '1 minute')." },
                  reasoning: { type: Type.STRING, description: "Brief reasoning for the future signal." }
                },
                required: ["time", "direction", "confidence", "expiry", "reasoning"]
              }
            }
          },
          required: ["analysisResult", "futureSignals"]
        },
      },
    });

    const jsonText = response.text.trim();
    const parsed = JSON.parse(jsonText);
    
    if (!parsed.analysisResult || !parsed.futureSignals) {
        throw new Error("Invalid response structure from AI.");
    }

    return parsed;

  } catch (error) {
    console.error("Error analyzing chart with Gemini API:", error);
    if (error instanceof Error) {
        throw new Error(`AI analysis failed: ${error.message}`);
    }
    throw new Error("An unknown error occurred during AI analysis.");
  }
}