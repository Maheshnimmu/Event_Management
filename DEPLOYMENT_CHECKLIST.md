# 🚀 Deployment Checklist - Event Management System

## ✅ Pre-Deployment Checklist

### **Backend (Render) Requirements:**
- [ ] MongoDB Atlas cluster created
- [ ] Database user with read/write permissions
- [ ] Network access whitelisted (0.0.0.0/0)
- [ ] Connection string copied
- [ ] JWT secret generated

### **Frontend (Vercel) Requirements:**
- [ ] Backend URL from Render
- [ ] Environment variables configured

---

## 🗄️ Step 1: MongoDB Atlas Setup

1. **Create Cluster**
   - Go to [mongodb.com/atlas](https://mongodb.com/atlas)
   - Create free account
   - Create "Shared" cluster (free tier)
   - Choose region close to you

2. **Database Access**
   - Go to "Database Access" → "Add New Database User"
   - Username: `eventmanager`
   - Password: `StrongPassword123!`
   - Role: "Read and write to any database"

3. **Network Access**
   - Go to "Network Access" → "Add IP Address"
   - Add: `0.0.0.0/0` (allows access from anywhere)

4. **Get Connection String**
   - Click "Connect" on cluster
   - Choose "Connect your application"
   - Copy the string
   - Replace `<password>` with your password
   - Replace `<dbname>` with `event_management`

**Example Connection String:**
```
mongodb+srv://eventmanager:StrongPassword123!@cluster0.abc123.mongodb.net/event_management
```

---

## ⚙️ Step 2: Deploy Backend on Render

1. **Go to Render**
   - Visit [render.com](https://render.com)
   - Sign up/Login with GitHub

2. **Create Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository

3. **Configure Service**
   - **Name**: `event-management-backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free

4. **Set Environment Variables**
   ```
   NODE_ENV=production
   PORT=10000
   MONGODB_URI=mongodb+srv://eventmanager:StrongPassword123!@cluster0.abc123.mongodb.net/event_management
   JWT_SECRET=EventManagement2024!SuperSecretKey123
   ```

5. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment
   - Copy your URL: `https://event-management-backend.onrender.com`

---

## 🌐 Step 3: Deploy Frontend on Vercel

1. **Go to Vercel**
   - Visit [vercel.com](https://vercel.com)
   - Sign up/Login with GitHub

2. **Import Project**
   - Click "New Project"
   - Import your GitHub repository

3. **Configure Project**
   - **Framework Preset**: Create React App
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `build`

4. **Set Environment Variables**
   ```
   REACT_APP_API_URL=https://event-management-backend.onrender.com
   ```

5. **Deploy**
   - Click "Deploy"
   - Wait for deployment
   - Your app will be at: `https://your-project.vercel.app`

---

## 🧪 Step 4: Test Deployment

### **Test Backend:**
- Visit: `https://your-backend.onrender.com/api/health`
- Should see: `{"status":"OK","message":"Event Management Backend is running"}`

### **Test Frontend:**
- Visit your Vercel URL
- Try to register a new user
- Try to login
- Check if it connects to backend

### **Test Database:**
- Create a user account
- Check MongoDB Atlas to see if data is saved

---

## 🚨 Common Issues & Solutions

### **Backend Won't Start:**
- Check environment variables in Render
- Verify MongoDB connection string
- Check build logs in Render

### **Frontend Can't Connect:**
- Verify `REACT_APP_API_URL` in Vercel
- Check if backend is running
- Check browser console for errors

### **Database Connection Failed:**
- Verify username/password in connection string
- Check network access in MongoDB Atlas
- Ensure database name is correct

---

## 📱 Final Environment Variables

### **Backend (Render):**
```
NODE_ENV=production
PORT=10000
MONGODB_URI=mongodb+srv://eventmanager:StrongPassword123!@cluster0.abc123.mongodb.net/event_management
JWT_SECRET=EventManagement2024!SuperSecretKey123
```

### **Frontend (Vercel):**
```
REACT_APP_API_URL=https://event-management-backend.onrender.com
```

---

## 🎯 Quick Deployment Commands

### **For Render (Backend):**
1. Connect GitHub repo
2. Set environment variables
3. Deploy

### **For Vercel (Frontend):**
1. Import GitHub repo
2. Set root directory to `client`
3. Set `REACT_APP_API_URL`
4. Deploy

---

## 📞 Need Help?

1. **Check Render logs** for backend issues
2. **Check Vercel logs** for frontend issues
3. **Check MongoDB Atlas** for database issues
4. **Check browser console** for frontend errors

---

**🚀 Your Event Management System will be live at:**
- **Frontend**: `https://your-project.vercel.app`
- **Backend**: `https://event-management-backend.onrender.com`
- **Database**: MongoDB Atlas (cloud)

---

**Happy Deploying! 🎉** 