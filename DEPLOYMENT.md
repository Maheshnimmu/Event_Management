# 🚀 Deployment Guide - Event Management System

This guide will help you deploy the Event Management System with:
- **Frontend**: React app on Vercel
- **Backend**: Node.js/Express on Render
- **Database**: MongoDB Atlas (cloud database)

## 📋 Prerequisites

1. **GitHub Account** - Your code should be in a GitHub repository
2. **Vercel Account** - [vercel.com](https://vercel.com)
3. **Render Account** - [render.com](https://render.com)
4. **MongoDB Atlas Account** - [mongodb.com/atlas](https://mongodb.com/atlas)

## 🗄️ Step 1: Set up MongoDB Atlas

1. **Create MongoDB Atlas Cluster**
   - Go to [mongodb.com/atlas](https://mongodb.com/atlas)
   - Create a free account and cluster
   - Choose "Shared" plan (free tier)
   - Select your preferred region

2. **Get Connection String**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database password
   - Replace `<dbname>` with `event_management`

3. **Create Database User**
   - Go to "Database Access" → "Add New Database User"
   - Create a username and password
   - Select "Read and write to any database"

4. **Whitelist IP Addresses**
   - Go to "Network Access" → "Add IP Address"
   - Add `0.0.0.0/0` to allow access from anywhere (for Render)

## ⚙️ Step 2: Deploy Backend on Render

1. **Connect GitHub Repository**
   - Go to [render.com](https://render.com)
   - Sign up/Login with GitHub
   - Click "New +" → "Web Service"
   - Connect your GitHub repository

2. **Configure Web Service**
   - **Name**: `event-management-backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free

3. **Set Environment Variables**
   - Click "Environment" tab
   - Add these variables:
     ```
     NODE_ENV=production
     PORT=10000
     MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/event_management
     JWT_SECRET=your-super-secret-jwt-key-here
     ```
   - Replace `username`, `password`, and `cluster` with your actual MongoDB details
   - Use a strong, random JWT_SECRET

4. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment to complete
   - Copy your service URL (e.g., `https://event-management-backend.onrender.com`)

## 🌐 Step 3: Deploy Frontend on Vercel

1. **Connect GitHub Repository**
   - Go to [vercel.com](https://vercel.com)
   - Sign up/Login with GitHub
   - Click "New Project"
   - Import your GitHub repository

2. **Configure Project**
   - **Framework Preset**: Create React App
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `build`

3. **Set Environment Variables**
   - Go to "Settings" → "Environment Variables"
   - Add:
     ```
     REACT_APP_API_URL=https://your-backend-name.onrender.com
     ```
   - Replace with your actual Render backend URL

4. **Deploy**
   - Click "Deploy"
   - Wait for deployment to complete
   - Your app will be available at `https://your-project.vercel.app`

## 🔧 Step 4: Update Frontend Configuration

1. **Update API URL**
   - In your Vercel deployment, go to "Settings" → "Environment Variables"
   - Make sure `REACT_APP_API_URL` points to your Render backend

2. **Redeploy if needed**
   - Any changes to environment variables require a redeploy
   - Click "Redeploy" in Vercel

## 🧪 Step 5: Test Deployment

1. **Test Backend Health**
   - Visit: `https://your-backend.onrender.com/api/health`
   - Should return: `{"status":"OK","message":"Event Management Backend is running"}`

2. **Test Frontend**
   - Visit your Vercel URL
   - Try to register/login
   - Check if it connects to your backend

3. **Test Database Connection**
   - Try creating a user or event
   - Check MongoDB Atlas to see if data is being saved

## 🚨 Troubleshooting

### Backend Issues
- **Build fails**: Check if all dependencies are in `package.json`
- **Environment variables**: Ensure all required vars are set in Render
- **MongoDB connection**: Verify connection string and network access

### Frontend Issues
- **API calls fail**: Check `REACT_APP_API_URL` in Vercel
- **Build fails**: Check for any import errors or missing dependencies
- **CORS errors**: Backend should handle CORS properly

### Database Issues
- **Connection refused**: Check MongoDB Atlas network access
- **Authentication failed**: Verify username/password in connection string
- **Database not found**: Ensure database name is correct

## 📱 Environment Variables Summary

### Backend (Render)
```
NODE_ENV=production
PORT=10000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/event_management
JWT_SECRET=your-super-secret-jwt-key-here
```

### Frontend (Vercel)
```
REACT_APP_API_URL=https://your-backend-name.onrender.com
```

## 🔄 Updating Deployments

- **Backend**: Push to GitHub, Render auto-deploys
- **Frontend**: Push to GitHub, Vercel auto-deploys
- **Environment Variables**: Update in respective platforms and redeploy

## 📞 Support

If you encounter issues:
1. Check the deployment logs in Render/Vercel
2. Verify environment variables are set correctly
3. Test the health endpoint
4. Check MongoDB Atlas connection

---

**Happy Deploying! 🎉** 