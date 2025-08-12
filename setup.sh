#!/bin/bash

echo "🚀 Setting up Portion Perfect Palate..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Node.js and npm are installed"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Create .env.local file
echo "🔧 Creating environment file..."
cat > .env.local << EOF
VITE_SUPABASE_URL=https://cllytmjbemgebxlaegjw.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNsbHl0bWpiZW1nZWJ4bGFlZ2p3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQwNzI5NzQsImV4cCI6MjA0OTY0ODk3NH0.Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8
EOF

echo "✅ Environment file created"

# Build the project to check for errors
echo "🔨 Building project..."
npm run build

echo "🎉 Setup complete!"
echo "🚀 Start the development server with: npm run dev"
echo "🌐 Access your app at: http://localhost:8080"
