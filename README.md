# https-github.com-GOKUL-cap-ai-treasury

Welcome to the **GrantFlow & AI Treasury Landing Page** workspace! This is a modern, premium landing page designed for grant discovery, management, and AI-driven treasury tracking.

## 🚀 Features
* **AI Smart Discovery**: Recommendation algorithm suggesting matches from thousands of public/private funds.
* **Database Integrations**: Connected to Supabase backend for lead bookings and newsletter subscriptions.
* **Credentials Manager**: Configured to load variables securely via VITE environments.
* **Premium Theme**: Dark mode styled using Framer Motion animations and custom glassmorphism.
* **Production Security**: Includes custom headers (CSP, HSTS, X-Frame-Options, X-Content-Type-Options) pre-configured for Netlify deployments.

## 📦 Tech Stack
* Core: **React** (v18) + **Vite** (v5) + **TypeScript**
* CSS: **Tailwind CSS** (v3) + **PostCSS**
* Database & Auth: **Supabase SDK**
* Animations: **Framer Motion**

## ⚙️ Setup Instructions
1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Create your `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
3. Configure your Supabase keys inside the `.env` file:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
4. Start the local server:
   ```bash
   npm run dev
   ```