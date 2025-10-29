#!/bin/bash

echo "🚀 Setting up CloneKap for Railway deployment..."

# Check if Railway CLI is installed
if ! command -v railway &> /dev/null; then
    echo "❌ Railway CLI not found. Installing..."
    npm install -g @railway/cli
fi

# Login to Railway
echo "🔐 Logging into Railway..."
railway login

# Create new project
echo "📦 Creating Railway project..."
railway init

# Add PostgreSQL database
echo "🗄️ Adding PostgreSQL database..."
railway add postgresql

# Add Redis database
echo "🔴 Adding Redis database..."
railway add redis

# Set environment variables
echo "⚙️ Setting environment variables..."

# Backblaze B2
railway variables set B2_ENDPOINT=https://s3.us-east-005.backblazeb2.com
railway variables set B2_ACCESS_KEY_ID=005c2b526be0baa000000001e
railway variables set B2_SECRET_ACCESS_KEY=K005XGle8aqHtbey2+8O4hMmEbPPqLA
railway variables set B2_BUCKET=clonekap
railway variables set B2_REGION=us-east-005

# JWT secrets
railway variables set JWT_SECRET=$(openssl rand -base64 32)
railway variables set JWT_REFRESH_SECRET=$(openssl rand -base64 32)

# Production settings
railway variables set NODE_ENV=production
railway variables set PORT=3000

echo "📝 Please set the following variables manually in Railway dashboard:"
echo "   - OPENAI_API_KEY=sk-your-openai-key-here"
echo "   - ELEVENLABS_API_KEY=your-elevenlabs-key (optional)"

# Deploy
echo "🚀 Deploying to Railway..."
railway up

# Run migrations
echo "🗄️ Running database migrations..."
railway run npx prisma migrate deploy

echo "✅ Setup complete!"
echo "🌐 Your app will be available at: https://$(railway domain)"
echo ""
echo "Next steps:"
echo "1. Set your OpenAI API key in Railway dashboard"
echo "2. Test your deployment"
echo "3. Configure custom domain (optional)"
