using Backend.Data;
using Backend.Dtos;
using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Backend.Endpoints;

public static class PetsEndpoints
{
    const string GetPetEndpoint = "GetPet";
    const int MaxPhotos = 6;

    public static void MapPetsEndpoints(this WebApplication web)
    {
        var pets = web.MapGroup("/pets");

        //GET ZWIERZETAS WSZYSTKIE
        pets.MapGet("/", async (bool? urgent, AppDbContext db) =>
        {
            IQueryable<Pet> query = db.Pets;
            if (urgent == true)
            {
                query = query.Where(pet => pet.IsUrgent && pet.petReservation == petReservations.Avaiable)
                    .OrderByDescending(pet => pet.PetId)
                    .Take(4);
            }

            return Results.Ok(await query.Select(pet => new
            {
                pet.PetId, pet.Name, pet.Description, pet.SpeciesId, pet.Age,
                pet.petStatus, pet.petReservation, pet.UserId, pet.ShelterId,
                CoverPhotoId = db.PetPhotos.Where(photo => photo.PetId == pet.PetId)
                    .OrderBy(photo => photo.PetPhotoId).Select(photo => (int?)photo.PetPhotoId).FirstOrDefault(),
            }).ToListAsync());
        });
        
        //GET ZWIERZETAS O PODANYM ID
        pets.MapGet("/{id:int}", async (int id, AppDbContext db) =>
        {
            var pet = await db.Pets.Where(pet => pet.PetId == id).Select(pet => new
            {
                pet.PetId, pet.Name, pet.Description, pet.SpeciesId, pet.Age,
                pet.petStatus, pet.petReservation, pet.UserId, pet.ShelterId,
                pet.IsUrgent,
                OwnerId = pet.Shelter == null ? pet.UserId : pet.Shelter.UserId,
                PhotoIds = db.PetPhotos.Where(photo => photo.PetId == pet.PetId)
                    .OrderBy(photo => photo.PetPhotoId).Select(photo => photo.PetPhotoId).ToList(),
            }).SingleOrDefaultAsync();
            return pet is null ? Results.NotFound() : Results.Ok(pet);
        }).WithName(GetPetEndpoint);

        //POST ZWIERZE
        pets.MapPost("/", async (AddPetDTO input, AppDbContext db, HttpContext context) =>
        {
            var owner = await UserEndpoints.GetCurrentUserAsync(db, context);
            if (owner is null || !await CanAssignAsync(db, owner, input.ShelterId))
                return Results.Forbid();

            var species = await db.Species.FindAsync(input.SpeciesId);
            if (species is null) return Results.BadRequest("Podany gatunek nie istnieje.");

            if (!TryParseDefined(input.Status, out petStatus status))
                return Results.BadRequest("Nieprawidłowy stan zdrowia zwierzęcia.");

            if (!TryParseDefined(input.Reservation, out petReservations reservation))
                return Results.BadRequest("Nieprawidłowy status rezerwacji.");

            var pet = new Pet
            {
                Name = input.Name,
                SpeciesId = input.SpeciesId,
                Species = species,
                Age = input.Age,
                petStatus = status,
                petReservation = reservation,
                ShelterId = input.ShelterId,
                UserId = owner.Role == UserRole.PrivateOwner ? owner.UserId : null,
            };

            db.Pets.Add(pet);
            await db.SaveChangesAsync();

            return Results.CreatedAtRoute(GetPetEndpoint, new { id = pet.PetId }, pet);
        }).RequireAuthorization();

        //PUT ZWIERZE
        pets.MapPut("/{id:int}", async (int id, UpdatePetStatusDTO input, AppDbContext db, HttpContext context) =>
        {
            var owner = await UserEndpoints.GetCurrentUserAsync(db, context);
            if (owner?.Role is not (UserRole.PrivateOwner or UserRole.ShelterOwner))
                return Results.Forbid();

            var pet = await OwnedPets(db, owner).SingleOrDefaultAsync(pet => pet.PetId == id);
            if (pet is null) return Results.NotFound();

            if (!await CanAssignAsync(db, owner, input.ShelterId)) return Results.Forbid();

            if (!TryParseDefined(input.Status, out petStatus status))
                return Results.BadRequest("Nieprawidłowy stan zdrowia zwierzęcia.");

            pet.ShelterId = input.ShelterId;
            pet.Age = input.Age;SingleOrDefaultAsync();
            pet.petStatus = status;

            await db.SaveChangesAsync();
            return Results.Ok(pet);
        }).RequireAuthorization();

        pets.MapPut("/{id:int}/profile", async (int id, UpdatePetProfileDTO input, AppDbContext db, HttpContext context) =>
        {
            var owner = await UserEndpoints.GetCurrentUserAsync(db, context);
            if (owner?.Role is not (UserRole.PrivateOwner or UserRole.ShelterOwner))
                return Results.Forbid();

            var pet = await OwnedPets(db, owner).SingleOrDefaultAsync(pet => pet.PetId == id);
            if (pet is null) return Results.NotFound();

            if (string.IsNullOrWhiteSpace(input.Name)) return Results.BadRequest("Podaj imię zwierzęcia.");
            if (!TryParseDefined(input.Status, out petStatus status))
                return Results.BadRequest("Nieprawidłowy stan zdrowia zwierzęcia.");
            if (!await db.Species.AnyAsync(species => species.SpeciesId == input.SpeciesId))
                return Results.BadRequest("Podany gatunek nie istnieje.");

            pet.Name = input.Name.Trim();
            pet.SpeciesId = input.SpeciesId;
            pet.Age = input.Age;
            pet.petStatus = status;
            pet.Description = input.Description?.Trim();
            if (input.IsUrgent is bool isUrgent) pet.IsUrgent = isUrgent;
            await db.SaveChangesAsync();
            return Results.NoContent();
        }).RequireAuthorization();

        pets.MapDelete("/{id:int}", async (int id, AppDbContext db, HttpContext context) =>
        {
            var owner = await UserEndpoints.GetCurrentUserAsync(db, context);
            if (owner?.Role is not (UserRole.PrivateOwner or UserRole.ShelterOwner))
                return Results.Forbid();

            var pet = await OwnedPets(db, owner).SingleOrDefaultAsync(pet => pet.PetId == id);
            if (pet is null) return Results.NotFound();

            db.Pets.Remove(pet);
            await db.SaveChangesAsync();
            return Results.NoContent();
        }).RequireAuthorization();
        MapPhotos(pets);
        MapReservations(pets);
    }

    private static void MapPhotos(RouteGroupBuilder pets)
    {
        pets.MapGet("/{id:int}/photos/{photoId:int}", async (int id, int photoId, AppDbContext db, HttpContext context) =>
        {
            var photo = await db.PetPhotos.SingleOrDefaultAsync(photo => photo.PetId == id && photo.PetPhotoId == photoId);
            if (photo is null) return Results.NotFound();

            context.Response.Headers.XContentTypeOptions = "nosniff";
            return Results.Bytes(photo.Image, photo.ContentType);
        });

        pets.MapPost("/{id:int}/photos", async (int id, AppDbContext db, HttpContext context) =>
        {
            var owner = await UserEndpoints.GetCurrentUserAsync(db, context);
            if (owner?.Role is not (UserRole.PrivateOwner or UserRole.ShelterOwner)) return Results.Forbid();
            if (!await OwnedPets(db, owner).AnyAsync(pet => pet.PetId == id)) return Results.NotFound();

            var slots = await db.PetPhotos.Where(photo => photo.PetId == id).Select(photo => photo.Slot).ToListAsync();
            var slot = Enumerable.Range(1, MaxPhotos).FirstOrDefault(slot => !slots.Contains(slot));
            if (slot == 0) return Results.Conflict("Profil może mieć maksymalnie sześć zdjęć.");

            if (context.Request.ContentLength > ImageUploads.MaxBytes)
                return Results.BadRequest("Zdjęcie może mieć maksymalnie 2 MB.");

            var buffer = new byte[ImageUploads.MaxBytes + 1];
            var length = await context.Request.Body.ReadAtLeastAsync(buffer, buffer.Length, false, context.RequestAborted);
            if (length > ImageUploads.MaxBytes) return Results.BadRequest("Zdjęcie może mieć maksymalnie 2 MB.");

            var image = buffer[..length];
            var type = ImageUploads.GetContentType(image);
            if (type is null) return Results.BadRequest("Wybierz zdjęcie PNG, JPG lub WebP.");

            var photo = new PetPhoto { PetId = id, Slot = slot, Image = image, ContentType = type };
            db.PetPhotos.Add(photo);
            try
            {
                await db.SaveChangesAsync();
            }
            catch (DbUpdateException error) when (error.InnerException is PostgresException
                { SqlState: PostgresErrorCodes.UniqueViolation or PostgresErrorCodes.ForeignKeyViolation })
            {
                return Results.Conflict("Galeria została zmieniona. Odśwież profil i spróbuj ponownie.");
            }

            return Results.Created($"/pets/{id}/photos/{photo.PetPhotoId}", new { photo.PetPhotoId });
        }).RequireAuthorization();

        pets.MapDelete("/{id:int}/photos/{photoId:int}", async (int id, int photoId, AppDbContext db, HttpContext context) =>
        {
            var owner = await UserEndpoints.GetCurrentUserAsync(db, context);
            if (owner?.Role is not (UserRole.PrivateOwner or UserRole.ShelterOwner)) return Results.Forbid();

            var owned = OwnedPets(db, owner).Where(pet => pet.PetId == id);
            var deleted = await db.PetPhotos.Where(photo => photo.PetPhotoId == photoId && owned.Any(pet => pet.PetId == photo.PetId))
                .ExecuteDeleteAsync();
            return deleted == 0 ? Results.NotFound() : Results.NoContent();
        }).RequireAuthorization();
    }

    private static void MapReservations(RouteGroupBuilder pets)
    {
        pets.MapGet("/reservations", async (AppDbContext db, HttpContext context) =>
        {
            var current = await UserEndpoints.GetCurrentUserAsync(db, context);
            if (current is null) return Results.Forbid();

            var reservations = db.PetReservations.AsQueryable();
            if (current.Role == UserRole.User)
                reservations = reservations.Where(reservation => reservation.RequesterId == current.UserId);
            else if (current.Role is UserRole.PrivateOwner or UserRole.ShelterOwner)
            {
                var owned = OwnedPets(db, current);
                reservations = reservations.Where(reservation => owned.Any(pet => pet.PetId == reservation.PetId));
            }
            else return Results.Forbid();

            return Results.Ok(await reservations.OrderByDescending(reservation => reservation.CreatedAt).Select(reservation => new
            {
                reservation.PetId,
                PetName = reservation.Pet.Name,
                reservation.CreatedAt,
                RequesterName = reservation.Requester.Name,
                RequesterEmail = reservation.Requester.UserEmail,
                RequesterPhone = reservation.Requester.UserNumber,
            }).ToListAsync());
        }).RequireAuthorization();

        pets.MapPost("/{id:int}/reservation", async (int id, AppDbContext db, HttpContext context) =>
        {
            var current = await UserEndpoints.GetCurrentUserAsync(db, context);
            if (current?.Role != UserRole.User) return Results.Forbid();

            await using var transaction = await db.Database.BeginTransactionAsync();
            var pet = await LockPetAsync(db, id);
            if (pet?.petReservation != petReservations.Avaiable)
                return Results.Conflict("Tego zwierzęcia nie można już zarezerwować.");

            var hasOwner = pet.ShelterId is int shelterId
                ? await db.Shelters.AnyAsync(shelter => shelter.SheltersId == shelterId && shelter.UserId != null)
                : pet.UserId != null;
            if (!hasOwner) return Results.Conflict("Tego zwierzęcia nie można zarezerwować.");

            pet.petReservation = petReservations.Reserved;
            db.PetReservations.Add(new PetReservation { PetId = id, RequesterId = current.UserId, CreatedAt = DateTimeOffset.UtcNow });
            await db.SaveChangesAsync();
            await transaction.CommitAsync();
            return Results.NoContent();
        }).RequireAuthorization();

        pets.MapDelete("/{id:int}/reservation", async (int id, AppDbContext db, HttpContext context) =>
        {
            var current = await UserEndpoints.GetCurrentUserAsync(db, context);
            if (current is null) return Results.Forbid();

            if (current.Role is not (UserRole.User or UserRole.PrivateOwner or UserRole.ShelterOwner))
                return Results.Forbid();

            await using var transaction = await db.Database.BeginTransactionAsync();
            var pet = await LockPetAsync(db, id);
            if (pet?.petReservation != petReservations.Reserved) return Results.NotFound();

            var reservation = await db.PetReservations.FindAsync(id);
            if (reservation is null) return Results.NotFound();

            var allowed = current.Role == UserRole.User
                ? reservation.RequesterId == current.UserId
                : await OwnedPets(db, current).AnyAsync(pet => pet.PetId == id);
            if (!allowed) return Results.NotFound();

            pet.petReservation = petReservations.Avaiable;
            db.PetReservations.Remove(reservation);
            await db.SaveChangesAsync();
            await transaction.CommitAsync();
            return Results.NoContent();
        }).RequireAuthorization();
    }

    private static async Task<Pet?> LockPetAsync(AppDbContext db, int id)
    {
        // Take the same lock for creating and releasing a reservation before reading its state.
        var pets = await db.Pets.FromSqlInterpolated(
            $"SELECT * FROM \"Pets\" WHERE \"PetId\" = {id} FOR UPDATE").ToListAsync();
        return pets.SingleOrDefault();
    }

    private static IQueryable<Pet> OwnedPets(AppDbContext db, User owner) =>
        owner.Role == UserRole.PrivateOwner
            ? db.Pets.Where(pet => pet.ShelterId == null && pet.UserId == owner.UserId)
            : db.Pets.Where(pet => pet.Shelter != null && pet.Shelter.UserId == owner.UserId);

    private static Task<bool> CanAssignAsync(AppDbContext db, User owner, int? shelterId) =>
        owner.Role switch
        {
            UserRole.PrivateOwner => Task.FromResult(shelterId is null),
            UserRole.ShelterOwner when shelterId.HasValue => db.Shelters.AnyAsync(
                shelter => shelter.SheltersId == shelterId && shelter.UserId == owner.UserId),
            _ => Task.FromResult(false),
        };

    private static bool TryParseDefined<T>(string value, out T parsed) where T : struct, Enum =>
        Enum.TryParse(value, true, out parsed) && Enum.IsDefined(parsed);
}
