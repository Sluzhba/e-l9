# Test script for cursor-based operations and aggregation API endpoints
# Requires PowerShell 7+ for proper JSON handling

$baseUrl = "http://localhost:3000"
$headers = @{
    "Content-Type" = "application/json"
    "Accept" = "application/json"
}

Write-Host "🚀 Testing Cursor-Based Operations and Aggregation API" -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Gray

# Function to make HTTP requests with error handling
function Invoke-ApiRequest {
    param(
        [string]$Method = "GET",
        [string]$Uri,
        [object]$Body = $null,
        [string]$Description
    )
    
    Write-Host "`n📡 $Description" -ForegroundColor Yellow
    Write-Host "   $Method $Uri" -ForegroundColor Gray
    
    try {
        $params = @{
            Uri = $Uri
            Method = $Method
            Headers = $headers
            TimeoutSec = 30
        }
        
        if ($Body) {
            $params.Body = ($Body | ConvertTo-Json -Depth 10)
            Write-Host "   Body: $($params.Body)" -ForegroundColor DarkGray
        }
        
        $response = Invoke-RestMethod @params
        Write-Host "✅ Success" -ForegroundColor Green
        
        # Pretty print JSON response
        $jsonOutput = $response | ConvertTo-Json -Depth 10
        Write-Host $jsonOutput -ForegroundColor White
        
        return $response
    }
    catch {
        Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
        if ($_.ErrorDetails) {
            Write-Host "   Details: $($_.ErrorDetails)" -ForegroundColor DarkRed
        }
        return $null
    }
}

# Test 1: Cursor-based user pagination
Write-Host "`n🔄 CURSOR-BASED OPERATIONS TESTS" -ForegroundColor Magenta
Write-Host "-" * 40 -ForegroundColor Gray

$response1 = Invoke-ApiRequest -Uri "$baseUrl/api/mongo/users/cursor?limit=2&sortBy=createdAt&order=desc" -Description "Get first page of users with cursor pagination"

if ($response1 -and $response1.data.cursor.next) {
    $nextCursor = $response1.data.cursor.next
    $response2 = Invoke-ApiRequest -Uri "$baseUrl/api/mongo/users/cursor?cursor=$nextCursor&limit=2&sortBy=createdAt&order=desc" -Description "Get next page using cursor"
}

# Test 2: Cursor-based article pagination with status filter
$response3 = Invoke-ApiRequest -Uri "$baseUrl/api/mongo/articles/cursor?limit=3&status=published&sortBy=publishedAt&order=desc" -Description "Get published articles with cursor pagination"

# Test 3: Stream-based processing (note: this will be a stream, so we'll just show the request)
Write-Host "`n🌊 Testing stream endpoint (will show initial connection only)" -ForegroundColor Blue
Write-Host "   GET $baseUrl/api/mongo/users/stream?batchSize=2" -ForegroundColor Gray
Write-Host "   Note: This endpoint returns Server-Sent Events stream" -ForegroundColor Yellow

# Test 4: User statistics aggregation
Write-Host "`n📊 AGGREGATION OPERATIONS TESTS" -ForegroundColor Magenta
Write-Host "-" * 40 -ForegroundColor Gray

$response4 = Invoke-ApiRequest -Uri "$baseUrl/api/mongo/users/stats" -Description "Get comprehensive user statistics"

# Test 5: Article statistics aggregation
$response5 = Invoke-ApiRequest -Uri "$baseUrl/api/mongo/articles/stats" -Description "Get comprehensive article statistics"

# Test 6: Complex user engagement analytics
$response6 = Invoke-ApiRequest -Uri "$baseUrl/api/mongo/analytics/user-engagement" -Description "Get user engagement analytics (complex aggregation)"

# Summary
Write-Host "`n📋 TEST SUMMARY" -ForegroundColor Cyan
Write-Host "-" * 20 -ForegroundColor Gray

$tests = @(
    @{ Name = "Cursor-based user pagination (first page)"; Result = if ($response1) { "✅ PASSED" } else { "❌ FAILED" } }
    @{ Name = "Cursor-based user pagination (next page)"; Result = if ($response2) { "✅ PASSED" } else { "❌ FAILED" } }
    @{ Name = "Cursor-based article pagination"; Result = if ($response3) { "✅ PASSED" } else { "❌ FAILED" } }
    @{ Name = "User statistics aggregation"; Result = if ($response4) { "✅ PASSED" } else { "❌ FAILED" } }
    @{ Name = "Article statistics aggregation"; Result = if ($response5) { "✅ PASSED" } else { "❌ FAILED" } }
    @{ Name = "User engagement analytics"; Result = if ($response6) { "✅ PASSED" } else { "❌ FAILED" } }
)

foreach ($test in $tests) {
    if ($test.Result -eq "✅ PASSED") {
        Write-Host "✅ $($test.Name)" -ForegroundColor Green
    } else {
        Write-Host "❌ $($test.Name)" -ForegroundColor Red
    }
}

Write-Host "`n🎯 Additional endpoints to explore:" -ForegroundColor Blue
Write-Host "   • Stream endpoint: GET $baseUrl/api/mongo/users/stream" -ForegroundColor Gray
Write-Host "   • Try different cursor parameters: sortBy, order, limit" -ForegroundColor Gray
Write-Host "   • Filter articles by status: ?status=published or ?status=draft" -ForegroundColor Gray

Write-Host "`n✨ Test completed!" -ForegroundColor Green