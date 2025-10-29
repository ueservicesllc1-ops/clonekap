#!/bin/bash

echo "🚀 Setting up CloneKap development environment..."

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp env.example .env
    echo "✅ .env file created. Please edit it with your credentials."
else
    echo "✅ .env file already exists."
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm run install:all

# Test B2 connection
echo "🔍 Testing Backblaze B2 connection..."
node scripts/test-b2-connection.js

if [ $? -eq 0 ]; then
    echo "✅ Backblaze B2 connection successful!"
else
    echo "❌ Backblaze B2 connection failed. Please check your credentials."
    exit 1
fi

# Generate Prisma client
echo "🗄️ Generating Prisma client..."
cd backend && npx prisma generate && cd ..

echo "🎉 Setup complete!"
echo ""
echo "To start the development environment:"
echo "  npm run dev"
echo ""
echo "Or with Docker:"
echo "  docker-compose -f docker-compose.dev.yml up --build"
