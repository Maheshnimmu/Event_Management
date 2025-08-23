#!/bin/bash

echo "🚀 Event Management System Deployment Script"
echo "============================================="

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "❌ Git repository not found. Please initialize git first:"
    echo "   git init"
    echo "   git add ."
    echo "   git commit -m 'Initial commit'"
    echo "   git remote add origin <your-github-repo-url>"
    echo "   git push -u origin main"
    exit 1
fi

# Check if there are uncommitted changes
if [ -n "$(git status --porcelain)" ]; then
    echo "⚠️  You have uncommitted changes. Please commit them first:"
    echo "   git add ."
    echo "   git commit -m 'Update before deployment'"
    echo "   git push"
    exit 1
fi

echo "✅ Git repository is clean and up to date"

# Check if .env files exist
if [ ! -f "client/.env" ]; then
    echo "⚠️  Frontend .env file not found. Please create client/.env with:"
    echo "   REACT_APP_API_URL=https://your-backend-name.onrender.com"
    echo ""
    echo "   You can copy from client/env.example"
fi

if [ ! -f "server/.env" ]; then
    echo "⚠️  Backend .env file not found. Please create server/.env with:"
    echo "   NODE_ENV=production"
    echo "   PORT=10000"
    echo "   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/event_management"
    echo "   JWT_SECRET=your-super-secret-jwt-key-here"
fi

echo ""
echo "📋 Deployment Checklist:"
echo "1. ✅ Code committed to GitHub"
echo "2. 🔗 MongoDB Atlas cluster created and configured"
echo "3. ⚙️  Backend environment variables set in Render"
echo "4. 🌐 Frontend environment variables set in Vercel"
echo "5. 🚀 Both services deployed and running"
echo ""
echo "📚 For detailed instructions, see DEPLOYMENT.md"
echo ""
echo "🎯 Next Steps:"
echo "1. Push your code to GitHub:"
echo "   git push"
echo ""
echo "2. Deploy backend on Render:"
echo "   - Go to render.com"
echo "   - Connect your GitHub repo"
echo "   - Create Web Service"
echo "   - Set environment variables"
echo ""
echo "3. Deploy frontend on Vercel:"
echo "   - Go to vercel.com"
echo "   - Import your GitHub repo"
echo "   - Set REACT_APP_API_URL"
echo "   - Deploy"
echo ""
echo "4. Test your deployment:"
echo "   - Backend health: https://your-backend.onrender.com/api/health"
echo "   - Frontend: https://your-project.vercel.app"
echo ""
echo "🚨 Remember: Update REACT_APP_API_URL in Vercel to point to your Render backend!"
echo ""
echo "Happy Deploying! 🎉" 