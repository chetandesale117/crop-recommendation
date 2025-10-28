import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SoilNutrients {
  nitrogen: string;
  phosphorus: string;
  potassium: string;
  ph_level: string;
}

interface SoilMoistureResult {
  moisture_level: string;
  confidence: number;
  description: string;
  irrigation_recommendation: string;
  weather_context: string;
  tips: string[];
  nutrients: SoilNutrients;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { image, weatherData, language = 'en' } = await req.json();
    console.log('Received soil moisture detection request');

    if (!image) {
      throw new Error('No image provided');
    }

    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');
    if (!lovableApiKey) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // Build weather context if available
    let weatherContext = '';
    if (weatherData) {
      weatherContext = `Current weather conditions:
- Temperature: ${weatherData.temperature}°C
- Humidity: ${weatherData.humidity}%
- Recent rainfall: ${weatherData.description}
- Wind speed: ${weatherData.windSpeed} m/s`;
    }

    const languageName = language === 'en' ? 'English' : language === 'hi' ? 'Hindi' : language === 'mr' ? 'Marathi' : language === 'ta' ? 'Tamil' : language === 'te' ? 'Telugu' : language === 'gu' ? 'Gujarati' : 'English';

    const systemPrompt = `You are an expert agricultural AI assistant specializing in soil analysis. 
Analyze the provided soil image and provide comprehensive soil health information.

Analyze and provide:
1. MOISTURE LEVEL: Classify as "Dry", "Moist", or "Wet" based on visual appearance
2. SOIL NUTRIENTS: Estimate levels based on soil color, texture, and appearance:
   - Nitrogen (N): Estimate as "Low", "Medium", or "High" (dark soil = higher N)
   - Phosphorus (P): Estimate as "Low", "Medium", or "High" 
   - Potassium (K): Estimate as "Low", "Medium", or "High"
   - pH Level: Estimate range like "6.0-7.0" (Neutral), "5.0-6.0" (Acidic), or "7.0-8.0" (Alkaline)

Consider:
1. Soil color (dark = organic matter/nitrogen, reddish = iron/acidic)
2. Texture and structure
3. Visual moisture indicators
4. Current weather data if provided

IMPORTANT: Respond in ${languageName}.
Return ONLY valid JSON, no markdown formatting.`;

    const userPrompt = `Analyze this soil image for moisture content and nutrient levels.
${weatherContext ? `\n${weatherContext}\n` : ''}

Respond with JSON format:
{
  "moisture_level": "Dry|Moist|Wet",
  "confidence": 0.85,
  "description": "...",
  "irrigation_recommendation": "...",
  "weather_context": "...",
  "tips": ["...", "...", "..."],
  "nutrients": {
    "nitrogen": "Low|Medium|High",
    "phosphorus": "Low|Medium|High",
    "potassium": "Low|Medium|High",
    "ph_level": "5.5-6.5"
  }
}`;

    console.log('Calling Lovable AI for soil moisture analysis...');

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: [
              { type: 'text', text: userPrompt },
              { type: 'image_url', image_url: { url: image } }
            ]
          }
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Lovable AI error:', response.status, errorText);
      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('Received response from Lovable AI');

    let resultText = data.choices[0].message.content;
    
    // Clean markdown formatting if present
    resultText = resultText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    const result: SoilMoistureResult = JSON.parse(resultText);

    console.log('Successfully parsed soil moisture results');

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in detect-soil-moisture function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
