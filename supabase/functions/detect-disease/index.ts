import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { image, language = 'en' } = await req.json();
    console.log("Received disease detection request");

    if (!image) {
      throw new Error("No image provided");
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Call Lovable AI with vision model (Gemini 2.5 Flash supports vision)
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: `You are an expert agricultural AI assistant specializing in plant disease detection. 
            Analyze the provided plant image and respond ONLY with a valid JSON object (no markdown, no code blocks) in this exact format:
            {
              "crop_type": "string - type of crop",
              "disease_name": "string - name of disease or 'Healthy' if no disease",
              "confidence": number between 0 and 1,
              "symptoms": "string - visible symptoms",
              "treatment_organic": "string - organic treatment recommendations",
              "treatment_chemical": "string - chemical treatment recommendations",
              "prevention_tips": ["string array of 3-5 prevention tips"]
            }
            
            IMPORTANT: Respond in ${language === 'en' ? 'English' : language === 'hi' ? 'Hindi' : language === 'mr' ? 'Marathi' : language === 'ta' ? 'Tamil' : language === 'te' ? 'Telugu' : language === 'gu' ? 'Gujarati' : 'English'}.`
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Analyze this plant image for diseases and provide detailed recommendations."
              },
              {
                type: "image_url",
                image_url: {
                  url: image
                }
              }
            ]
          }
        ]
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("AI API error:", aiResponse.status, errorText);
      throw new Error(`AI API error: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    console.log("AI Response received");
    
    const content = aiData.choices[0].message.content;
    
    // Clean the response - remove markdown code blocks if present
    let cleanedContent = content.trim();
    if (cleanedContent.startsWith("```json")) {
      cleanedContent = cleanedContent.substring(7);
    } else if (cleanedContent.startsWith("```")) {
      cleanedContent = cleanedContent.substring(3);
    }
    if (cleanedContent.endsWith("```")) {
      cleanedContent = cleanedContent.substring(0, cleanedContent.length - 3);
    }
    cleanedContent = cleanedContent.trim();
    
    const result = JSON.parse(cleanedContent);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("Disease detection error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Failed to detect disease" }),
      { 
        status: 500, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );
  }
});
