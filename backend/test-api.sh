#!/bin/bash

# Script untuk test semua endpoint backend
# Usage: chmod +x test-api.sh && ./test-api.sh

echo "=================================================="
echo "🧪 Testing Backend API Endpoints"
echo "=================================================="
echo ""

BASE_URL="http://localhost:5000/api"
TOKEN=""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test function
test_endpoint() {
    local method=$1
    local endpoint=$2
    local data=$3
    local token=$4
    local description=$5
    
    echo -e "${YELLOW}Testing:${NC} $description"
    echo "→ $method $endpoint"
    
    if [ "$method" == "GET" ]; then
        if [ -z "$token" ]; then
            response=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL$endpoint")
        else
            response=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL$endpoint" -H "Authorization: Bearer $token")
        fi
    elif [ "$method" == "POST" ]; then
        if [ -z "$token" ]; then
            response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL$endpoint" -H "Content-Type: application/json" -d "$data")
        else
            response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL$endpoint" -H "Content-Type: application/json" -H "Authorization: Bearer $token" -d "$data")
        fi
    elif [ "$method" == "PUT" ]; then
        response=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL$endpoint" -H "Content-Type: application/json" -H "Authorization: Bearer $token" -d "$data")
    elif [ "$method" == "DELETE" ]; then
        response=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL$endpoint" -H "Authorization: Bearer $token")
    fi
    
    http_code=$(echo "$response" | tail -n 1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" -ge 200 ] && [ "$http_code" -lt 300 ]; then
        echo -e "${GREEN}✓ Success ($http_code)${NC}"
        echo "$body" | jq '.' 2>/dev/null || echo "$body"
    elif [ "$http_code" -ge 400 ]; then
        echo -e "${RED}✗ Failed ($http_code)${NC}"
        echo "$body" | jq '.' 2>/dev/null || echo "$body"
    fi
    echo ""
}

echo "=================================================="
echo "1. AUTH ENDPOINTS"
echo "=================================================="
echo ""

# Register new user for testing
TIMESTAMP=$(date +%s)
test_endpoint "POST" "/auth/register" \
    "{\"name\":\"Test User $TIMESTAMP\",\"email\":\"testuser$TIMESTAMP@test.com\",\"password\":\"Test1234!\",\"roleId\":3}" \
    "" \
    "Register new User"

# Login as Admin
echo "Logging in as Admin..."
login_response=$(curl -s -X POST "$BASE_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"email":"admin@multiartha.com","password":"admin123"}')

ADMIN_TOKEN=$(echo "$login_response" | jq -r '.data.token' 2>/dev/null || echo "$login_response" | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$ADMIN_TOKEN" ] || [ "$ADMIN_TOKEN" == "null" ]; then
    echo -e "${RED}✗ Failed to get admin token${NC}"
    echo "Response: $login_response"
    exit 1
fi

echo -e "${GREEN}✓ Admin login successful${NC}"
echo "Token: ${ADMIN_TOKEN:0:20}..."
echo ""

# Test auth endpoints
test_endpoint "POST" "/auth/login" \
    "{\"email\":\"admin@multiartha.com\",\"password\":\"admin123\"}" \
    "" \
    "Login Admin"

test_endpoint "GET" "/auth/me" "" "$ADMIN_TOKEN" "Get current user (Admin)"

echo "=================================================="
echo "2. PRODUCTS ENDPOINTS"
echo "=================================================="
echo ""

# Get all products
test_endpoint "GET" "/products" "" "$ADMIN_TOKEN" "Get all products (Admin)"

# Get product by ID
test_endpoint "GET" "/products/1" "" "$ADMIN_TOKEN" "Get product by ID (Admin)"

# Create product
test_endpoint "POST" "/products" \
    "{\"name\":\"Test Product $TIMESTAMP\",\"description\":\"Test description\",\"price\":50000,\"stock\":10}" \
    "$ADMIN_TOKEN" \
    "Create new product (Admin only)"

# Update product
test_endpoint "PUT" "/products/1" \
    "{\"name\":\"iPhone 15 Pro Max - Updated\",\"stock\":55}" \
    "$ADMIN_TOKEN" \
    "Update product (Admin only)"

# Sell product
test_endpoint "POST" "/products/1/sell" \
    "{\"quantity\":2}" \
    "$ADMIN_TOKEN" \
    "Sell product (Admin/Seller)"

# Test sell dengan quantity > stock (should fail)
test_endpoint "POST" "/products/1/sell" \
    "{\"quantity\":1000}" \
    "$ADMIN_TOKEN" \
    "Sell product with insufficient stock (should fail)"

echo "=================================================="
echo "3. USERS ENDPOINTS"
echo "=================================================="
echo ""

# Get all users
test_endpoint "GET" "/users" "" "$ADMIN_TOKEN" "Get all users (Admin only)"

# Get user by ID
test_endpoint "GET" "/users/1" "" "$ADMIN_TOKEN" "Get user by ID (Admin only)"

# Get all roles
test_endpoint "GET" "/users/roles" "" "$ADMIN_TOKEN" "Get all roles"

# Update user role
test_endpoint "PUT" "/users/2/role" \
    "{\"roleId\":2}" \
    "$ADMIN_TOKEN" \
    "Update user role (Admin only)"

echo "=================================================="
echo "4. PERMISSION TESTS"
echo "=================================================="
echo ""

# Login as Seller
echo "Logging in as Seller..."
seller_response=$(curl -s -X POST "$BASE_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"email":"seller@multiartha.com","password":"seller123"}')

SELLER_TOKEN=$(echo "$seller_response" | jq -r '.data.token' 2>/dev/null || echo "$seller_response" | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ ! -z "$SELLER_TOKEN" ] && [ "$SELLER_TOKEN" != "null" ]; then
    echo -e "${GREEN}✓ Seller login successful${NC}"
    echo ""
    
    # Seller should be able to view products
    test_endpoint "GET" "/products" "" "$SELLER_TOKEN" "Seller: View products (allowed)"
    
    # Seller should be able to sell
    test_endpoint "POST" "/products/2/sell" \
        "{\"quantity\":1}" \
        "$SELLER_TOKEN" \
        "Seller: Sell product (allowed)"
    
    # Seller should NOT be able to create product
    test_endpoint "POST" "/products" \
        "{\"name\":\"Unauthorized Product\",\"price\":10000,\"stock\":5}" \
        "$SELLER_TOKEN" \
        "Seller: Create product (should be denied)"
    
    # Seller should NOT be able to access users
    test_endpoint "GET" "/users" "" "$SELLER_TOKEN" "Seller: View users (should be denied)"
else
    echo -e "${YELLOW}⚠ Seller account not found, skipping seller tests${NC}"
fi

echo ""

# Login as User
echo "Logging in as User..."
user_response=$(curl -s -X POST "$BASE_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"email":"user@multiartha.com","password":"user123"}')

USER_TOKEN=$(echo "$user_response" | jq -r '.data.token' 2>/dev/null || echo "$user_response" | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ ! -z "$USER_TOKEN" ] && [ "$USER_TOKEN" != "null" ]; then
    echo -e "${GREEN}✓ User login successful${NC}"
    echo ""
    
    # User should be able to view products
    test_endpoint "GET" "/products" "" "$USER_TOKEN" "User: View products (allowed)"
    
    # User should NOT be able to sell
    test_endpoint "POST" "/products/1/sell" \
        "{\"quantity\":1}" \
        "$USER_TOKEN" \
        "User: Sell product (should be denied)"
    
    # User should NOT be able to create product
    test_endpoint "POST" "/products" \
        "{\"name\":\"Unauthorized Product\",\"price\":10000,\"stock\":5}" \
        "$USER_TOKEN" \
        "User: Create product (should be denied)"
else
    echo -e "${YELLOW}⚠ User account not found, skipping user tests${NC}"
fi

echo ""
echo "=================================================="
echo "✅ API Testing Complete!"
echo "=================================================="
