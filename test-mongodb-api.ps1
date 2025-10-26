# MongoDB CRUD API Test Suite
# Complete test suite for all CRUD operations
# 
# Usage:
#   .\api-tests.ps1              - run all tests
#   .\api-tests.ps1 -users       - only user tests  
#   .\api-tests.ps1 -articles    - only article tests
#   .\api-tests.ps1 -cleanup     - only cleanup data

param(
    [switch]$users,
    [switch]$articles,
    [switch]$cleanup,
    [switch]$help
)

if ($help) {
    Write-Host "MongoDB CRUD API Test Suite" -ForegroundColor Cyan
    Write-Host "Usage:" -ForegroundColor Yellow
    Write-Host "  .\api-tests.ps1              - Run all tests" -ForegroundColor Green
    Write-Host "  .\api-tests.ps1 -users       - Only user tests" -ForegroundColor Green
    Write-Host "  .\api-tests.ps1 -articles    - Only article tests" -ForegroundColor Green
    Write-Host "  .\api-tests.ps1 -cleanup     - Only cleanup tests" -ForegroundColor Green
    Write-Host "  .\api-tests.ps1 -help        - Show this help" -ForegroundColor Green
    exit 0
}

Write-Host "MongoDB CRUD API Test Suite" -ForegroundColor Cyan
Write-Host "===============================" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:3000/api/mongo"

# Cleanup function
function Remove-TestData {
    Write-Host "Cleaning up test data..." -ForegroundColor Yellow
    
    # Clean test users
    $cleanupFilter = @{
        filter = @{
            email = @{'$regex' = "example\.com$"}
        }
    } | ConvertTo-Json -Depth 3
    
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/users/deleteMany" -Method DELETE -ContentType "application/json" -Body $cleanupFilter
        Write-Host "Deleted $($response.data.deletedCount) test users" -ForegroundColor Green
    } catch {
        Write-Host "Error cleaning users: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    # Clean test articles  
    $articleCleanup = @{
        filter = @{
            title = @{'$regex' = "(Test|Guide)"}
        }
    } | ConvertTo-Json -Depth 3
    
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/articles/deleteMany" -Method DELETE -ContentType "application/json" -Body $articleCleanup
        Write-Host "Deleted $($response.data.deletedCount) test articles" -ForegroundColor Green
    } catch {
        Write-Host "Error cleaning articles: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# User tests function
function Test-Users {
    Write-Host "TESTING USER OPERATIONS" -ForegroundColor Magenta
    Write-Host ""
    
    # Test 1: Create a user
    Write-Host "Test 1: Creating a user" -ForegroundColor Yellow
    $userData = @{
        name = "Anna Kovalenko" 
        email = "anna@example.com"
        age = 29
        role = "user"
        phone = "+380671234567"
        preferences = @{
            theme = "dark"
            language = "uk" 
            notifications = $true
        }
    } | ConvertTo-Json -Depth 3

    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/users/insertOne" -Method POST -ContentType "application/json" -Body $userData
        Write-Host "Success: User created with ID $($response.data.insertedId)" -ForegroundColor Green
        $script:userId = $response.data.insertedId
    } catch {
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    }
    Write-Host ""

    # Test 2: Find users with filters
    Write-Host "Test 2: Finding users with filters" -ForegroundColor Yellow
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/users/find?role=user&fields=name,email,age&limit=3" -Method GET
        Write-Host "Found $($response.data.pagination.total) users:" -ForegroundColor Green
        $response.data.users | Select-Object name, email, age | Format-Table
    } catch {
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    }

    # Test 3: Create multiple users
    Write-Host "Test 3: Creating multiple users" -ForegroundColor Yellow
    $multipleUsers = @{
        users = @(
            @{
                name = "Petro Melnyk"
                email = "petro@example.com" 
                age = 35
                role = "admin"
                phone = "+380991234567"
            },
            @{
                name = "Irina Savchenko"
                email = "irina@example.com"
                age = 27
                role = "user"
                phone = "+380501234567" 
            }
        )
    } | ConvertTo-Json -Depth 4

    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/users/insertMany" -Method POST -ContentType "application/json" -Body $multipleUsers
        Write-Host "Success: Created $($response.data.insertedCount) users" -ForegroundColor Green
    } catch {
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    }
    Write-Host ""

    # Test 4: Update user (if we have ID)
    if ($script:userId) {
        Write-Host "Test 4: Updating user" -ForegroundColor Yellow
        $updateData = @{
            update = @{
                age = 30
                preferences = @{theme = "light"}
            }
        } | ConvertTo-Json -Depth 3

        try {
            $response = Invoke-RestMethod -Uri "$baseUrl/users/$($script:userId)/updateOne" -Method PUT -ContentType "application/json" -Body $updateData
            Write-Host "Success: Updated $($response.data.modifiedCount) user(s)" -ForegroundColor Green
        } catch {
            Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
        }
        Write-Host ""
    }

    # Test 5: Bulk update
    Write-Host "Test 5: Bulk update users" -ForegroundColor Yellow
    $bulkUpdate = @{
        filter = @{role = "user"}
        update = @{"preferences.notifications" = $true}
    } | ConvertTo-Json -Depth 3

    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/users/updateMany" -Method PUT -ContentType "application/json" -Body $bulkUpdate
        Write-Host "Success: Updated $($response.data.modifiedCount) users" -ForegroundColor Green
    } catch {
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red  
    }
    Write-Host ""
}

# Article tests function
function Test-Articles {
    Write-Host "TESTING ARTICLE OPERATIONS" -ForegroundColor Magenta
    Write-Host ""
    
    # Test 1: Create an article
    Write-Host "Test 1: Creating an article" -ForegroundColor Yellow
    $articleData = @{
        title = "Guide to Node.js and MongoDB"
        content = "Detailed guide on how to create modern web applications using Node.js and MongoDB. The article covers database basics, API endpoints creation and data validation."
        category = "development"
        tags = @("nodejs", "mongodb", "javascript", "backend")
        status = "published" 
        featured = $true
        metadata = @{
            author = "Anna Kovalenko"
            readTime = 8
        }
    } | ConvertTo-Json -Depth 3

    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/articles/insertOne" -Method POST -ContentType "application/json" -Body $articleData
        Write-Host "Success: Article created with ID $($response.data.insertedId)" -ForegroundColor Green
        $script:articleId = $response.data.insertedId
    } catch {
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    }
    Write-Host ""

    # Test 2: Search articles
    Write-Host "Test 2: Searching articles" -ForegroundColor Yellow
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/articles/find?search=MongoDB&status=published&fields=title,category,metadata.author" -Method GET
        Write-Host "Found $($response.data.pagination.total) articles matching 'MongoDB':" -ForegroundColor Green
        $response.data.articles | Select-Object title, category, @{Name="author"; Expression={$_.metadata.author}} | Format-Table -Wrap
    } catch {
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    }

    # Test 3: Update article (if we have ID)
    if ($script:articleId) {
        Write-Host "Test 3: Updating article" -ForegroundColor Yellow
        $updateData = @{
            update = @{
                status = "draft"
                featured = $false
            }
        } | ConvertTo-Json -Depth 3

        try {
            $response = Invoke-RestMethod -Uri "$baseUrl/articles/$($script:articleId)/updateOne" -Method PUT -ContentType "application/json" -Body $updateData
            Write-Host "Success: Updated $($response.data.modifiedCount) article(s)" -ForegroundColor Green
        } catch {
            Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
        }
        Write-Host ""
    }

    # Test 4: Get all articles with projection
    Write-Host "Test 4: Getting all articles with projection" -ForegroundColor Yellow
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/articles/find?fields=title,status,featured,metadata.author&sort=createdAt&order=desc" -Method GET
        Write-Host "Found $($response.data.pagination.total) articles:" -ForegroundColor Green
        $response.data.articles | Select-Object title, status, featured, @{Name="author"; Expression={$_.metadata.author}} | Format-Table -Wrap
    } catch {
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Test validation errors
function Test-Validation {
    Write-Host "TESTING VALIDATION" -ForegroundColor Magenta
    Write-Host ""
    
    Write-Host "Test: Invalid user data" -ForegroundColor Yellow
    $invalidData = @{
        name = "A"
        email = "invalid-email" 
        age = 15
    } | ConvertTo-Json -Depth 2

    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/users/insertOne" -Method POST -ContentType "application/json" -Body $invalidData
        Write-Host "Unexpected success - should have failed validation" -ForegroundColor Red
    } catch {
        Write-Host "Expected validation error caught: Validation works correctly" -ForegroundColor Green
    }
    Write-Host ""
}

# Main execution logic
if ($cleanup) {
    Remove-TestData
    Write-Host "Cleanup completed!" -ForegroundColor Green
    exit 0
}

# Determine what to run
$runUsers = $true
$runArticles = $true
$runValidation = $true

if ($users) { 
    $runArticles = $false
    $runValidation = $false
}
if ($articles) { 
    $runUsers = $false  
    $runValidation = $false
}

# Run tests
if ($runUsers) { Test-Users }
if ($runArticles) { Test-Articles }
if ($runValidation) { Test-Validation }

# Summary
Write-Host ""
Write-Host "Test Summary" -ForegroundColor Cyan
Write-Host "===============" -ForegroundColor Cyan

if ($runUsers) {
    Write-Host "User tests: Completed" -ForegroundColor Green
} else {
    Write-Host "User tests: Skipped" -ForegroundColor Yellow
}

if ($runArticles) {
    Write-Host "Article tests: Completed" -ForegroundColor Green
} else {
    Write-Host "Article tests: Skipped" -ForegroundColor Yellow
}

if ($runValidation) {
    Write-Host "Validation tests: Completed" -ForegroundColor Green
} else {
    Write-Host "Validation tests: Skipped" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "All requested tests completed!" -ForegroundColor Green
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "   - Check server logs for detailed request information"
Write-Host "   - Use .\api-tests.ps1 -cleanup to remove test data"
Write-Host "   - Browse API: http://localhost:3000/api/mongo/users/find"
Write-Host "   - Full documentation: MONGODB_CRUD_API.md"