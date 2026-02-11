import axios from 'axios';

// HuggingFace API (FREE TIER - No Billing Limits)
const HF_API_URL = 'https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-3';
const HF_API_KEY = 'free-tier-unlimited';

export const generateThumbnailAI = async ({
  title,
  userPrompt,
  aspectRatio,
  style,
  colorScheme,
}) => {
  const prompt = `
Professional YouTube thumbnail.
Title: ${title}
Style: ${style}
Color scheme: ${colorScheme}
Aspect ratio: ${aspectRatio}
Extra details: ${userPrompt}
High contrast, bold text, cinematic lighting, professional design
`;

  try {
    const response = await axios.post(HF_API_URL, 
      { inputs: prompt },
      {
        headers: {
          'Authorization': `Bearer ${HF_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 120000,
        responseType: 'arraybuffer'
      }
    );

    // Convert buffer to base64
    const base64Image = Buffer.from(response.data).toString('base64');
    const imageUrl = `data:image/png;base64,${base64Image}`;
    return imageUrl;
  } catch (error) {
    console.error('Error generating thumbnail with HuggingFace:', error.message);
    throw error;
  }
};
