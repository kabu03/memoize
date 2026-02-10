#!/bin/bash

BASE_URL="http://localhost:3001"
echo "Starting security verification against $BASE_URL..."

# 1. Check Security Headers
echo "----------------------------------------------------------------"
echo "1. Checking Security Headers..."
HEADERS=$(curl -s -I "$BASE_URL")

if echo "$HEADERS" | grep -q "Content-Security-Policy"; then
  echo "✅ Content-Security-Policy found"
else
  echo "❌ Content-Security-Policy MISSING"
fi

if echo "$HEADERS" | grep -q "X-Frame-Options: DENY"; then
  echo "✅ X-Frame-Options: DENY found"
else
  echo "❌ X-Frame-Options MISSING or incorrect"
fi

if echo "$HEADERS" | grep -q "X-Content-Type-Options: nosniff"; then
  echo "✅ X-Content-Type-Options: nosniff found"
else
  echo "❌ X-Content-Type-Options MISSING or incorrect"
fi

if echo "$HEADERS" | grep -q "Strict-Transport-Security"; then
  echo "✅ Strict-Transport-Security found"
else
  echo "❌ Strict-Transport-Security MISSING"
fi

if echo "$HEADERS" | grep -q "X-Powered-By"; then
  echo "❌ X-Powered-By header FOUND (should be removed)"
else
  echo "✅ X-Powered-By header ABSENT"
fi


# 2. Rate Limiting Test
echo "----------------------------------------------------------------"
echo "2. Testing Rate Limiting (10 reqs/min limit)..."
# We expect 401 for the first 10 requests (invalid key) and 429 for the 11th+
# Note: Since the middleware tracks IPs, and our test uses localhost, we are sharing the limit.
# We'll send 12 requests.
COUNT_429=0
for i in {1..12}; do
  STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE_URL/api/generate" \
    -H "Content-Type: application/json" \
    -H "X-Forwarded-For: 1.1.1.1" \
    -d '{"apiKey":"AIzaFAKEKEY12345678901234567890123","topic":"test"}')
  
  if [ "$STATUS" == "429" ]; then
    ((COUNT_429++))
  fi
done

if [ "$COUNT_429" -ge 1 ]; then
  echo "✅ Rate limiting functional (Got $COUNT_429 429 responses)"
else
  echo "❌ Rate limiting FAILED (Got $COUNT_429 429 responses)"
fi


# 3. Input Size Limit Test
echo "----------------------------------------------------------------"
echo "3. Testing Input Size Limits..."
# Generate a topic > 1000 chars
LARGE_TOPIC=$(printf 'x%.0s' {1..1001})
STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE_URL/api/generate" \
  -H "Content-Type: application/json" \
  -H "X-Forwarded-For: 2.2.2.2" \
  -d "{\"apiKey\":\"AIzaFAKEKEY12345678901234567890123\",\"topic\":\"$LARGE_TOPIC\"}")

if [ "$STATUS" == "400" ]; then
  echo "✅ Input size limit functional (Got 400 for large payload)"
else
  echo "❌ Input size limit FAILED (Got $STATUS for large payload)"
fi

echo "----------------------------------------------------------------"
echo "Verification Complete."
