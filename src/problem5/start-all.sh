#!/bin/bash

echo "🎯 Problem 5: Starting Both CRUD Servers"
echo "=========================================="
echo ""

# Function to start ExpressJS server
start_express() {
    echo "🚀 Starting ExpressJS server on port 3000..."
    cd express
    npm start &
    EXPRESS_PID=$!
    echo "ExpressJS PID: $EXPRESS_PID"
    cd ..
}

# Function to start NestJS server
start_nestjs() {
    echo "🚀 Starting NestJS server on port 3001..."
    cd nestjs
    npm run start:dev &
    NESTJS_PID=$!
    echo "NestJS PID: $NESTJS_PID"
    cd ..
}

# Function to check if servers are running
check_servers() {
    echo ""
    echo "⏳ Waiting for servers to start..."
    sleep 5
    
    echo ""
    echo "🔍 Checking server status..."
    
    # Check ExpressJS
    if curl -s http://localhost:3000/health > /dev/null 2>&1; then
        echo "✅ ExpressJS server is running on http://localhost:3000"
    else
        echo "❌ ExpressJS server is not responding"
    fi
    
    # Check NestJS
    if curl -s http://localhost:3001/health > /dev/null 2>&1; then
        echo "✅ NestJS server is running on http://localhost:3001"
    else
        echo "❌ NestJS server is not responding"
    fi
    
    echo ""
    echo "📚 API Documentation:"
    echo "  ExpressJS: http://localhost:3000/api"
    echo "  NestJS:    http://localhost:3001/api"
    echo ""
    echo "🏥 Health Checks:"
    echo "  ExpressJS: http://localhost:3000/health"
    echo "  NestJS:    http://localhost:3001/health"
    echo ""
    echo "🛑 To stop servers, press Ctrl+C"
}

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    if [ ! -z "$EXPRESS_PID" ]; then
        kill $EXPRESS_PID 2>/dev/null
    fi
    if [ ! -z "$NESTJS_PID" ]; then
        kill $NESTJS_PID 2>/dev/null
    fi
    echo "✅ Servers stopped"
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Start servers
start_express
start_nestjs

# Check server status
check_servers

# Keep script running
wait
