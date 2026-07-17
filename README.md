# Weather Intelligence App

A professional, high-fidelity Weather Intelligence Platform built using **React 19**, **Vite**, **TypeScript**, and **Tailwind CSS**. The application parses real-time geo-coordinates and high-resolution atmospheric telemetry to deliver dynamic, decision-support planning recommendations alongside rich historical-trend visualizers.

---

## 🚀 Core Architectural Features

1. **Precision Geolocation Engine**: Resolves user queries using the unauthenticated, public Open-Meteo Geocoding API (`https://geocoding-api.open-meteo.com/v1/search`) to translate query strings into high-precision Latitude, Longitude, Elevation, and Timezone mappings.
2. **Atmospheric Forecast Pipeline**: Uses the Open-Meteo Forecast API (`https://api.open-meteo.com/v1/forecast`) to fetch live current telemetry and a comprehensive 7-day weather code, temperature, and precipitation dataset.
3. **Double-Line Metric Analytics**: Built with **Recharts** to render dynamic, interactive temperature trends, daily variations, and precipitation tooltips.
4. **Bento Recommendation Hub**: Employs a custom rule-based analytics engine to generate actionable recommendations tailored to four professional vectors:
   - **Operations & Facilities**: Outlines electrical grid safety, cooling pauses, and scheduling pivots.
   - **Transit & Logistics**: Forewarns of wet commutes, visibility restrictions, or winter transit gear needs.
   - **Apparel & Protective Gear**: Advises on clothing layers, insulation, and waterproof gear.
   - **Recreation & Leisure**: Rates the suitability index for outdoor recreation and schedules alternatives.
5. **Robust Exception Catching**: Catches query errors and network failures gracefully, rendering descriptive user notifications instead of throwing runtime crashes.
6. **Polished Micro-Animations**: Built using **Motion** for staggered list cards, sliding panels, and hover-triggered state transitions.

---

## 🛠️ Technology Stack

- **Framework**: React 19 + Vite + TypeScript (ESNext compiling target)
- **Styling**: Tailwind CSS v4 (incorporating modern Google Fonts: *Inter*, *Space Grotesk*, *JetBrains Mono*)
- **Visualization**: Recharts (with custom premium SVG Tooltips)
- **Animations**: Motion (`motion/react`)
- **Iconography**: Lucide React (statically and dynamically mapped to WMO Weather Codes)

---

## 📦 Local Setup Instructions

Ensure you have **Node.js 18+** installed:

1. Clone or download the zipped workspace package.
2. Run `npm install` to load all project dependencies.
3. Start the local development server:
   ```bash
   npm run dev
   ```
4. Build the application for production (compiles static assets inside the `/dist` directory):
   ```bash
   npm run build
   ```

---

## ☁️ Deployment Instructions

Follow these step-by-step guidelines to deploy this application from **Google AI Studio** directly to **GitHub** and host it for free on **Cloudflare Pages**.

### Step 1: Exporting from Google AI Studio to GitHub
1. Open the **Settings** menu inside the Google AI Studio Build UI.
2. Click **Export to ZIP** to download the complete, clean source code of your Weather Intelligence App, or connect your account directly to **GitHub**.
3. If using ZIP:
   - Extract the ZIP archive into a local folder on your computer.
   - Open your terminal, navigate to the folder, and initialize a Git repository:
     ```bash
     git init
     ```
   - Stage and commit all files:
     ```bash
     git add .
     git commit -m "feat: initial commit of Weather Intelligence Platform"
     ```
4. Create a new repository on [GitHub](https://github.com/new). Keep it public or private.
5. Link your local project to GitHub and push:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/weather-intelligence-app.git
   git branch -M main
   git push -u origin main
   ```

---

### Step 2: Deploying to Cloudflare Pages
**Cloudflare Pages** is a lightning-fast, secure Jamstack hosting platform perfectly suited for Vite-powered Single Page Applications (SPAs).

1. Log in or sign up on the [Cloudflare Dashboard](https://dash.cloudflare.com/).
2. On the left navigation pane, select **Workers & Pages**.
3. Click the **Create** button and select the **Pages** tab.
4. Click **Connect to Git** and follow the prompts to authenticate Cloudflare with your GitHub account.
5. Select your newly created `weather-intelligence-app` repository from the list, then click **Begin setup**.
6. In the **Build settings** section, configure the build parameters exactly as follows:
   - **Framework preset**: `Vite` (or `None`)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
7. Click **Save and Deploy**.
8. Cloudflare Pages will clone your repo, install the dependencies, execute the Vite production build, and serve your app globally on a secure, custom `*.pages.dev` subdomain.

---

## ⚖️ Open-Meteo API Policy
This application uses the free, unauthenticated Open-Meteo APIs for non-commercial use.
- No private API keys or client secrets are exposed or required on the client side.
- For commercial queries, refer to the [Open-Meteo Licensing Page](https://open-meteo.com/).
