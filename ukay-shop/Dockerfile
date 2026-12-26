FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /source
COPY src/UkayShop.Api/UkayShop.Api.csproj src/UkayShop.Api/
RUN dotnet restore src/UkayShop.Api/UkayShop.Api.csproj
COPY src/UkayShop.Api/ src/UkayShop.Api/
RUN dotnet publish src/UkayShop.Api/UkayShop.Api.csproj -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
ENTRYPOINT ["dotnet", "UkayShop.Api.dll"]
