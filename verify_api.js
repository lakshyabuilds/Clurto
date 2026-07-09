const axios = require('axios');

async function testPipeline() {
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
    const response = await axios.post("http://localhost:3000/api/nvidia", payload);
    console.log("\nSuccess response received from Nvidia NIM proxy:");
    console.log(JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error("API test failed:", error.response?.data || error.message);
  }
}

testPipeline();
