
import { GoogleGenAI, Type } from '@google/genai';
import { Store, Platform, ContentType } from '../types';

if (!process.env.API_KEY) {
  console.warn("API_KEY environment variable not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

interface GenerateCaptionParams {
  store: Store;
  platform: Platform;
  contentType: ContentType;
  tone: string;
  cta: string;
  keyword: string;
}

interface GeneratedContent {
  caption: string;
  hashtags: string[];
}

export const generateCaptionAndHashtags = async ({
  store,
  platform,
  contentType,
  tone,
  cta,
  keyword,
}: GenerateCaptionParams): Promise<GeneratedContent> => {
    if (!process.env.API_KEY) {
      throw new Error("Gemini API key is not configured.");
    }

  const prompt = `
    Anda adalah seorang copywriter media sosial profesional untuk brand fashion di Indonesia.
    Buat caption dan hashtags untuk brand "${store.name}".
    
    Detail Postingan:
    - Platform: ${platform}
    - Jenis Konten: ${contentType}
    - Tone: ${tone}
    - Call to Action (CTA) Utama: "${cta}"
    - Keyword Utama: "${keyword}"
    
    Instruksi Caption:
    1. Buat 1 hook (kalimat pembuka) yang singkat dan menarik perhatian.
    2. Tulis 2 kalimat inti yang menjelaskan manfaat atau keunikan produk/brand terkait keyword.
    3. Akhiri dengan CTA yang jelas sesuai yang diberikan.
    4. Gaya bahasa harus casual dan cocok untuk audiens Indonesia.
    5. Total panjang caption tidak lebih dari 70 kata.

    Instruksi Hashtags:
    1. Hasilkan 5 hingga 8 hashtag yang relevan.
    2. Campurkan hashtag umum dan spesifik.
    
    Format output harus dalam bentuk JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            caption: {
              type: Type.STRING,
              description: "Teks caption yang dihasilkan untuk postingan media sosial.",
            },
            hashtags: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING,
              },
              description: "Daftar hashtag yang relevan untuk postingan.",
            },
          },
          required: ["caption", "hashtags"],
        },
      },
    });

    const jsonString = response.text.trim();
    const parsedJson = JSON.parse(jsonString);
    return parsedJson as GeneratedContent;
  } catch (error) {
    console.error("Error generating content with Gemini:", error);
    throw new Error("Gagal menghasilkan konten. Silakan coba lagi.");
  }
};
