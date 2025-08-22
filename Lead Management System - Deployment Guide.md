# Lead Management System - Deployment Guide

This guide provides step-by-step instructions for deploying the Lead Management System to production environments.

## Overview

The Lead Management System consists of:
- **Frontend**: React application (to be deployed on Vercel)
- **Backend**: Express.js API server (to be deployed on Render/Railway/Heroku)
- **Database**: MongoDB (using MongoDB Atlas)

## Prerequisites

Before deploying, ensure you have:
- Completed the local setup using `setup.md`
- Tested the application locally
- Created accounts on your chosen deployment platforms
- A GitHub repository with your code

## Database Setup (MongoDB Atlas)

### 1. Create MongoDB Atlas Cluster

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account
3. Create a new cluster (M0 Sandbox - Free tier)
4. Wait for cluster creation (5-10 minutes)

### 2. Configure Database Access

1. Go to **Database Access** in the left sidebar
2. Click **Add New Database User**
3. Choose **Password** authentication
4. Create a username and strong password
5. Set **Database User Privileges** to "Read and write to any database"
6. Click **Add User**

### 3. Configure Network Access

1. Go to **Network Access** in the left sidebar
2. Click **Add IP Address**
3. Choose **Allow Access from Anywhere** (0.0.0.0/0)
   - For production, you should restrict this to your deployment server IPs
4. Click **Confirm**

### 4. Get Connection String

1. Go to **Clusters** and click **Connect** on your cluster
2. Choose **Connect your application**
3. Select **Node.js** and version **4.1 or later**
4. Copy the connection string
5. Replace `<password>` with your database user password
6. Replace `<dbname>` with `lead_management`

Example connection string:
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/lead_management?retryWrites=true&w=majority
```

## Backend Deployment

### Option 1: Render (Recommended)

1. **Create Render Account**
   - Go to [Render](https://render.com)
   - Sign up with GitHub

2. **Create Web Service**
   - Click **New +** → **Web Service**
   - Connect your GitHub repository
   - Select the repository containing your project

3. **Configure Service**
   - **Name**: `lead-management-backend`
   - **Environment**: `Node`
   - **Region**: Choose closest to your users
   - **Branch**: `main` (or your default branch)
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`

4. **Set Environment Variables**
   Click **Environment** and add:
   ```
   NODE_ENV=production
   JWT_SECRET=your_super_secure_jwt_secret_here_32_chars_minimum
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/lead_management?retryWrites=true&w=majority
   PORT=5000
   ```

5. **Deploy**
   - Click **Create Web Service**
   - Wait for deployment to complete
   - Note your backend URL (e.g., `https://lead-management-backend.onrender.com`)

### Option 2: Railway

1. **Create Railway Account**
   - Go to [Railway](https://railway.app)
   - Sign up with GitHub

2. **Deploy from GitHub**
   - Click **New Project** → **Deploy from GitHub repo**
   - Select your repository
   - Choose the backend service

3. **Configure Environment Variables**
   Go to **Variables** tab and add:
   ```
   NODE_ENV=production
   JWT_SECRET=your_super_secure_jwt_secret_here_32_chars_minimum
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/lead_management?retryWrites=true&w=majority
   ```

4. **Configure Build**
   - Railway should auto-detect Node.js
   - If needed, set **Root Directory** to `backend`

### Option 3: Heroku

1. **Install Heroku CLI**
   ```bash
   # macOS
   brew tap heroku/brew && brew install heroku
   
   # Ubuntu/Debian
   curl https://cli-assets.heroku.com/install.sh | sh
   
   # Windows
   # Download from https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Login and Create App**
   ```bash
   heroku login
   cd backend
   heroku create lead-management-backend
   ```

3. **Set Environment Variables**
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set JWT_SECRET=your_super_secure_jwt_secret_here_32_chars_minimum
   heroku config:set MONGODB_URI="mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/lead_management?retryWrites=true&w=majority"
   ```

4. **Deploy**
   ```bash
   git add .
   git commit -m "Deploy to Heroku"
   git push heroku main
   ```

## Frontend Deployment

### Option 1: Vercel (Recommended)

1. **Create Vercel Account**
   - Go to [Vercel](https://vercel.com)
   - Sign up with GitHub

2. **Import Project**
   - Click **New Project**
   - Import your GitHub repository
   - Select the repository

3. **Configure Project**
   - **Framework Preset**: Create React App
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `build`

4. **Set Environment Variables**
   In the **Environment Variables** section, add:
   ```
   REACT_APP_API_URL=https://your-backend-url.onrender.com/api
   ```
   Replace with your actual backend URL from the previous step.

5. **Deploy**
   - Click **Deploy**
   - Wait for deployment to complete
   - Note your frontend URL (e.g., `https://lead-management-frontend.vercel.app`)

### Option 2: Netlify

1. **Create Netlify Account**
   - Go to [Netlify](https://netlify.com)
   - Sign up with GitHub

2. **Deploy from Git**
   - Click **New site from Git**
   - Choose GitHub and authorize
   - Select your repository

3. **Configure Build Settings**
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/build`

4. **Set Environment Variables**
   - Go to **Site settings** → **Environment variables**
   - Add: `REACT_APP_API_URL` = `https://your-backend-url.onrender.com/api`

5. **Deploy**
   - Click **Deploy site**
   - Wait for deployment to complete

## Post-Deployment Configuration

### 1. Update CORS Settings

Update your backend's CORS configuration to allow your frontend domain:

In `backend/server.js`, update the CORS configuration:
```javascript
app.use(cors({
  origin: [
    'http://localhost:3000', // for local development
    'https://your-frontend-domain.vercel.app' // your production frontend URL
  ],
  credentials: true
}));
```

Redeploy your backend after making this change.

### 2. Test the Deployment

1. **Access your frontend URL**
2. **Register a new account**
3. **Login with the credentials**
4. **Test all CRUD operations**:
   - Create a new lead
   - View leads list
   - Edit a lead
   - Delete a lead
   - Test pagination

### 3. Seed Production Database (Optional)

To add sample data to your production database:

1. **Update the seed script** in `backend/scripts/seed.js` to use production MongoDB URI
2. **Run locally** with production environment variables:
   ```bash
   cd backend
   MONGODB_URI="your_production_mongodb_uri" node scripts/seed.js
   ```

## Security Considerations

### 1. Environment Variables
- Never commit `.env` files to version control
- Use different JWT secrets for different environments
- Rotate secrets regularly

### 2. Database Security
- Restrict MongoDB Atlas network access to specific IPs in production
- Use strong passwords for database users
- Enable MongoDB Atlas monitoring and alerts

### 3. HTTPS
- Both Vercel and Render provide HTTPS by default
- Ensure all API calls use HTTPS in production

### 4. CORS
- Restrict CORS to your specific frontend domain
- Don't use wildcard (*) origins in production

## Monitoring and Maintenance

### 1. Application Monitoring
- Set up error tracking (e.g., Sentry)
- Monitor application performance
- Set up uptime monitoring

### 2. Database Monitoring
- Use MongoDB Atlas monitoring dashboard
- Set up alerts for high CPU/memory usage
- Monitor connection counts

### 3. Regular Updates
- Keep dependencies updated
- Monitor security advisories
- Regular backup verification

## Troubleshooting

### Common Deployment Issues

1. **Build Failures**
   - Check build logs for specific errors
   - Ensure all dependencies are in package.json
   - Verify Node.js version compatibility

2. **Environment Variable Issues**
   - Double-check variable names and values
   - Ensure no trailing spaces in values
   - Verify variables are set in the correct environment

3. **Database Connection Issues**
   - Verify MongoDB Atlas network access
   - Check connection string format
   - Ensure database user has correct permissions

4. **CORS Errors**
   - Verify frontend URL is in CORS whitelist
   - Check that credentials are being sent
   - Ensure API URL is correct in frontend

### Getting Help

If you encounter issues:
1. Check deployment platform logs
2. Verify all environment variables
3. Test API endpoints directly
4. Check browser developer console for errors

## Scaling Considerations

As your application grows:
1. **Database**: Upgrade MongoDB Atlas cluster
2. **Backend**: Use load balancers and multiple instances
3. **Frontend**: Implement CDN for static assets
4. **Monitoring**: Add comprehensive logging and metrics

---

**Important**: After deployment, test all functionality thoroughly before sharing with users. Keep your environment variables secure and never expose them in client-side code.

