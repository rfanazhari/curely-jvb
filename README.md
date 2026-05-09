# Curely — Personal Treatment Companion

Curely is a mobile-first web application designed to help you track your medical treatments, wellness sessions, and symptoms effectively.

## Tech Stack
- **Frontend**: React 19 (Vite, Tailwind CSS 4)
- **Backend/Database**: Firebase (Auth, Firestore)
- **AI Features**: Google Gemini API
- **Animations**: Motion (formerly Framer Motion)
- **Deployment**: Docker + Google Cloud Run

## Getting Started

### Prerequisites
- Node.js 18+
- A Google Cloud / Firebase project

### Local Development
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   Copy `.env.example` to `.env` and fill in your Firebase credentials.
4. Start the development server:
   ```bash
   npm run dev
   ```

## Deployment to Google Cloud Run

### 1. Build Docker image
```bash
docker build -t curely .
```

### 2. Tag for Google Container Registry
Replace `{PROJECT_ID}` with your Google Cloud Project ID.
```bash
docker tag curely gcr.io/{PROJECT_ID}/curely
```

### 3. Push to GCR
```bash
docker push gcr.io/{PROJECT_ID}/curely
```

### 4. Deploy to Cloud Run
```bash
gcloud run deploy curely \
  --image gcr.io/{PROJECT_ID}/curely \
  --platform managed \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --port 8080 \
  --min-instances 1
```

## Data Schema
Curely stores data in Firestore under the `users/{userId}` path:
- `treatments/`: Core treatment and wellness routines.
- `reminders/`: Scheduled tasks for medications and sessions.
- `checkins/`: User feedback and mood tracking.
- `patients/`: Shared users/dependents tracked by the primary account.
