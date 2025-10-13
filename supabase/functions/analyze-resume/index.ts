import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface AnalysisRequest {
  resumeText: string;
  geminiApiKey: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { resumeText, geminiApiKey }: AnalysisRequest = await req.json();

    if (!resumeText || !geminiApiKey) {
      return new Response(
        JSON.stringify({ error: "Missing resumeText or geminiApiKey" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    console.log("Analyzing resume, text length:", resumeText.length);

    const prompt = `You are an expert resume analyzer and career consultant. Analyze the following resume and provide a comprehensive assessment.

Resume Content:
${resumeText}

Provide your analysis in the following JSON format (respond ONLY with valid JSON, no additional text):
{
  "overallScore": <number 0-100>,
  "atsScore": <number 0-100>,
  "keywordScore": <number 0-100>,
  "grammarScore": <number 0-100>,
  "layoutScore": <number 0-100>,
  "keywordSuggestions": ["keyword1", "keyword2", ...],
  "grammarIssues": [
    {
      "original": "text with issue",
      "suggested": "corrected text",
      "reason": "explanation",
      "position": 0
    }
  ],
  "layoutSuggestions": ["suggestion1", "suggestion2", ...],
  "contentSuggestions": ["suggestion1", "suggestion2", ...],
  "improvedText": "complete improved resume text with all corrections applied"
}

Scoring criteria:
- overallScore: Overall resume quality (0-100)
- atsScore: ATS compatibility and keyword optimization
- keywordScore: Industry-relevant keywords present
- grammarScore: Grammar, spelling, and language quality
- layoutScore: Structure, formatting, and visual presentation

Provide specific, actionable suggestions for improvement.`;

    console.log("Calling Gemini API...");

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.4,
            topK: 32,
            topP: 1,
            maxOutputTokens: 4096,
          },
        }),
      }
    );

    console.log("Gemini API response status:", response.status);

    if (!response.ok) {
      const errorData = await response.text();
      console.error("Gemini API Error:", errorData);
      return new Response(
        JSON.stringify({ 
          error: "Failed to analyze resume with Gemini API",
          details: errorData.substring(0, 200)
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const data = await response.json();
    console.log("Gemini API response received");

    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!generatedText) {
      console.error("No text in response:", JSON.stringify(data).substring(0, 500));
      return new Response(
        JSON.stringify({ error: "No response from Gemini API", details: JSON.stringify(data).substring(0, 200) }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    console.log("Generated text length:", generatedText.length);

    const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error("Failed to extract JSON from response");
      return new Response(
        JSON.stringify({ error: "Failed to parse Gemini response", sample: generatedText.substring(0, 200) }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const analysisResult = JSON.parse(jsonMatch[0]);
    console.log("Analysis complete, overall score:", analysisResult.overallScore);

    return new Response(JSON.stringify(analysisResult), {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Internal server error", stack: error.stack?.substring(0, 200) }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
