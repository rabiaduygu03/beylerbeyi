# Build Stage
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build-env
WORKDIR /app

# Copy csproj files and restore dependencies
COPY src/Beylerbeyi.Domain/Beylerbeyi.Domain.csproj src/Beylerbeyi.Domain/
COPY src/Beylerbeyi.Application/Beylerbeyi.Application.csproj src/Beylerbeyi.Application/
COPY src/Beylerbeyi.Infrastructure/Beylerbeyi.Infrastructure.csproj src/Beylerbeyi.Infrastructure/
COPY src/BeylerbeyiAPI/BeylerbeyiAPI.csproj src/BeylerbeyiAPI/
RUN dotnet restore src/BeylerbeyiAPI/BeylerbeyiAPI.csproj

# Copy everything else and build
COPY . ./
RUN dotnet publish src/BeylerbeyiAPI/BeylerbeyiAPI.csproj -c Release -o out

# Runtime Stage
FROM mcr.microsoft.com/dotnet/aspnet:9.0
WORKDIR /app
COPY --from=build-env /app/out .

# Create uploads directory inside container wwwroot if it doesn't exist
RUN mkdir -p wwwroot/uploads

EXPOSE 8080
ENTRYPOINT ["dotnet", "BeylerbeyiAPI.dll"]
