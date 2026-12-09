$response = Invoke-WebRequest -Uri "http://localhost:8081/" -UseBasicParsing
Write-Output $response.Content