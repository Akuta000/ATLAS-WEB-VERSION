import { GoogleGenAI, Type } from "@google/genai";

const getApiKey = () => {
  const apiKey = (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) || 
                 (import.meta as any).env?.VITE_GEMINI_API_KEY || 
                 '';
                 
  if (apiKey === 'undefined' || apiKey === '"undefined"' || apiKey === 'null' || !apiKey) {
    return '';
  }
  return apiKey;
};

const ai = new GoogleGenAI({ apiKey: getApiKey() });

export async function validateBooking(params: {
  currentTime: string;
  roomName: string;
  userRole: string;
  scheduleInfo?: string;
  roomSchedule?: string;
  queueSize: number;
}) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `
        You are the ATLAS room booking validator for Bicol University Polangui.
        
        Current Time: ${params.currentTime}
        Room: ${params.roomName}
        User Role: ${params.userRole}
        Scheduled Class: ${params.scheduleInfo || 'None'}
        Room Schedule: ${params.roomSchedule || 'None'}
        Queue Size: ${params.queueSize}
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["approved", "reason", "priority", "suggestedRooms"],
          properties: {
            approved: { type: Type.BOOLEAN },
            reason: { type: Type.STRING },
            priority: { type: Type.BOOLEAN },
            suggestedRooms: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });

    const text = response.text;
    if (!text || text.trim() === 'undefined' || text.trim() === 'null') {
      throw new Error(`Invalid text response from Gemini: ${text}`);
    }

    // Since we used responseSchema and responseMimeType, text should be valid JSON
    try {
      return JSON.parse(text);
    } catch (parseError) {
      console.error("JSON Parse Error on Gemini response:", text);
      throw parseError;
    }
  } catch (error) {
    console.error("AI Validation Error:", error);
    return { 
      approved: true, 
      reason: "Bypassed AI validation due to error.", 
      priority: false, 
      suggestedRooms: [] 
    };
  }
}
