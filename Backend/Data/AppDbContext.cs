using Backend.Models;
using Backend.Dtos;
using Microsoft.EntityFrameworkCore;

namespace Backend.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<Pet> Pets => Set<Pet>();
    public DbSet<Species> Species => Set<Species>();
    public DbSet<Shelters> Shelters => Set<Shelters>();
    public DbSet<Owner> Owners => Set<Owner>();
    public DbSet<Trait> Traits => Set<Trait>();
    public DbSet<PetTraits> PetTraits => Set<PetTraits>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Owner>()
            .OwnsOne(owner => owner.Address);

        modelBuilder.Entity<Owner>()
            .HasMany(owner => owner.ListedPets)
            .WithOne(pet => pet.Owner)
            .HasForeignKey(pet => pet.OwnerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Owner>()
            .HasMany(owner => owner.Shelters)
            .WithOne(shelter => shelter.Owner)
            .HasForeignKey(shelter => shelter.OwnerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Shelters>()
            .HasMany(shelter => shelter.ShelterPets)
            .WithOne(pet => pet.Shelter)
            .HasForeignKey(pet => pet.ShelterId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Pet>()
            .ToTable(table => table.HasCheckConstraint(
                "CK_Pets_ExactlyOneListingSource",
                "(\"OwnerId\" IS NOT NULL AND \"ShelterId\" IS NULL) OR (\"OwnerId\" IS NULL AND \"ShelterId\" IS NOT NULL)"));

        modelBuilder.Entity<PetTraits>()
            .HasOne(x => x.Pet)
            .WithMany(x => x.PetTraits)
            .HasForeignKey(x => x.PetId);

        modelBuilder.Entity<PetTraits>()
            .HasOne(x => x.Trait)
            .WithMany(x => x.PetTraits)
            .HasForeignKey(x => x.TraitId);

        modelBuilder.Entity<PetTraits>()
            .HasIndex(x => new { x.PetId, x.TraitId })
            .IsUnique();
    }
}