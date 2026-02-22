# 🎯 Job Pulse — AI-Powered Job Hunting Assistant

**Job Pulse** is a smart, real-time job monitoring web app that uses **Google Gemini AI** with **Google Search grounding** to scan the entire internet for job postings that match your exact criteria. It acts as a **strict notification gatekeeper** — only alerting you when a job is a 100% match.

> 🚀 *Stop scrolling job boards. Let AI find the perfect match for you.*

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🤖 **AI-Powered Search** | Uses Gemini 2.0 Flash with Google Search grounding to find jobs across the web |
| 🎯 **Strict Filtering** | Only notifies you for perfect matches — filters by work type, experience, and job type |
| 🌐 **Multi-Platform Scanning** | Scans LinkedIn, Unstop, Wellfound, Glassdoor, Indeed, Naukri, Internshala, and more |
| 🔔 **Browser Notifications** | Real-time push notifications for matched jobs with one-tap apply |
| 📊 **Live Dashboard** | See all matched jobs, active monitors, and scanning status at a glance |
| ⚡ **Auto-Scan** | Automatically scans every 5 minutes in the background |
| 🛡️ **Deduplication** | Smart deduplication ensures you never see the same job twice |
| 🎨 **Premium Dark UI** | Sleek, modern Android-inspired design with Poppins typography |

---

## 🛠️ Tech Stack

- **Frontend:** React 19 + TypeScript
- **Build Tool:** Vite 6
- **AI Engine:** Google Gemini 2.0 Flash (`@google/genai`)
- **Styling:** Tailwind CSS + Custom CSS
- **Font:** [Poppins](https://fonts.google.com/specimen/Poppins) (Google Fonts)
- **State:** React Hooks + LocalStorage persistence

---

## 📁 Project Structure

```
Job_Pulse/
├── App.tsx                    # Main app with scanning logic & state management
├── index.tsx                  # React entry point
├── index.html                 # HTML shell with Tailwind CDN & custom styles
├── types.ts                   # TypeScript interfaces (JobMonitor, JobPosting, etc.)
├── vite.config.ts             # Vite config with env variable injection
├── tsconfig.json              # TypeScript configuration
├── package.json               # Dependencies & scripts
│
├── components/
│   ├── Dashboard.tsx           # Main dashboard with job cards & scan status
│   ├── MonitorsList.tsx        # Create & manage job monitors
│   ├── NavigationBar.tsx       # Bottom navigation bar
│   ├── NotificationsView.tsx   # Notification history & management
│   ├── Onboarding.tsx          # 3-step onboarding wizard
│   └── SettingsView.tsx        # App settings & controls
│
└── services/
    └── geminiService.ts        # Gemini AI integration with Google Search grounding
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **npm** v9 or higher
- A **Google Gemini API Key** ([Get one here](https://aistudio.google.com/apikey))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/areen1608/Job-Pulse-.git
   cd Job-Pulse-
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up your API key**

   Create a `.env.local` file in the root directory:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

4. **Start the dev server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   ```
   http://localhost:3000
   ```

---

## 📖 How It Works

### 1. Onboarding (3 Steps)
- **Step 1:** Enter your target role keywords (e.g., "React Native Engineer")
- **Step 2:** Set strict filters — Work Mode (Remote/Hybrid/On-site), Job Type (Full-time/Internship/Contract), Experience Level
- **Step 3:** Enable Internet-Wide Search and optionally add specific company career page URLs

### 2. AI-Powered Scanning
- Gemini AI constructs a search query based on your criteria
- Uses **Google Search grounding** to find real, fresh job postings from across the web
- Each result is **strictly verified** against ALL your filters before being shown

### 3. Smart Notifications
- Browser push notifications for every perfect match
- Each notification includes: Job title, company, match proof (e.g., "Remote • Entry • Posted 5m ago")
- One-tap to open the job posting and apply

### 4. Continuous Monitoring
- Auto-scans every **5 minutes** while the app is open
- Deduplicates results based on URL and title+company
- Keeps up to 50 most recent matched jobs

---

## ⚙️ Configuration

| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Your Google Gemini API key | ✅ Yes |

The API key is injected at build time via Vite's `define` option — it never needs the `VITE_` prefix.

---

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server on port 3000 |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |

---

## 🔒 Security Notes

- `.env.local` is gitignored by default — your API key stays private
- The API key is embedded in the client bundle at build time — **do not deploy production builds with a sensitive key**
- For production, consider using a backend proxy for API calls

---

## 🎨 Design Philosophy

Job Pulse uses a **premium dark theme** inspired by modern Android apps:

- **Background:** `#121212` (Material Dark)
- **Accent:** `#F5F5DC` (Warm Beige)
- **Typography:** Poppins (clean, modern, highly readable)
- **Animations:** Smooth fade-ins, slide transitions, and pulse indicators

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👤 Author

**Areen** — [@areen1608](https://github.com/areen1608)

---

<p align="center">
  Built with ❤️ and powered by Google Gemini AI
</p>
