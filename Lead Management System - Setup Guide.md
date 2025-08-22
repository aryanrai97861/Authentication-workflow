# Lead Management System - Setup Guide

This guide will help you set up the Lead Management System with a MongoDB database and deploy it to production.

## Prerequisites

Before you begin, make sure you have the following installed:
- Node.js (v14 or higher)
- npm or yarn
- Git
- A MongoDB database (local or cloud)

## Database Setup

### Option 1: MongoDB Atlas (Recommended for Production)

1. **Create a MongoDB Atlas Account**
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Sign up for a free account
   - Create a new cluster (free tier is sufficient for testing)

2. **Configure Database Access**
   - Go to Database Access in your Atlas dashboard
   - Add a new database user with read/write permissions
   - Note down the username and password

3. **Configure Network Access**
   - Go to Network Access in your Atlas dashboard
   - Add IP address `0.0.0.0/0` to allow access from anywhere (for development)
   - For production, restrict to your deployment server's IP

4. **Get Connection String**
   - Go to Clusters and click "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Replace `<dbname>` with `lead_management`

### Option 2: Local MongoDB Installation

1. **Install MongoDB Community Edition**
   - Follow the installation guide for your operating system: [MongoDB Installation](https://docs.mongodb.com/manual/installation/)

2. **Start MongoDB Service**
   ```bash
   # On macOS with Homebrew
   brew services start mongodb-community
   
   # On Ubuntu/Debian
   sudo systemctl start mongod
   
   # On Windows
   net start MongoDB
   ```

3. **Verify Installation**
   ```bash
   mongo --version
   ```

## Environment Configuration

### Backend Environment Variables

Create or update the `.env` file in the `backend` directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=production

# JWT Configuration
JWT_SECRET=your_super_secure_jwt_secret_key_here_change_this_in_production

# MongoDB Configuration
# For MongoDB Atlas:
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/lead_management?retryWrites=true&w=majority

# For Local MongoDB:
# MONGODB_URI=mongodb://localhost:27017/lead_management
```

**Important Security Notes:**
- Generate a strong, unique JWT secret (at least 32 characters)
- Never commit the `.env` file to version control
- Use different secrets for development and production

### Frontend Environment Variables

Create or update the `.env` file in the `frontend` directory:

```env
# API Configuration
REACT_APP_API_URL=http://localhost:5000/api

# For production, replace with your deployed backend URL:
# REACT_APP_API_URL=https://your-backend-domain.com/api
```

## Installation and Setup

1. **Clone the Repository**
   ```bash
   git clone <your-repository-url>
   cd lead-management-system
   ```

2. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Start the Backend Server**
   ```bash
   cd ../backend
   npm start
   ```
   
   The backend will start on `http://localhost:5000`

5. **Start the Frontend Development Server**
   ```bash
   cd ../frontend
   npm start
   ```
   
   The frontend will start on `http://localhost:3000`

## Database Seeding (Optional)

To populate your database with sample data for testing:

1. **Create a Seed Script**
   
   Create `backend/scripts/seed.js`:
   ```javascript
   const mongoose = require('mongoose');
   const bcrypt = require('bcryptjs');
   require('dotenv').config();
   
   const User = require('../models/User');
   const Lead = require('../models/Lead');
   
   const seedData = async () => {
     try {
       await mongoose.connect(process.env.MONGODB_URI);
       
       // Clear existing data
       await User.deleteMany({});
       await Lead.deleteMany({});
       
       // Create test user
       const testUser = new User({
         firstName: 'Test',
         lastName: 'User',
         email: 'test@example.com',
         password: 'password123'
       });
       await testUser.save();
       
       // Create sample leads
       const sampleLeads = [
         {
           first_name: 'John',
           last_name: 'Doe',
           email: 'john.doe@example.com',
           phone: '+1-555-0101',
           company: 'Acme Corp',
           city: 'New York',
           state: 'NY',
           source: 'website',
           status: 'new',
           score: 75,
           lead_value: 5000,
           is_qualified: true,
           created_by: testUser._id
         },
         // Add more sample leads...
       ];
       
       await Lead.insertMany(sampleLeads);
       
       console.log('Database seeded successfully!');
       console.log('Test user credentials:');
       console.log('Email: test@example.com');
       console.log('Password: password123');
       
       process.exit(0);
     } catch (error) {
       console.error('Seeding error:', error);
       process.exit(1);
     }
   };
   
   seedData();
   ```

2. **Run the Seed Script**
   ```bash
   cd backend
   node scripts/seed.js
   ```

## Testing the Application

1. **Access the Application**
   - Open your browser and go to `http://localhost:3000`
   - Register a new account or use the test credentials if you ran the seed script

2. **Test Authentication**
   - Register a new user
   - Login with the credentials
   - Verify that you're redirected to the leads page

3. **Test Lead Management**
   - Create a new lead
   - Edit an existing lead
   - Delete a lead
   - Test pagination and filtering

## Production Deployment

### Backend Deployment Options

1. **Render (Recommended)**
   - Create account at [Render](https://render.com)
   - Connect your GitHub repository
   - Create a new Web Service
   - Set environment variables in Render dashboard
   - Deploy automatically from GitHub

2. **Railway**
   - Create account at [Railway](https://railway.app)
   - Connect GitHub repository
   - Add environment variables
   - Deploy with one click

3. **Heroku**
   - Install Heroku CLI
   - Create new Heroku app
   - Set environment variables: `heroku config:set MONGODB_URI=...`
   - Deploy: `git push heroku main`

### Frontend Deployment Options

1. **Vercel (Recommended)**
   - Create account at [Vercel](https://vercel.com)
   - Connect your GitHub repository
   - Set `REACT_APP_API_URL` environment variable to your backend URL
   - Deploy automatically from GitHub

2. **Netlify**
   - Create account at [Netlify](https://netlify.com)
   - Connect GitHub repository
   - Set build command: `npm run build`
   - Set publish directory: `build`
   - Add environment variables

### Important Production Considerations

1. **Security**
   - Use strong, unique JWT secrets
   - Enable CORS only for your frontend domain
   - Use HTTPS for all communications
   - Regularly update dependencies

2. **Database**
   - Use MongoDB Atlas for production
   - Enable authentication and authorization
   - Set up regular backups
   - Monitor database performance

3. **Environment Variables**
   - Never commit `.env` files
   - Use different secrets for different environments
   - Set `NODE_ENV=production` in production

4. **Monitoring**
   - Set up error logging (e.g., Sentry)
   - Monitor application performance
   - Set up health checks

## Troubleshooting

### Common Issues

1. **Database Connection Errors**
   - Verify MongoDB is running (for local setup)
   - Check connection string format
   - Ensure network access is configured (for Atlas)
   - Verify username/password

2. **CORS Errors**
   - Check that backend CORS is configured to allow frontend domain
   - Verify API URL in frontend environment variables

3. **Authentication Issues**
   - Ensure JWT secret is set and consistent
   - Check that cookies are being sent with requests
   - Verify httpOnly cookie settings

4. **Build Errors**
   - Clear node_modules and reinstall: `rm -rf node_modules && npm install`
   - Check for version conflicts in package.json
   - Ensure all required environment variables are set

### Getting Help

If you encounter issues:
1. Check the browser console for error messages
2. Check the backend server logs
3. Verify all environment variables are set correctly
4. Ensure database connectivity

## Next Steps

After successful setup:
1. Customize the application for your specific needs
2. Add additional features like email notifications
3. Implement advanced filtering and reporting
4. Set up automated testing
5. Configure monitoring and logging

---

**Note**: This setup guide assumes you have basic knowledge of Node.js, React, and MongoDB. If you're new to these technologies, consider reviewing their official documentation first.

