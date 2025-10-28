import "https://deno.land/x/xhr@0.1.0/mod.ts";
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
    const { nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall, state, weatherData } = await req.json();
    
    console.log('Received crop recommendation request:', { nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall, state, weatherData });

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    // Build weather context if available
    let weatherContext = "";
    if (weatherData) {
      weatherContext = `

**Current Weather Conditions (Real-time):**
- Location: ${weatherData.location}, ${weatherData.country}
- Temperature: ${weatherData.temperature}°C (Feels like: ${weatherData.feelsLike}°C)
- Weather: ${weatherData.description}
- Humidity: ${weatherData.humidity}%
- Wind Speed: ${weatherData.windSpeed} m/s
- Cloud Coverage: ${weatherData.clouds}%
- Visibility: ${weatherData.visibility} km

**IMPORTANT:** Use this real-time weather data to provide timely planting advice and weather-based insights.`;
    }

    // Construct detailed prompt for AI
    const prompt = `You are an expert agricultural AI assistant. Based on the following soil and environmental data, provide comprehensive crop recommendations:

**Soil Nutrients:**
- Nitrogen (N): ${nitrogen} kg/ha
- Phosphorus (P): ${phosphorus} kg/ha
- Potassium (K): ${potassium} kg/ha
- pH Level: ${ph}

**Environmental Conditions:**
- Temperature: ${temperature}°C
- Humidity: ${humidity}%
- Rainfall: ${rainfall} mm
- State/Region: ${state}
${weatherContext}

Please provide:
1. Top 3-5 recommended crops with suitability ratings (High/Medium/Low) and reasoning
2. Specific fertilizer recommendations based on NPK levels
3. Weather-related insights${weatherData ? ' using the REAL-TIME weather data' : ' for the current season'}
4. ${weatherData ? 'Immediate planting window recommendations based on current weather' : ''}
5. 3-5 practical growing tips${weatherData ? ' considering current conditions' : ''}

Format your response as JSON with this structure:
{
  "recommendedCrops": [
    {
      "name": "Crop name",
      "suitability": "High/Medium/Low",
      "reason": "Why this crop is suitable based on conditions",
      "plantingAdvice": "${weatherData ? 'Current weather-based planting advice (e.g., Good time to plant, Wait for better conditions)' : 'General planting advice'}"
    }
  ],
  "fertilizers": [
    {
      "type": "Fertilizer type",
      "quantity": "Recommended quantity",
      "application": "When and how to apply"
    }
  ],
  "weatherInsights": {
    "currentConditions": "${weatherData ? 'Analysis of current weather for farming operations' : 'Seasonal weather considerations'}",
    "plantingWindow": "${weatherData ? 'Best time to plant based on current and upcoming weather' : 'General planting timeframe'}",
    "risks": "Weather-related risks to consider",
    "opportunities": "Weather-based opportunities for optimal farming"
  },
  "growingTips": [
    "Practical tip 1${weatherData ? ' based on current weather' : ''}",
    "Practical tip 2",
    "Practical tip 3"
  ]
}`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { 
            role: 'system', 
            content: 'You are an expert agricultural AI that provides crop recommendations. Always respond with valid JSON only, no additional text.' 
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'Payment required. Please add credits to your workspace.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      throw new Error('AI gateway error');
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;
    
    console.log('AI Response:', aiResponse);

    // Parse the JSON response
    let parsedResponse;
    try {
      // Remove markdown code blocks if present
      const cleanedResponse = aiResponse.replace(/```json\n?|\n?```/g, '').trim();
      parsedResponse = JSON.parse(cleanedResponse);
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      // Fallback response with new structure
      parsedResponse = {
        recommendedCrops: [
          { 
            name: "Rice", 
            suitability: "High",
            reason: "Based on your soil conditions",
            plantingAdvice: "Consider current weather conditions before planting"
          },
          { 
            name: "Wheat", 
            suitability: "Medium",
            reason: "Moderate suitability for your region",
            plantingAdvice: "Monitor weather forecasts"
          }
        ],
        fertilizers: [
          {
            type: "Balanced NPK",
            quantity: "As per soil test",
            application: "Apply before planting"
          }
        ],
        weatherInsights: {
          currentConditions: "Weather data unavailable",
          plantingWindow: "Consult local agricultural officer",
          risks: "Unable to assess without weather data",
          opportunities: "Check local weather forecasts"
        },
        growingTips: [
          "Monitor soil moisture regularly",
          "Apply organic matter to improve soil health",
          "Rotate crops for better yield"
        ]
      };
    }

    return new Response(JSON.stringify(parsedResponse), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in crop-recommend function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
