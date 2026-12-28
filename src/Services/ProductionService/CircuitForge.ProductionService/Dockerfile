
# Build stage
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

WORKDIR /src

# Copy the complete solution source
COPY . .

# Restore dependencies
RUN dotnet restore "src/Services/ProductionService/CircuitForge.ProductionService/CircuitForge.ProductionService.csproj"

# Publish application
RUN dotnet publish "src/Services/ProductionService/CircuitForge.ProductionService/CircuitForge.ProductionService.csproj" \
    -c Release \
    -o /app/publish \
    /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final

RUN apt-get update \
    && apt-get install -y curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY --from=build /app/publish .

EXPOSE 8080

ENTRYPOINT ["dotnet", "CircuitForge.ProductionService.dll"]
