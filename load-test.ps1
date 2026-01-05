# Campus Coder Load Testing Script (PowerShell)
# Tests the deployment with simulated concurrent users

param(
    [string]$FrontendUrl = "http://localhost:3000",
    [string]$BackendUrl = "http://localhost:4000",
    [int]$ConcurrentUsers = 100,
    [int]$TotalRequests = 1000
)

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Campus Coder Load Testing" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Frontend URL: $FrontendUrl"
Write-Host "Backend URL: $BackendUrl"
Write-Host "Concurrent Users: $ConcurrentUsers"
Write-Host "Total Requests: $TotalRequests"
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Check if services are running
Write-Host "Checking if services are running..." -ForegroundColor Yellow

try {
    $healthCheck = Invoke-WebRequest -Uri "$BackendUrl/health" -UseBasicParsing -TimeoutSec 5
    Write-Host "✓ Backend is running" -ForegroundColor Green
} catch {
    Write-Host "✗ Backend is not responding at $BackendUrl" -ForegroundColor Red
    exit 1
}

try {
    $frontendCheck = Invoke-WebRequest -Uri $FrontendUrl -UseBasicParsing -TimeoutSec 5
    Write-Host "✓ Frontend is running" -ForegroundColor Green
} catch {
    Write-Host "✗ Frontend is not responding at $FrontendUrl" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Function to perform load test
function Test-Endpoint {
    param(
        [string]$Url,
        [string]$Name,
        [int]$Requests,
        [int]$Concurrent
    )
    
    Write-Host "Testing $Name with $Concurrent concurrent users..." -ForegroundColor Yellow
    
    $jobs = @()
    $requestsPerJob = [math]::Floor($Requests / $Concurrent)
    
    $startTime = Get-Date
    
    # Create concurrent jobs
    for ($i = 0; $i -lt $Concurrent; $i++) {
        $jobs += Start-Job -ScriptBlock {
            param($url, $count)
            $results = @{
                Success = 0
                Failed = 0
                TotalTime = 0
            }
            
            for ($j = 0; $j -lt $count; $j++) {
                try {
                    $reqStart = Get-Date
                    $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 10
                    $reqEnd = Get-Date
                    $results.TotalTime += ($reqEnd - $reqStart).TotalMilliseconds
                    
                    if ($response.StatusCode -eq 200) {
                        $results.Success++
                    } else {
                        $results.Failed++
                    }
                } catch {
                    $results.Failed++
                }
            }
            
            return $results
        } -ArgumentList $Url, $requestsPerJob
    }
    
    # Wait for all jobs to complete
    $jobs | Wait-Job | Out-Null
    
    $endTime = Get-Date
    $totalTime = ($endTime - $startTime).TotalSeconds
    
    # Collect results
    $totalSuccess = 0
    $totalFailed = 0
    $totalResponseTime = 0
    
    foreach ($job in $jobs) {
        $result = Receive-Job -Job $job
        $totalSuccess += $result.Success
        $totalFailed += $result.Failed
        $totalResponseTime += $result.TotalTime
        Remove-Job -Job $job
    }
    
    $totalRequests = $totalSuccess + $totalFailed
    $requestsPerSecond = [math]::Round($totalRequests / $totalTime, 2)
    $avgResponseTime = [math]::Round($totalResponseTime / $totalRequests, 2)
    
    Write-Host "✓ Test completed" -ForegroundColor Green
    Write-Host "  Total Requests: $totalRequests"
    Write-Host "  Successful: $totalSuccess"
    Write-Host "  Failed: $totalFailed"
    Write-Host "  Requests per second: $requestsPerSecond"
    Write-Host "  Average response time: $avgResponseTime ms"
    Write-Host ""
    
    return @{
        Name = $Name
        TotalRequests = $totalRequests
        Success = $totalSuccess
        Failed = $totalFailed
        RequestsPerSecond = $requestsPerSecond
        AvgResponseTime = $avgResponseTime
    }
}

# Test 1: Frontend Load Test
Write-Host "Test 1: Frontend Load Test" -ForegroundColor Cyan
$frontendResult = Test-Endpoint -Url $FrontendUrl -Name "Frontend" -Requests $TotalRequests -Concurrent $ConcurrentUsers

# Test 2: Backend Health Endpoint
Write-Host "Test 2: Backend Health Endpoint" -ForegroundColor Cyan
$healthResult = Test-Endpoint -Url "$BackendUrl/health" -Name "Backend Health" -Requests $TotalRequests -Concurrent $ConcurrentUsers

# Test 3: Backend API Endpoint
Write-Host "Test 3: Backend API Endpoint (GET /api/colleges)" -ForegroundColor Cyan
$apiResult = Test-Endpoint -Url "$BackendUrl/api/colleges" -Name "Backend API" -Requests 500 -Concurrent 50

# Test 4: Code Execution Endpoint
Write-Host "Test 4: Code Execution Endpoint" -ForegroundColor Cyan
Write-Host "Testing with 10 concurrent users (lower due to Judge0 rate limits)..." -ForegroundColor Yellow

$executeUrl = "$BackendUrl/api/execute"
$body = @{
    code = "console.log('Hello, World!');"
    language = "javascript"
    stdin = ""
} | ConvertTo-Json

$executeJobs = @()
for ($i = 0; $i -lt 10; $i++) {
    $executeJobs += Start-Job -ScriptBlock {
        param($url, $body)
        $results = @{ Success = 0; Failed = 0 }
        
        for ($j = 0; $j -lt 10; $j++) {
            try {
                $response = Invoke-WebRequest -Uri $url -Method Post -Body $body -ContentType "application/json" -UseBasicParsing -TimeoutSec 15
                if ($response.StatusCode -eq 200) {
                    $results.Success++
                } else {
                    $results.Failed++
                }
            } catch {
                $results.Failed++
            }
        }
        return $results
    } -ArgumentList $executeUrl, $body
}

$executeJobs | Wait-Job | Out-Null

$executeSuccess = 0
$executeFailed = 0
foreach ($job in $executeJobs) {
    $result = Receive-Job -Job $job
    $executeSuccess += $result.Success
    $executeFailed += $result.Failed
    Remove-Job -Job $job
}

Write-Host "✓ Code execution test completed" -ForegroundColor Green
Write-Host "  Successful: $executeSuccess"
Write-Host "  Failed: $executeFailed"
Write-Host ""

# Summary
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Load Test Summary" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

$allResults = @($frontendResult, $healthResult, $apiResult)

foreach ($result in $allResults) {
    Write-Host "$($result.Name):" -ForegroundColor White
    Write-Host "  Requests per second: $($result.RequestsPerSecond)"
    Write-Host "  Average response time: $($result.AvgResponseTime) ms"
    Write-Host "  Failed requests: $($result.Failed)"
    Write-Host ""
}

Write-Host "Code Execution:" -ForegroundColor White
Write-Host "  Successful: $executeSuccess"
Write-Host "  Failed: $executeFailed"
Write-Host ""

# Evaluation
$allPassed = $true
foreach ($result in $allResults) {
    if ($result.Failed -gt 0) {
        $allPassed = $false
        Write-Host "⚠ Warning: $($result.Name) had failed requests" -ForegroundColor Yellow
    }
    if ($result.RequestsPerSecond -lt 50) {
        $allPassed = $false
        Write-Host "⚠ Warning: $($result.Name) requests per second is below 50" -ForegroundColor Yellow
    }
    if ($result.AvgResponseTime -gt 1000) {
        $allPassed = $false
        Write-Host "⚠ Warning: $($result.Name) average response time exceeds 1000ms" -ForegroundColor Yellow
    }
}

Write-Host ""
if ($allPassed) {
    Write-Host "✓ All load tests passed!" -ForegroundColor Green
} else {
    Write-Host "⚠ Some tests did not meet performance criteria" -ForegroundColor Yellow
    Write-Host "Review the results and consider:" -ForegroundColor Yellow
    Write-Host "  - Scaling backend instances (docker-compose up -d --scale backend=3)"
    Write-Host "  - Increasing server resources"
    Write-Host "  - Checking docker-compose logs for errors"
}

Write-Host ""
Write-Host "Load testing completed!" -ForegroundColor Green
