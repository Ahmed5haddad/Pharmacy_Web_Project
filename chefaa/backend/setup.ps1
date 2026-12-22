$ErrorActionPreference = "Stop"
Set-Location "$PSScriptRoot/PharmacyApi"
dotnet tool update --global dotnet-ef --version "10.0.*"
dotnet restore
if (-not (Test-Path Migrations)) { dotnet ef migrations add InitialCreate }
dotnet run
