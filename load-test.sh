#!/bin/bash

# Campus Coder Load Testing Script
# Tests the deployment with simulated concurrent users

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
FRONTEND_URL="${FRONTEND_URL:-http://localhost:3000}"
BACKEND_URL="${BACKEND_URL:-http://localhost:4000}"
CONCURRENT_USERS="${CONCURRENT_USERS:-100}"
TOTAL_REQUESTS="${TOTAL_REQUESTS:-1000}"

echo "=========================================="
echo "Campus Coder Load Testing"
echo "=========================================="
echo "Frontend URL: $FRONTEND_URL"
echo "Backend URL: $BACKEND_URL"
echo "Concurrent Users: $CONCURRENT_USERS"
echo "Total Requests: $TOTAL_REQUESTS"
echo "=========================================="
echo ""

# Check if Apache Bench is installed
if ! command -v ab &> /dev/null; then
    echo -e "${RED}Error: Apache Bench (ab) is not installed${NC}"
    echo "Install with: sudo apt install apache2-utils"
    exit 1
fi

# Check if services are running
echo -e "${YELLOW}Checking if services are running...${NC}"
if ! curl -s "$BACKEND_URL/health" > /dev/null; then
    echo -e "${RED}Error: Backend is not responding at $BACKEND_URL${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Backend is running${NC}"

if ! curl -s "$FRONTEND_URL" > /dev/null; then
    echo -e "${RED}Error: Frontend is not responding at $FRONTEND_URL${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Frontend is running${NC}"
echo ""

# Test 1: Frontend Load Test
echo -e "${YELLOW}Test 1: Frontend Load Test${NC}"
echo "Testing with $CONCURRENT_USERS concurrent users..."
ab -n $TOTAL_REQUESTS -c $CONCURRENT_USERS "$FRONTEND_URL/" > frontend-load-test.txt 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Frontend load test completed${NC}"
    grep "Requests per second" frontend-load-test.txt
    grep "Time per request" frontend-load-test.txt | head -1
    grep "Failed requests" frontend-load-test.txt
else
    echo -e "${RED}✗ Frontend load test failed${NC}"
fi
echo ""

# Test 2: Backend Health Endpoint
echo -e "${YELLOW}Test 2: Backend Health Endpoint${NC}"
echo "Testing with $CONCURRENT_USERS concurrent users..."
ab -n $TOTAL_REQUESTS -c $CONCURRENT_USERS "$BACKEND_URL/health" > backend-health-test.txt 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Backend health endpoint test completed${NC}"
    grep "Requests per second" backend-health-test.txt
    grep "Time per request" backend-health-test.txt | head -1
    grep "Failed requests" backend-health-test.txt
else
    echo -e "${RED}✗ Backend health endpoint test failed${NC}"
fi
echo ""

# Test 3: Backend API Endpoint (Colleges)
echo -e "${YELLOW}Test 3: Backend API Endpoint (GET /api/colleges)${NC}"
echo "Testing with 50 concurrent users..."
ab -n 500 -c 50 "$BACKEND_URL/api/colleges" > backend-api-test.txt 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Backend API test completed${NC}"
    grep "Requests per second" backend-api-test.txt
    grep "Time per request" backend-api-test.txt | head -1
    grep "Failed requests" backend-api-test.txt
else
    echo -e "${RED}✗ Backend API test failed${NC}"
fi
echo ""

# Test 4: Code Execution Endpoint (if available)
echo -e "${YELLOW}Test 4: Code Execution Endpoint${NC}"
echo "Testing with 10 concurrent users (lower due to Judge0 rate limits)..."

# Create test payload
cat > test-payload.json << 'EOF'
{
  "code": "console.log('Hello, World!');",
  "language": "javascript",
  "stdin": ""
}
EOF

ab -n 100 -c 10 -p test-payload.json -T application/json \
  "$BACKEND_URL/api/execute" > backend-execute-test.txt 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Code execution test completed${NC}"
    grep "Requests per second" backend-execute-test.txt
    grep "Time per request" backend-execute-test.txt | head -1
    grep "Failed requests" backend-execute-test.txt
else
    echo -e "${YELLOW}⚠ Code execution test may have failed (this is expected if Judge0 is not configured)${NC}"
fi
echo ""

# Summary
echo "=========================================="
echo "Load Test Summary"
echo "=========================================="
echo ""
echo "Detailed results saved to:"
echo "  - frontend-load-test.txt"
echo "  - backend-health-test.txt"
echo "  - backend-api-test.txt"
echo "  - backend-execute-test.txt"
echo ""
echo -e "${GREEN}Load testing completed!${NC}"
echo ""
echo "Review the results to ensure:"
echo "  1. Failed requests: 0"
echo "  2. Requests per second: > 50"
echo "  3. Time per request: < 1000ms"
echo ""
echo "If any tests failed, check:"
echo "  - docker-compose logs -f"
echo "  - Resource usage: docker stats"
echo "  - Server capacity and scaling configuration"
echo ""

# Cleanup
rm -f test-payload.json

exit 0
