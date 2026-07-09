const axios = require('axios');
require('dotenv').config({ path: __dirname + '/.env' });

async function testPipeline() {
  // Read token from environment variable or local test key fallback
  const token = process.env.NVIDIA_API_KEY || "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";
  
  console.log("Testing Clurto Express Proxy on http://localhost:3000...");
  try {
    const payload = {
      model: "mistralai/mistral-large-3-675b-instruct-2512",
      messages: [
        { role: "user", content: "Identify Clurto. Output in 1 sentence." }
      ],
      max_tokens: 50,
      temperature: 0.1
    };

    console.log("Sending POST request to /api/nvidia...");
    const response = await axios.post("http://localhost:3000/api/nvidia", payload, {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });
    console.log("\nSuccess response received from Nvidia NIM proxy:");
    console.log(JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error("API test failed:", error.response?.data || error.message);
  }
}

testPipeline();
