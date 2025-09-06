#!/bin/bash

echo "🎯 Problem 5: Testing Setup"
echo "============================"
echo ""

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo "🔍 Checking prerequisites..."

if command_exists docker; then
    echo "✅ Docker is available"
    DOCKER_AVAILABLE=true
else
    echo "❌ Docker not available - will use manual setup"
    DOCKER_AVAILABLE=false
fi

if command_exists psql; then
    echo "✅ PostgreSQL client is available"
    PSQL_AVAILABLE=true
else
    echo "❌ PostgreSQL client not available"
    PSQL_AVAILABLE=false
fi

if command_exists node; then
    NODE_VERSION=$(node --version | cut -d'v' -f2)
    NODE_MAJOR=$(echo $NODE_VERSION | cut -d'.' -f1)
    if [ "$NODE_MAJOR" -ge 18 ]; then
        echo "✅ Node.js is available: $(node --version) (>= 18.0.0 required)"
    else
        echo "❌ Node.js version $(node --version) is too old. Please upgrade to v18 or higher"
        exit 1
    fi
else
    echo "❌ Node.js not available"
    exit 1
fi

if command_exists npm; then
    echo "✅ npm is available: $(npm --version)"
else
    echo "❌ npm not available"
    exit 1
fi

echo ""

# Test ExpressJS build
echo "🔨 Testing ExpressJS build..."
cd express
if npm run build; then
    echo "✅ ExpressJS build successful"
else
    echo "❌ ExpressJS build failed"
    exit 1
fi

# Test NestJS build
echo "🔨 Testing NestJS build..."
cd ../nestjs
if npm run build; then
    echo "✅ NestJS build successful"
else
    echo "❌ NestJS build failed"
    exit 1
fi

cd ..

echo ""
echo "🎉 All builds successful!"
echo ""
echo "📋 Next steps:"
echo "1. Start PostgreSQL database"
echo "2. Run database initialization script"
echo "3. Start ExpressJS server: cd express && npm start"
echo "4. Start NestJS server: cd nestjs && npm run start:prod"
echo ""
echo "🌐 Access points:"
echo "  ExpressJS: http://localhost:3000"
echo "  NestJS:    http://localhost:3001"
echo "  Health:    http://localhost:3000/health"
echo "  Health:    http://localhost:3001/health"
