# TalentAI - AI-Powered Interview Platform

A full-stack application for conducting AI-powered video interviews with secure backend infrastructure.

## 🎯 Features

### For Recruiters

- Post and manage job openings
- View all applicants and their details
- Review AI-analyzed interview results
- Track application statuses
- Dashboard with analytics

### For Candidates

- Browse available jobs
- Apply with resume upload
- Complete video interviews
- Receive AI feedback on performance
- Track application status

### Technical Highlights

- 🔐 Secure JWT authentication with refresh tokens
- 🎥 Video recording and storage via Cloudinary
- 📄 Resume upload and management
- 🤖 AI interview result analysis
- 🛡️ Rate limiting and security headers
- 📊 Real-time dashboard statistics
- 🎨 Modern React UI with TypeScript

## 🏗️ Tech Stack

### Frontend

- React 19 + TypeScript
- React Router for navigation
- Zustand for state management
- Vite for build tooling
- Lucide React for icons
- Recharts for analytics

### Backend

- Node.js + Express + TypeScript
- MongoDB with Mongoose
- Cloudinary for media storage
- JWT authentication
- Helmet.js security
- Express Rate Limit
- Input validation & sanitization

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Cloudinary account (free tier works)

### 1. Clone and Install

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Configure Backend

```bash
cd server
cp .env.example .env
```

Edit `server/.env` with your credentials:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/talentai
JWT_ACCESS_SECRET=your-super-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret-key-here
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
CLIENT_URL=http://localhost:5173
```

**Get Cloudinary credentials:**

1. Sign up at [cloudinary.com](https://cloudinary.com)
2. Go to Dashboard
3. Copy Cloud Name, API Key, and API Secret

### 3. Configure Frontend

```bash
cd client
cp .env.example .env.local
```

Edit `client/.env.local`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Start Development Servers

**Terminal 1 - Backend:**

```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**

```bash
cd client
npm run dev
```

Frontend: http://localhost:5173  
Backend: http://localhost:5000

## 📖 Usage Guide

### First Time Setup

1. **Start MongoDB** (if using local):

   ```bash
   mongod
   ```

2. **Register as Recruiter:**

   - Go to http://localhost:5173
   - Click "Sign up"
   - Select "Recruiter" role
   - Enter email and password

3. **Post a Job:**

   - Navigate to Dashboard
   - Click "Post New Job"
   - Fill in job details
   - Submit

4. **Register as Candidate:**

   - Open incognito window or another browser
   - Sign up with "Candidate" role

5. **Apply to Job:**

   - Browse available jobs
   - Click "Apply"
   - Upload resume (PDF/DOC)
   - Submit application

6. **Complete Interview:**

   - Go to "My Applications"
   - Click "Start Interview"
   - Allow camera/microphone access
   - Answer questions
   - Submit interview

7. **Review Results:**
   - Recruiter can view AI analysis
   - Candidate can see their own results
   - Update application status

## 🔒 Security Features

- Password hashing with bcrypt (12 rounds)
- JWT access tokens (15min expiry)
- JWT refresh tokens (7 days)
- Rate limiting on auth endpoints (5 req/15min)
- API rate limiting (100 req/15min)
- NoSQL injection prevention
- XSS protection with Helmet.js
- CORS configuration
- Input validation and sanitization
- Secure file upload limits

## 📁 Project Structure

```bash
talentai/
├── client/                 # Frontend React app
│   ├── components/        # Reusable UI components
│   ├── pages/            # Page components
│   ├── services/         # API service layer
│   ├── store.ts          # Zustand state management
│   └── types.ts          # TypeScript types
│
├── server/                # Backend Node.js app
│   └── src/
│       ├── config/       # Database & Cloudinary setup
│       ├── controllers/  # Business logic
│       ├── middleware/   # Auth, validation, errors
│       ├── models/       # MongoDB schemas
│       ├── routes/       # API endpoints
│       ├── types/        # TypeScript interfaces
│       └── utils/        # Helper functions
│
└── README.md
```

## 🔌 API Endpoints

### Authentication

```bash
POST   /api/auth/register       - Register user
POST   /api/auth/login          - Login user
POST   /api/auth/refresh        - Refresh access token
POST   /api/auth/logout         - Logout user
GET    /api/auth/profile        - Get user profile
```

### Jobs

```bash
GET    /api/jobs                - Get all jobs
GET    /api/jobs/:id            - Get job details
POST   /api/jobs                - Create job (recruiter)
PUT    /api/jobs/:id            - Update job (recruiter)
DELETE /api/jobs/:id            - Delete job (recruiter)
GET    /api/jobs/recruiter/my-jobs    - Get recruiter's jobs
GET    /api/jobs/recruiter/stats      - Get statistics
```

### Applications

```bash
POST   /api/applications        - Apply to job (with resume)
GET    /api/applications/my-applications  - Get candidate's applications
GET    /api/applications/:id    - Get application details
GET    /api/applications/job/:jobId       - Get job applications (recruiter)
POST   /api/applications/:id/upload-video - Upload interview video
POST   /api/applications/:id/submit-result - Submit interview result
PATCH  /api/applications/:id/status       - Update status (recruiter)
DELETE /api/applications/:id    - Delete application
```

## 🧪 Testing the API

### Register User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "candidate"
  }'
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Create Job (requires auth token)

```bash
curl -X POST http://localhost:5000/api/jobs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "title": "Senior Developer",
    "department": "Engineering",
    "type": "Remote",
    "location": "USA",
    "description": "Looking for experienced developer",
    "requirements": ["React", "Node.js"],
    "salaryRange": "$100k-$150k"
  }'
```

## 🐛 Troubleshooting

### MongoDB Connection Error

```bash
# Start MongoDB locally
mongod

# Or use MongoDB Atlas cloud database
# Update MONGODB_URI in .env with Atlas connection string
```

### Cloudinary Upload Fails

- Verify credentials in `.env`
- Check file size (videos: 100MB, resumes: 5MB)
- Ensure correct file types

### CORS Errors

- Check CLIENT_URL in server `.env` matches frontend URL
- Verify frontend VITE_API_URL points to backend

### Token Expired

- Frontend automatically refreshes tokens
- If refresh fails, user needs to login again

## 📦 Production Deployment

### Backend (Heroku/Railway/Render)

```bash
cd server
npm run build
npm start
```

Set environment variables in hosting platform.

### Frontend (Vercel/Netlify)

```bash
cd client
npm run build
```

Set `VITE_API_URL` to production backend URL.

### Database

- Use MongoDB Atlas for production
- Enable IP whitelist
- Use strong passwords

### Security Checklist

- [ ] Generate strong JWT secrets (32+ chars)
- [ ] Enable HTTPS
- [ ] Set secure CORS origins
- [ ] Use environment variables
- [ ] Enable Cloudinary signed uploads
- [ ] Set up monitoring and logging
- [ ] Regular dependency updates

## 📝 License

MIT

## 🤝 Contributing

Contributions welcome! Please open an issue or PR.

## 📧 Support

For issues or questions, please open a GitHub issue.
