# BeyondChats Article Hub

A full-stack web application for the BeyondChats Full Stack Web Developer Intern assignment. This project scrapes articles from BeyondChats blog, stores them in a database with CRUD APIs, enhances them using Google Search + Google Gemini LLM, and displays them in a professional React frontend.

## 🌐 Live Demo

- **Frontend**: [Your Deployed URL Here]
- **Backend API**: [Your Deployed API URL Here]

---

## 📋 Table of Contents

- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Local Setup Instructions](#-local-setup-instructions)
- [Running the Project](#-running-the-project)
- [API Endpoints](#-api-endpoints)
- [Screenshots](#-screenshots)

---

## ✨ Features

### Phase 1: Backend CRUD APIs
- ✅ Puppeteer-based web scraper for BeyondChats blog
- ✅ MongoDB database storage
- ✅ Complete RESTful CRUD API for articles
- ✅ Pagination and filtering support

### Phase 2: Article Enhancement Script
- ✅ Google Custom Search API integration
- ✅ Content scraping from top search results
- ✅ Google Gemini LLM for content enhancement
- ✅ Citation/reference tracking

### Phase 3: React Frontend
- ✅ Modern, responsive UI with glassmorphism design
- ✅ Filter between Original and Enhanced articles
- ✅ Article detail view with markdown rendering
- ✅ Reference citations display for enhanced articles
- ✅ Dark mode design

---

## 🏗 Architecture

```
┌────────────────────────────────────────────────────────────────────────────┐
│                              BeyondChats Article Hub                        │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  ┌─────────────────────┐         ┌─────────────────────────────────────┐   │
│  │   React Frontend    │◄───────►│      Node.js Express Backend        │   │
│  │   (Vite + React)    │   HTTP  │                                     │   │
│  │   Port: 3000        │         │   ┌────────────────────────────┐    │   │
│  └─────────────────────┘         │   │     REST CRUD APIs         │    │   │
│                                  │   │   GET  /api/articles       │    │   │
│                                  │   │   GET  /api/articles/:id   │    │   │
│                                  │   │   POST /api/articles       │    │   │
│                                  │   │   PUT  /api/articles/:id   │    │   │
│                                  │   │   DELETE /api/articles/:id │    │   │
│                                  │   └────────────────────────────┘    │   │
│                                  │                 │                   │   │
│                                  │   Port: 5000    ▼                   │   │
│                                  └─────────────────┬───────────────────┘   │
│                                                    │                        │
│  ┌──────────────────────────────────┐              │                        │
│  │   Enhancement Script (Phase 2)   │              │                        │
│  │                                   │             │                        │
│  │  ┌───────────────────────────┐   │              ▼                        │
│  │  │ 1. Fetch original articles│──►│        ┌──────────┐                   │
│  │  │ 2. Google Search titles   │   │        │ MongoDB  │                   │
│  │  │ 3. Scrape reference sites │   │        │ Database │                   │
│  │  │ 4. Call Gemini LLM        │   │        │          │                   │
│  │  │ 5. Publish enhanced       │◄──│        └──────────┘                   │
│  │  └───────────────────────────┘   │                                       │
│  └──────────────────────────────────┘                                       │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                      External Services                                │  │
│  │  ┌─────────────┐  ┌──────────────────┐  ┌─────────────────────────┐  │  │
│  │  │ BeyondChats │  │ Google Custom    │  │    Google Gemini        │  │  │
│  │  │    Blog     │  │ Search API       │  │        API              │  │  │
│  │  └─────────────┘  └──────────────────┘  └─────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Data Flow

1. **Scraping**: Puppeteer scrapes 5 oldest articles from BeyondChats blog → Stored in MongoDB as "original" articles
2. **Enhancement**: Script fetches originals → Searches Google for related articles → Scrapes reference content → Gemini LLM enhances content → Publishes as "enhanced" articles with citations
3. **Display**: React frontend fetches articles via REST API → Displays both original and enhanced versions

---

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (with Mongoose ODM)
- **Web Scraping**: Puppeteer

### Enhancement Script
- **HTTP Client**: Axios
- **Web Scraping**: Puppeteer
- **Search**: Google Custom Search API
- **LLM**: Google Gemini API

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Custom CSS (Glassmorphism design)
- **Routing**: React Router DOM
- **Markdown**: react-markdown
- **HTTP Client**: Axios

---

## 📁 Project Structure

```
Assignment1/
├── backend/                  # Phase 1: Express API Server
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js   # MongoDB connection
│   │   ├── models/
│   │   │   └── Article.js    # Mongoose Article schema
│   │   ├── routes/
│   │   │   └── articles.js   # CRUD API routes
│   │   ├── scraper/
│   │   │   └── index.js      # Puppeteer blog scraper
│   │   └── index.js          # Express server entry
│   ├── .env                  # Environment variables
│   └── package.json
│
├── scripts/                  # Phase 2: Enhancement Script
│   ├── services/
│   │   ├── googleSearch.js   # Google Custom Search API
│   │   ├── contentScraper.js # Web content scraper
│   │   └── llmService.js     # Google Gemini integration
│   ├── enhance-articles.js   # Main enhancement script
│   ├── .env                  # API keys
│   └── package.json
│
├── frontend/                 # Phase 3: React Frontend
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   └── ArticleCard.jsx
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   └── ArticlePage.jsx
│   │   ├── styles/
│   │   │   └── index.css     # Global styles
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── README.md
└── .gitignore
```

---

## 🚀 Local Setup Instructions

### Prerequisites

- **Node.js** v18 or higher
- **MongoDB** (local installation or MongoDB Atlas account)
- **Google Cloud Account** (for Custom Search API and Gemini API)

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/beyondchats-assignment.git
cd beyondchats-assignment
```

### Step 2: Setup MongoDB

**Option A: Local MongoDB**
```bash
# Install MongoDB Community Server
# Start MongoDB service
mongod
```

**Option B: MongoDB Atlas (Recommended)**
1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Create a free cluster
3. Get your connection string
4. Update `backend/.env` with your connection string

### Step 3: Configure Environment Variables

**Backend (`backend/.env`):**
```env
MONGODB_URI=mongodb://localhost:27017/beyondchats
# OR for Atlas:
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/beyondchats

PORT=5000
```

**Scripts (`scripts/.env`):**
```env
API_URL=http://localhost:5000/api

GOOGLE_CUSTOM_SEARCH_API_KEY=your_google_custom_search_api_key
GOOGLE_GEMINI_API_KEY=your_google_gemini_api_key
GOOGLE_SEARCH_ENGINE_ID=your_search_engine_id
```

### Step 4: Setup Google APIs

**Google Custom Search API:**
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable "Custom Search API"
4. Create API credentials
5. Go to [Programmable Search Engine](https://programmablesearchengine.google.com/)
6. Create a search engine (search the entire web)
7. Copy the Search Engine ID

**Google Gemini API:**
1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Get your API key

### Step 5: Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install scripts dependencies
cd ../scripts
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

---

## ▶️ Running the Project

### 1. Start the Backend Server

```bash
cd backend
npm run dev
```

Server will start at `http://localhost:5000`

### 2. Run the Article Scraper (First Time Setup)

```bash
cd backend
npm run scrape
```

This will scrape 5 oldest articles from BeyondChats blog and store them in the database.

### 3. Run the Enhancement Script

```bash
cd scripts
npm run enhance
```

This will:
- Fetch original articles from the API
- Search Google for related content
- Scrape reference articles
- Use Gemini LLM to enhance content
- Publish enhanced articles

### 4. Start the Frontend

```bash
cd frontend
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/articles` | List all articles (with pagination) |
| GET | `/api/articles?isEnhanced=true` | Filter enhanced articles |
| GET | `/api/articles?isEnhanced=false` | Filter original articles |
| GET | `/api/articles/:id` | Get single article |
| POST | `/api/articles` | Create new article |
| PUT | `/api/articles/:id` | Update article |
| DELETE | `/api/articles/:id` | Delete article |

### Query Parameters

- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)
- `isEnhanced` - Filter by enhanced status (true/false)

### Example Response

```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "title": "Article Title",
      "content": "Article content...",
      "excerpt": "Short preview...",
      "author": "Author Name",
      "publishDate": "2023-12-05T00:00:00.000Z",
      "sourceUrl": "https://beyondchats.com/blogs/...",
      "tags": ["AI", "Chatbots"],
      "isEnhanced": false,
      "references": [],
      "createdAt": "...",
      "updatedAt": "..."
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 10,
    "pages": 1
  }
}
```

---

## 📸 Screenshots

### Home Page - Article Grid
![Home Page](./screenshots/home-page.png)

### Article Detail View
![Article Detail](./screenshots/article-detail.png)

### Enhanced Article with References
![Enhanced Article](./screenshots/enhanced-article.png)

---

## 🚀 Deployment

### Frontend (Vercel/Netlify)

1. Push code to GitHub
2. Connect to Vercel/Netlify
3. Set environment variable: `VITE_API_URL=https://your-backend-url.com/api`
4. Deploy

### Backend (Render/Railway)

1. Connect GitHub repo
2. Set build command: `cd backend && npm install`
3. Set start command: `cd backend && npm start`
4. Add environment variables (MONGODB_URI, etc.)
5. Deploy

---

## 👨‍💻 Author

- **Name**: [Your Name]
- **Email**: [Your Email]
- **GitHub**: [Your GitHub Profile]

---

## 📄 License

This project is created for assessment purposes.
