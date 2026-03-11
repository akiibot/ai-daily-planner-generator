import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { prompt, theme } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const apiKey = process.env.HUGGINGFACE_API_KEY;
    
    if (!apiKey) {
      console.warn("No HUGGINGFACE_API_KEY found, returning placeholder.");
      await new Promise(r => setTimeout(r, 500));
      return NextResponse.json({ 
        imageUrl: `https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=1200&auto=format&fit=crop`,
        warning: "No API key set. Showing placeholder."
      });
    }

    // Enhance prompt for decorative planner art
    const enhancedPrompt = `${prompt}, ${theme} style, beautiful watercolor decorative border frame, high quality illustration, seamless edges, soft pastel colors, white clean center area, artistic elegant design`;

    // HuggingFace router API (new endpoint format)
    const model = "black-forest-labs/FLUX.1-schnell";
    const apiUrl = `https://router.huggingface.co/hf-inference/models/${model}`;

    console.log(`Generating image with ${model}...`);
    console.log(`Prompt: ${enhancedPrompt.slice(0, 100)}...`);

    const response = await fetch(apiUrl, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "x-use-cache": "false",
      },
      method: "POST",
      body: JSON.stringify({ 
        inputs: enhancedPrompt,
        parameters: {
          negative_prompt: "text, words, letters, ugly, blurry, dark, cluttered",
          seed: Math.floor(Math.random() * 1000000),
        }
      }),
    });

    console.log(`HuggingFace response: ${response.status}`);

    if (response.status === 503) {
      return NextResponse.json({ 
        error: 'AI model is currently loading. Please try again in ~30 seconds.' 
      }, { status: 503 });
    }

    if (!response.ok) {
      const errorText = await response.text().catch(() => response.statusText);
      console.error(`HuggingFace error: ${response.status} ${errorText}`);
      return NextResponse.json({ 
        error: `AI generation failed (${response.status}). Please try again.`
      }, { status: response.status });
    }

    // Verify we got an image
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("image")) {
      const text = await response.text();
      console.error("Unexpected response:", text.slice(0, 200));
      return NextResponse.json({ error: 'Unexpected response from AI model' }, { status: 500 });
    }

    // Convert to base64
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const mimeType = contentType.includes("png") ? "image/png" : "image/jpeg";
    const base64Image = `data:${mimeType};base64,${buffer.toString('base64')}`;
    
    console.log(`Image generated successfully (${buffer.length} bytes)`);
    return NextResponse.json({ imageUrl: base64Image });

  } catch (error: any) {
    console.error("Error generating art:", error);
    return NextResponse.json({ error: error.message || 'Failed to generate art' }, { status: 500 });
  }
}
