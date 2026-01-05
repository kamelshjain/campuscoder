#!/bin/bash

# Campus Coder Deployment Validation Script
# Validates that all deployment files are correctly configured

set -e

echo "=========================================="
echo "Campus Coder Deployment Validation"
echo "=========================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

ERRORS=0
WARNINGS=0

# Check if required files exist
echo "Checking required files..."

required_files=(
    "docker-compose.yml"
    "docker-compose.prod.yml"
    ".env.example"
    "backend/Dockerfile"
    "frontend/Dockerfile"
    "backend/package.json"
    "frontend/package.json"
    "README.md"
    "DEPLOYMENT_GUIDE.md"
    "DEPLOYMENT_QUICK_START.md"
)

for file in "${required_files[@]}"; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✓${NC} $file exists"
    else
        echo -e "${RED}✗${NC} $file is missing"
        ERRORS=$((ERRORS + 1))
    fi
done

echo ""

# Check if Docker is installed
echo "Checking Docker installation..."
if command -v docker &> /dev/null; then
    echo -e "${GREEN}✓${NC} Docker is installed"
    docker --version
else
    echo -e "${YELLOW}⚠${NC} Docker is not installed"
    WARNINGS=$((WARNINGS + 1))
fi

if command -v docker-compose &> /dev/null; then
    echo -e "${GREEN}✓${NC} Docker Compose is installed"
    docker-compose --version
else
    echo -e "${YELLOW}⚠${NC} Docker Compose is not installed"
    WARNINGS=$((WARNINGS + 1))
fi

echo ""

# Validate docker-compose.yml syntax
echo "Validating docker-compose.yml..."
if command -v docker-compose &> /dev/null; then
    if docker-compose -f docker-compose.yml config > /dev/null 2>&1; then
        echo -e "${GREEN}✓${NC} docker-compose.yml is valid"
    else
        echo -e "${RED}✗${NC} docker-compose.yml has syntax errors"
        ERRORS=$((ERRORS + 1))
    fi
    
    if docker-compose -f docker-compose.prod.yml config > /dev/null 2>&1; then
        echo -e "${GREEN}✓${NC} docker-compose.prod.yml is valid"
    else
        echo -e "${RED}✗${NC} docker-compose.prod.yml has syntax errors"
        ERRORS=$((ERRORS + 1))
    fi
else
    echo -e "${YELLOW}⚠${NC} Skipping docker-compose validation (not installed)"
fi

echo ""

# Check if .env file exists
echo "Checking environment configuration..."
if [ -f ".env" ]; then
    echo -e "${GREEN}✓${NC} .env file exists"
    
    # Check for required variables
    required_vars=(
        "SUPABASE_URL"
        "SUPABASE_SERVICE_KEY"
        "NEXT_PUBLIC_SUPABASE_URL"
        "NEXT_PUBLIC_SUPABASE_ANON_KEY"
        "JUDGE0_API_URL"
        "AI_SERVICE_URL"
    )
    
    for var in "${required_vars[@]}"; do
        if grep -q "^${var}=" .env; then
            value=$(grep "^${var}=" .env | cut -d'=' -f2)
            if [ -z "$value" ] || [[ "$value" == *"your-"* ]] || [[ "$value" == *"https://your-project"* ]]; then
                echo -e "${YELLOW}⚠${NC} $var is not configured (using placeholder)"
                WARNINGS=$((WARNINGS + 1))
            else
                echo -e "${GREEN}✓${NC} $var is configured"
            fi
        else
            echo -e "${RED}✗${NC} $var is missing from .env"
            ERRORS=$((ERRORS + 1))
        fi
    done
else
    echo -e "${YELLOW}⚠${NC} .env file not found (copy from .env.example)"
    WARNINGS=$((WARNINGS + 1))
fi

echo ""

# Check Dockerfile syntax
echo "Checking Dockerfiles..."

if [ -f "backend/Dockerfile" ]; then
    if grep -q "FROM node:18-alpine" backend/Dockerfile; then
        echo -e "${GREEN}✓${NC} Backend Dockerfile uses Node 18 Alpine"
    else
        echo -e "${YELLOW}⚠${NC} Backend Dockerfile may not use Node 18 Alpine"
        WARNINGS=$((WARNINGS + 1))
    fi
    
    if grep -q "multi-stage" backend/Dockerfile || grep -q "AS builder" backend/Dockerfile; then
        echo -e "${GREEN}✓${NC} Backend Dockerfile uses multi-stage build"
    else
        echo -e "${YELLOW}⚠${NC} Backend Dockerfile may not use multi-stage build"
        WARNINGS=$((WARNINGS + 1))
    fi
fi

if [ -f "frontend/Dockerfile" ]; then
    if grep -q "FROM node:18-alpine" frontend/Dockerfile; then
        echo -e "${GREEN}✓${NC} Frontend Dockerfile uses Node 18 Alpine"
    else
        echo -e "${YELLOW}⚠${NC} Frontend Dockerfile may not use Node 18 Alpine"
        WARNINGS=$((WARNINGS + 1))
    fi
    
    if grep -q "multi-stage" frontend/Dockerfile || grep -q "AS builder" frontend/Dockerfile; then
        echo -e "${GREEN}✓${NC} Frontend Dockerfile uses multi-stage build"
    else
        echo -e "${YELLOW}⚠${NC} Frontend Dockerfile may not use multi-stage build"
        WARNINGS=$((WARNINGS + 1))
    fi
fi

echo ""

# Check Next.js configuration
echo "Checking Next.js configuration..."
if [ -f "frontend/next.config.mjs" ]; then
    if grep -q "output.*standalone" frontend/next.config.mjs; then
        echo -e "${GREEN}✓${NC} Next.js configured for standalone output"
    else
        echo -e "${RED}✗${NC} Next.js not configured for standalone output"
        ERRORS=$((ERRORS + 1))
    fi
fi

echo ""

# Check documentation
echo "Checking documentation..."

docs=(
    "README.md"
    "DEPLOYMENT_GUIDE.md"
    "DEPLOYMENT_QUICK_START.md"
)

for doc in "${docs[@]}"; do
    if [ -f "$doc" ]; then
        lines=$(wc -l < "$doc")
        if [ "$lines" -gt 50 ]; then
            echo -e "${GREEN}✓${NC} $doc is comprehensive ($lines lines)"
        else
            echo -e "${YELLOW}⚠${NC} $doc may be incomplete ($lines lines)"
            WARNINGS=$((WARNINGS + 1))
        fi
    fi
done

echo ""

# Summary
echo "=========================================="
echo "Validation Summary"
echo "=========================================="
echo ""

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}✓ All checks passed!${NC}"
    echo ""
    echo "Your deployment configuration is ready."
    echo "Next steps:"
    echo "  1. Configure .env with your credentials"
    echo "  2. Run: docker-compose up -d"
    echo "  3. Run load tests: ./load-test.sh"
    exit 0
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}⚠ Validation completed with $WARNINGS warning(s)${NC}"
    echo ""
    echo "Your deployment configuration is mostly ready."
    echo "Review the warnings above and fix if necessary."
    exit 0
else
    echo -e "${RED}✗ Validation failed with $ERRORS error(s) and $WARNINGS warning(s)${NC}"
    echo ""
    echo "Please fix the errors above before deploying."
    exit 1
fi
