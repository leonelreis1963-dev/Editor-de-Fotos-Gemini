import { GoogleGenAI, Modality } from "@google/genai";

export async function editImage(prompt: string, imageBase64: string, mimeType: string): Promise<string> {
  const API_KEY = process.env.API_KEY;

  if (!API_KEY) {
    throw new Error("A variável de ambiente API_KEY não está definida ou não está acessível.");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });

  try {
    const imagePart = {
      inlineData: {
        data: imageBase64,
        mimeType: mimeType,
      },
    };

    const textPart = {
      text: prompt,
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [imagePart, textPart] },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }

    throw new Error("Nenhuma imagem foi retornada pela API.");

  } catch (error) {
    console.error("Erro na API Gemini:", error);
    if (error instanceof Error) {
        throw new Error(`Erro ao comunicar com a API Gemini: ${error.message}`);
    }
    throw new Error("Um erro desconhecido ocorreu ao chamar a API Gemini.");
  }
}
