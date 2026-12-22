#!/usr/bin/env sh
set -e
cd "$(dirname "$0")/PharmacyApi"
dotnet tool update --global dotnet-ef --version "10.0.*"
export PATH="$PATH:$HOME/.dotnet/tools"
dotnet restore
[ -d Migrations ] || dotnet ef migrations add InitialCreate
dotnet run
