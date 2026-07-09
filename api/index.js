const express = require('express');
const path = require('path');
const axios = require('axios');
const app = express();

app.use(express.json());

// Serve static files when running locally
app.use(express.static(path.join(__dirname, '../public')));

// 1. NVIDIA NIM API Proxy (Mistral Large)
app.post('/api/nvidia', async (req, res) => {
  try {
    // Bring Your Own Key (BYOK) - read from request headers or environment variable
    const authHeader = req.headers['authorization'] || (process.env.NVIDIA_API_KEY ? `Bearer ${process.env.NVIDIA_API_KEY}` : null);
    
    if (!authHeader) {
      return res.status(401).json({
        error: true,
        message: "NVIDIA API Key is missing. Since this is a public/serverless instance, you must configure your own free key in the 'Settings' tab."
      });
    }

    const payload = req.body;

    const response = await axios.post(
      "https://integrate.api.nvidia.com/v1/chat/completions",
      payload,
      {
        headers: {
          "Authorization": authHeader,
          "Content-Type": "application/json",
          "Accept": "application/json"
        }
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error("NVIDIA API Error:", error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: true,
      message: error.response?.data?.message || error.response?.data?.detail || error.message
    });
  }
});

// 2. Notion API Proxy
app.post('/api/sync-notion', async (req, res) => {
  try {
    const { token, databaseId, clientData, brief } = req.body;
    if (!token || !databaseId || !clientData) {
      return res.status(400).json({ error: true, message: "Missing required parameters: token, databaseId, clientData" });
    }

    // 1. Fetch the database schema to dynamically discover column names and type matches
    let dbProperties = {};
    try {
      const dbResponse = await axios.get(
        `https://api.notion.com/v1/databases/${databaseId}`,
        {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Notion-Version": "2022-06-28"
          }
        }
      );
      dbProperties = dbResponse.data.properties || {};
    } catch (dbError) {
      console.error("Notion Database Schema Inspection failed:", dbError.response?.data || dbError.message);
      const detail = dbError.response?.data?.message || dbError.message;
      return res.status(dbError.response?.status || 400).json({
        error: true,
        message: `Notion Database access failed. Verify that: 1. Your Database ID is correct. 2. Your Integration Token is correct. 3. You have shared the database with your integration using the 'Add connections' menu. Details: ${detail}`
      });
    }

    // 2. Identify the Title field (required for page creation)
    let titleKey = null;
    for (const [key, prop] of Object.entries(dbProperties)) {
      if (prop.type === 'title') {
        titleKey = key;
        break;
      }
    }

    if (!titleKey) {
      return res.status(400).json({
        error: true,
        message: "No Title property discovered in this Notion database. Notion databases require at least one Title column."
      });
    }

    // 3. Dynamically populate properties object based on actual database columns
    const properties = {};

    // The Title property is mapped to Company Name
    properties[titleKey] = {
      "title": [{ "text": { "content": clientData.companyName || "Unknown Company" } }]
    };

    // Client Name
    if (dbProperties["Client Name"] && dbProperties["Client Name"].type === "rich_text") {
      properties["Client Name"] = {
        "rich_text": [{ "text": { "content": clientData.clientName || "" } }]
      };
    } else if (dbProperties["Name"] && titleKey !== "Name" && dbProperties["Name"].type === "rich_text") {
      properties["Name"] = {
        "rich_text": [{ "text": { "content": clientData.clientName || "" } }]
      };
    }

    // Email
    if (dbProperties["Email"] && dbProperties["Email"].type === "email") {
      properties["Email"] = {
        "email": clientData.email || null
      };
    }

    // Phone
    if (dbProperties["Phone"] && dbProperties["Phone"].type === "phone_number") {
      properties["Phone"] = {
        "phone_number": clientData.phone || null
      };
    }

    // Budget
    if (dbProperties["Budget"] && dbProperties["Budget"].type === "rich_text") {
      properties["Budget"] = {
        "rich_text": [{ "text": { "content": clientData.budget || "" } }]
      };
    } else if (dbProperties["Budget"] && dbProperties["Budget"].type === "number") {
      // Clean budget string to try and parse a number
      const parsedNum = parseFloat((clientData.budget || "").replace(/[^0-9.]/g, ""));
      if (!isNaN(parsedNum)) {
        properties["Budget"] = { "number": parsedNum };
      }
    }

    // Timeline
    if (dbProperties["Timeline"] && dbProperties["Timeline"].type === "rich_text") {
      properties["Timeline"] = {
        "rich_text": [{ "text": { "content": clientData.timeline || "" } }]
      };
    }

    // Project Type (Select or Rich Text)
    if (dbProperties["Project Type"] && dbProperties["Project Type"].type === "select") {
      const typeName = (clientData.projectType || "General Consulting").substring(0, 100);
      properties["Project Type"] = {
        "select": { "name": typeName }
      };
    } else if (dbProperties["Project Type"] && dbProperties["Project Type"].type === "rich_text") {
      properties["Project Type"] = {
        "rich_text": [{ "text": { "content": clientData.projectType || "" } }]
      };
    }

    // Status
    if (dbProperties["Status"] && dbProperties["Status"].type === "select") {
      properties["Status"] = {
        "select": { "name": "Onboarded" }
      };
    } else if (dbProperties["Status"] && dbProperties["Status"].type === "status") {
      properties["Status"] = {
        "status": { "name": "Not started" }
      };
    }

    // Helper: Parse markdown brief into Notion blocks
    const children = [
      {
        "object": "block",
        "type": "heading_2",
        "heading_2": {
          "rich_text": [{ "type": "text", "text": { "content": "Project Onboarding Brief" } }]
        }
      }
    ];

    const lines = (brief || "").split('\n');
    let currentParagraph = "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        if (currentParagraph) {
          children.push({
            "object": "block",
            "type": "paragraph",
            "paragraph": {
              "rich_text": [{ "type": "text", "text": { "content": currentParagraph.substring(0, 2000) } }]
            }
          });
          currentParagraph = "";
        }
        continue;
      }

      if (trimmed.startsWith('# ')) {
        if (currentParagraph) {
          children.push({
            "object": "block",
            "type": "paragraph",
            "paragraph": {
              "rich_text": [{ "type": "text", "text": { "content": currentParagraph.substring(0, 2000) } }]
            }
          });
          currentParagraph = "";
        }
        children.push({
          "object": "block",
          "type": "heading_1",
          "heading_1": {
            "rich_text": [{ "type": "text", "text": { "content": trimmed.replace('# ', '').substring(0, 2000) } }]
          }
        });
      } else if (trimmed.startsWith('## ')) {
        if (currentParagraph) {
          children.push({
            "object": "block",
            "type": "paragraph",
            "paragraph": {
              "rich_text": [{ "type": "text", "text": { "content": currentParagraph.substring(0, 2000) } }]
            }
          });
          currentParagraph = "";
        }
        children.push({
          "object": "block",
          "type": "heading_2",
          "heading_2": {
            "rich_text": [{ "type": "text", "text": { "content": trimmed.replace('## ', '').substring(0, 2000) } }]
          }
        });
      } else if (trimmed.startsWith('### ')) {
        if (currentParagraph) {
          children.push({
            "object": "block",
            "type": "paragraph",
            "paragraph": {
              "rich_text": [{ "type": "text", "text": { "content": currentParagraph.substring(0, 2000) } }]
            }
          });
          currentParagraph = "";
        }
        children.push({
          "object": "block",
          "type": "heading_3",
          "heading_3": {
            "rich_text": [{ "type": "text", "text": { "content": trimmed.replace('### ', '').substring(0, 2000) } }]
          }
        });
      } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        if (currentParagraph) {
          children.push({
            "object": "block",
            "type": "paragraph",
            "paragraph": {
              "rich_text": [{ "type": "text", "text": { "content": currentParagraph.substring(0, 2000) } }]
            }
          });
          currentParagraph = "";
        }
        children.push({
          "object": "block",
          "type": "bulleted_list_item",
          "bulleted_list_item": {
            "rich_text": [{ "type": "text", "text": { "content": trimmed.substring(2, 2002) } }]
          }
        });
      } else {
        currentParagraph += (currentParagraph ? " " : "") + trimmed;
      }
    }

    if (currentParagraph) {
      children.push({
        "object": "block",
        "type": "paragraph",
        "paragraph": {
          "rich_text": [{ "type": "text", "text": { "content": currentParagraph.substring(0, 2000) } }]
        }
      });
    }

    const payload = {
      parent: { database_id: databaseId },
      properties,
      children: children.slice(0, 95) // Notion supports max 100 children in single page creation
    };

    const response = await axios.post(
      "https://api.notion.com/v1/pages",
      payload,
      {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Notion-Version": "2022-06-28",
          "Content-Type": "application/json"
        }
      }
    );

    res.json({
      success: true,
      id: response.data.id,
      url: response.data.public_url || `https://notion.so/${response.data.id.replace(/-/g, '')}`
    });
  } catch (error) {
    console.error("Notion Page Creation Error:", error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: true,
      message: error.response?.data?.message || error.message
    });
  }
});

// 3. Airtable API Proxy
app.post('/api/sync-airtable', async (req, res) => {
  try {
    const { token, baseId, tableName, clientData, brief } = req.body;
    if (!token || !baseId || !tableName || !clientData) {
      return res.status(400).json({ error: true, message: "Missing required parameters: token, baseId, tableName, clientData" });
    }

    const payload = {
      records: [
        {
          fields: {
            "Company Name": clientData.companyName || "Unknown Company",
            "Client Name": clientData.clientName || "",
            "Email": clientData.email || "",
            "Phone": clientData.phone || "",
            "Budget": clientData.budget || "",
            "Timeline": clientData.timeline || "",
            "Project Type": clientData.projectType || "",
            "Pain Points": (clientData.painPoints || []).join(", "),
            "Requirements": (clientData.requirements || []).join(", "),
            "Brief": brief || "",
            "Status": "Onboarded"
          }
        }
      ]
    };

    const response = await axios.post(
      `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableName)}`,
      payload,
      {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      }
    );

    res.json({
      success: true,
      id: response.records ? response.records[0].id : response.data.records[0].id,
      url: `https://airtable.com/${baseId}`
    });
  } catch (error) {
    console.error("Airtable Sync Error:", error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: true,
      message: error.response?.data?.error?.message || error.message
    });
  }
});

// Serve frontend home page
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Run server locally
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Clurto Server is running locally at http://localhost:${PORT}`);
});

module.exports = app;
