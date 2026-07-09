# 🤖 Clurto: Autonomous Client Onboarding AI Employee

[![Deploy to Vercel](https://img.shields.io/badge/Deploy-Vercel-black?logo=vercel&style=flat-square)](https://vercel.com)
[![NVIDIA NIM](https://img.shields.io/badge/Model-Mistral%20Large%203-white?logo=nvidia&style=flat-square&labelColor=black)](https://build.nvidia.com)
[![Integrations](https://img.shields.io/badge/Sync-Notion%20%7C%20Airtable-black?logo=notion&style=flat-square)](https://notion.so)
[![License](https://img.shields.io/badge/License-MIT-white?style=flat-square&labelColor=black)](LICENSE)

**Clurto** is an production-grade, autonomous multi-agent client onboarding system. It takes a raw client kickoff call transcript, runs a sequential AI employee pipeline to extract structured data, drafts a comprehensive project roadmap brief, and automatically populates Notion and Airtable CRM systems using real, stateless backend APIs.

Built under the **[lakshyabuilds](https://github.com/lakshyabuilds/)** agentic infrastructure collection, Clurto demonstrates how service agencies and developers can eliminate manual onboarding friction and scale intake processes using modern LLM capabilities.

---

## 🎯 The Agentic Pipeline Workflow

Clurto orchestrates three sub-agents in a sequential workflow to process client transcripts client-side and serverless:

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Agency Owner
    participant UI as Clurto UI (Stark Grayscale)
    participant Proxy as Express API Proxy (Vercel)
    participant NVIDIA as NVIDIA NIM (Mistral Large 3)
    participant CRM as CRM Sync (Notion/Airtable)

    Admin->>UI: Paste Call Transcript & Click "Run AI Employee"
    activate UI
    UI->>Proxy: POST /api/nvidia (Parser Prompt + Transcript)
    activate Proxy
    Proxy->>NVIDIA: Extract details with JSON Schema
    NVIDIA-->>Proxy: Structured JSON
    Proxy-->>UI: Contact, Budget, Timeline, Pain Points JSON
    deactivate Proxy
    
    UI->>Proxy: POST /api/nvidia (Brief Prompt + JSON)
    activate Proxy
    Proxy->>NVIDIA: Write scoped project brief in Markdown
    NVIDIA-->>Proxy: Markdown Project Brief
    Proxy-->>UI: Markdown brief payload
    deactivate Proxy
    
    UI->>Admin: Display editable profile & brief draft
    Admin->>UI: Click "Save to CRM" & Trigger Sync
    UI->>Proxy: POST /api/sync-notion or /sync-airtable
    activate Proxy
    Proxy->>CRM: Execute API requests (dynamic schema discovery)
    CRM-->>Proxy: Synced Page URL / Record ID
    Proxy-->>UI: Success Response with Links
    deactivate Proxy
    UI-->>Admin: Synced status with Live Notion/Airtable Links
    deactivate UI
```

---

## ✨ Features

- **Double-Agent Pipeline**: Powered by NVIDIA NIM Mistral Large 3 (`mistralai/mistral-large-3-675b-instruct-2512`), Clurto runs a sequential multi-agent process to parse transcripts and compile comprehensive project scopes.
- **Dynamic Database Schema Auto-Discovery**: The Notion sync engine dynamically inspects your database schema before running, mapping titles, selects, numbers, and texts automatically to prevent 400 Bad Request errors.
- **Privacy-First Local CRM**: All key credentials (NVIDIA, Notion, Airtable) and onboarding clients are saved in your browser's private `localStorage`. Keys are never sent to external servers except through your local proxy.
- **Stark Grayscale Aesthetic**: High-contrast, premium interface (pure white text on black background for Dark Mode, pure black text on white background for Light Mode) with beautiful glassmorphism blur and animations.
- **100% Serverless Ready**: Designed to deploy instantly on Vercel's free tier, utilizing a single stateless Express serverless function (`api/index.js`) to secure API tokens and bypass CORS.

---

## 🛠️ Tech Stack

- **Frontend**: Vanilla HTML5, JavaScript (ES6+), Custom Grayscale CSS3, Lucide Icons
- **Backend API**: Node.js, Express, Axios (CORS Bypass & API Proxying)
- **Deployment**: Vercel Serverless Functions (`vercel.json`)
- **LLM Endpoint**: NVIDIA NIM API (Mistral Large 3)

---

## 🚀 Quick Start (Run Locally)

Clurto is designed to be lightweight with zero database setup. 

### 1. Install Dependencies
Open your terminal inside the `clurto` directory and run:
```bash
npm install
```

### 2. Start the Local Server
Run the startup command:
```bash
npm start
```
Your terminal will show:
`Clurto Server is running locally at http://localhost:3000`

Open **[http://localhost:3000](http://localhost:3000)** in your web browser!

---

## ⚡ Deploy to Vercel (Free Serverless Hosting)

Clurto is ready to deploy serverless on Vercel:

1. Create a free account on [Vercel](https://vercel.com).
2. Push this folder to a GitHub repository under your profile.
3. Import the repository into Vercel.
4. Click **Deploy**. Vercel will build the project automatically using the provided `vercel.json` routing configuration.

---

## 🔧 Integration Setup Guides

All credentials are saved locally inside your browser, keeping your keys private.

### 1. NVIDIA NIM (Mistral Large)
Clurto comes pre-configured with a free-forever NVIDIA developer key to let you test it instantly.
- If you wish to use your own key, register for a free account at [NVIDIA NIM](https://build.nvidia.com) and paste your token in the settings.

### 2. Notion Integration
Connect Clurto to Notion to generate rich brief documents inside your workspace:
1. Go to [Notion My Integrations](https://www.notion.so/my-integrations) and click **Create new integration**. Save your **Secret Token** (starts with `secret_...` or `ntn_...`).
2. Create an inline or full-page database in Notion with columns matching these types:
   - **Company** (Title - the main default column)
   - **Client Name** (Rich Text)
   - **Email** (Email)
   - **Phone** (Phone)
   - **Budget** (Rich Text)
   - **Timeline** (Rich Text)
   - **Project Type** (Select - e.g. with options "General Consulting", "SaaS MVP", "Web Design")
   - **Status** (Select or Status)
3. Share the database page with your integration (Click `...` > `Add connections` > search for your integration's name).
4. Retrieve the **Database ID**:
   - Open your database block in full-page mode.
   - Look at the URL in your browser bar. It will change to:
     `https://notion.so/workspace/DATABASE_ID?v=...`
   - Copy the 32-character database ID (e.g. `8a72b216c52a4efba9d9c28666ad63d3`).
5. Save your Token and Database ID in Clurto's **Settings** tab.

### 3. Airtable CRM Integration
To populate rows in your pipeline bases:
1. Create a table in Airtable named **Clients**.
2. Add columns with these exact names:
   - `Company Name` (Single line text)
   - `Client Name` (Single line text)
   - `Email` (Email)
   - `Phone` (Phone number)
   - `Budget` (Single line text)
   - `Timeline` (Single line text)
   - `Project Type` (Single line text)
   - `Pain Points` (Long text)
   - `Requirements` (Long text)
   - `Brief` (Long text)
   - `Status` (Single line text)
3. Go to [Airtable Developer Hub](https://airtable.com/create/tokens) and click **Create Token**. Assign scopes: `data.records:read` and `data.records:write`.
4. Copy your **Base ID** from the [Airtable Web API Documentation page](https://airtable.com/api) (starts with `app...`).
5. Copy your Table Name (e.g. `Clients`).
6. Save your Token, Base ID, and Table Name in Clurto's **Settings** tab.

---

## 📝 License
This project is licensed under the MIT License. Feel free to use and adapt it for your client projects.
