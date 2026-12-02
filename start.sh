#!/bin/bash
# Saheli Full-Stack Startup Script
# Run from the saheli-fullstack/ root directory

echo ""
echo "🌸 Saheli Platform — Hope Town, Selaqui"
echo "========================================="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
  echo "❌ Node.js not found. Install from https://nodejs.org (v18+)"
  exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
  echo "❌ Node.js v18+ required. Current: $(node -v)"
  exit 1
fi

echo "✓ Node.js $(node -v)"
echo ""

# Install backend deps
echo "📦 Installing backend dependencies..."
cd backend
npm install --silent
if [ ! -f "saheli.db" ]; then
  echo "🌱 Seeding database..."
  npm run seed
fi
echo "✓ Backend ready"
cd ..

# Install frontend deps
echo "📦 Installing frontend dependencies..."
cd frontend
npm install --silent
echo "✓ Frontend ready"
cd ..

echo ""
echo "🚀 Starting servers..."
echo ""
echo "  Backend  → http://localhost:4000"
echo "  Frontend → http://localhost:3000"
echo ""
echo "📋 Login credentials:"
echo "  admin@saheli.in    / admin123   (Administrator)"
echo "  sharma@saheli.in   / biz123     (Business Owner)"
echo "  flair@saheli.in    / factory123 (Factory)"
echo "  sunita@saheli.in   / saheli123  (Saheli Worker)"
echo "  amit@saheli.in     / user123    (Customer)"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Start both in parallel
(cd backend  && npm run dev) &
BACKEND_PID=$!

sleep 2

(cd frontend && npm run dev) &
FRONTEND_PID=$!

# Wait for both
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo ''; echo 'Servers stopped.'; exit 0" INT
wait
