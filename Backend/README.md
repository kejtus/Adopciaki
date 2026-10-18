# Adopciaki Backend

Backend API aplikacji Adopciaki. Projekt korzysta z PostgreSQL i Entity Framework Core.

## Wymagania

- .NET SDK 10
- Docker z Docker Compose

## Uruchomienie bazy

W katalogu `Backend` uruchom:

```bash
docker compose up -d
```

Sprawdzenie statusu kontenera:

```bash
docker compose ps
```

Baza działa pod `localhost:5432` i używa następujących danych:

- baza: `adopciaki`
- użytkownik: `postgres`
- hasło: `narwal321`

Te wartości odpowiadają connection stringowi w `appsettings.json`.

Jeżeli port `5432` jest już zajęty przez lokalnego PostgreSQL, uruchom kontener na porcie `5433`:

```bash
POSTGRES_PORT=5433 docker compose up -d
```

W tym wariancie uruchom API z connection stringiem wskazującym port `5433`:

```bash
ConnectionStrings__DefaultConnection='Host=localhost;Port=5433;Database=adopciaki;Username=postgres;Password=narwal321' dotnet run
```

## Migracje bazy

Po uruchomieniu kontenera zastosuj migracje Entity Framework:

```bash
dotnet ef migrations add NazwaZmiany
dotnet ef database update
```

Przy bazie uruchomionej na porcie `5433` użyj:

```bash
ConnectionStrings__DefaultConnection='Host=localhost;Port=5433;Database=adopciaki;Username=postgres;Password=narwal321' dotnet ef database update
```

Jeżeli komenda `dotnet ef` nie jest dostępna, zainstaluj narzędzie raz:

```bash
dotnet tool install --global dotnet-ef
```

## Uruchomienie API

```bash
dotnet run
```

API będzie dostępne pod adresem `http://localhost:5243`.

## Zatrzymanie i usunięcie bazy

Samo zatrzymanie kontenera:

```bash
docker compose stop
```

Zatrzymanie i usunięcie kontenera:

```bash
docker compose down
```

Jeżeli użyto portu `5433`, zachowaj tę zmienną także przy zatrzymywaniu:

```bash
POSTGRES_PORT=5433 docker compose down
```

Usunięcie kontenera razem z danymi bazy:

```bash
docker compose down -v
```

Ostatnia komenda usuwa wolumen, więc wszystkie dane PostgreSQL zostaną bezpowrotnie skasowane.