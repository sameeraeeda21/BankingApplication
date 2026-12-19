# Builds and starts Kafka, the eight services and (unless -NoFrontend) the React app.
# Needs: Java 17+, Maven, Node, and MySQL running with the password in the application.yml files.
param(
    [switch]$SkipBuild,
    [switch]$NoFrontend,
    [string]$DbPrefix = ""   # e.g. -DbPrefix demo_ to use separate databases
)
$ErrorActionPreference = "Stop"
$root = $PSScriptRoot

# database login and token key (see secrets.env.example)
$secrets = "$root\secrets.env"
if (-not (Test-Path $secrets)) { throw "Create secrets.env first: copy secrets.env.example and fill it in." }
foreach ($line in Get-Content $secrets) {
  if ($line -match '^\s*([A-Z_]+)\s*=(.*)$') { Set-Item -Path "Env:$($Matches[1])" -Value $Matches[2].Trim() }
}
$run = Join-Path $root ".run"
New-Item -ItemType Directory -Force $run | Out-Null

if (Get-NetTCPConnection -State Listen -LocalPort 8080, 8761, 9092 -ErrorAction SilentlyContinue) {
    throw "Ports 8080, 8761 or 9092 are already in use. Run .\stop-all.ps1 first."
}

$services = "discovery-service", "api-gateway", "auth-service", "customer-service",
            "branch-service", "account-service", "transaction-service", "transfer-service"

if (-not $SkipBuild) {
    foreach ($s in $services) {
        Write-Host "Building $s"
        mvn -q -B -f "$root\backend\$s\pom.xml" clean package "-Dmaven.test.skip=true"
        if ($LASTEXITCODE -ne 0) { throw "Build failed: $s" }
    }
}

# Some Windows profiles cannot open Java sockets from the default temp folder
$env:JAVA_TOOL_OPTIONS = "-Djdk.net.unixdomain.tmpdir=$($env:USERPROFILE -replace '\\','/')"

# Kafka, run from the broker libraries that transfer-service already depends on for tests
$cpFile = "$run\kafka-classpath.txt"
if (-not (Test-Path $cpFile)) {
    mvn -q -B -f "$root\backend\transfer-service\pom.xml" dependency:build-classpath "-Dmdep.outputFile=$cpFile"
    if ($LASTEXITCODE -ne 0) { throw "Could not resolve the Kafka libraries" }
}
# pass the long classpath through the environment to stay under the command-line limit
$env:CLASSPATH = (Get-Content $cpFile -Raw).Trim()
$props = "$run\kafka.properties"
@"
process.roles=broker,controller
node.id=1
controller.quorum.voters=1@127.0.0.1:9093
listeners=PLAINTEXT://127.0.0.1:9092,CONTROLLER://127.0.0.1:9093
advertised.listeners=PLAINTEXT://127.0.0.1:9092
controller.listener.names=CONTROLLER
listener.security.protocol.map=PLAINTEXT:PLAINTEXT,CONTROLLER:PLAINTEXT
offsets.topic.replication.factor=1
transaction.state.log.replication.factor=1
transaction.state.log.min.isr=1
log.dirs=$($run -replace '\\','/')/kafka-data
"@ | Set-Content $props -Encoding ascii
if (-not (Test-Path "$run\kafka-data\meta.properties")) {
    java kafka.tools.StorageTool format -t MkU3OEVBNTcwNTJENDM2Qk -c $props | Out-Null
}
$ids = @()
$ids += (Start-Process java -ArgumentList "-Xmx384m", "kafka.Kafka", "`"$props`"" -WindowStyle Hidden -PassThru `
    -RedirectStandardOutput "$run\kafka.log" -RedirectStandardError "$run\kafka.err.log").Id
Remove-Item Env:CLASSPATH

foreach ($s in $services) {
    $jar = (Get-ChildItem "$root\backend\$s\target\*.jar" | Select-Object -First 1).FullName
    $argList = @("-Xmx256m", "-jar", "`"$jar`"")
    $db = $s -replace "-service", ""
    if ($DbPrefix -and $db -notin "discovery", "api-gateway") {
        $argList += "--spring.datasource.url=jdbc:mysql://localhost:3306/$DbPrefix$($db)?createDatabaseIfNotExist=true"
    }
    $ids += (Start-Process java -ArgumentList $argList -WindowStyle Hidden -PassThru `
        -RedirectStandardOutput "$run\$s.log" -RedirectStandardError "$run\$s.err.log").Id
    $ids | Set-Content "$run\pids.txt"
    Write-Host "Started $s"
    if ($s -eq "discovery-service") { Start-Sleep 12 }
}
Write-Host "Services take one to two minutes to find each other. Logs are in .run"

if (-not $NoFrontend) {
    Set-Location "$root\frontend"
    if (-not (Test-Path node_modules)) { npm install }
    npm start
}
