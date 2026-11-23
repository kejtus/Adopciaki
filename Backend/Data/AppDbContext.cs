using Backend.Models;
using Backend.Dtos;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Net.Sockets;

namespace Backend.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<Pet> Pets => Set<Pet>();
    public DbSet<PetPhoto> PetPhotos => Set<PetPhoto>();
    public DbSet<PetReservation> PetReservations => Set<PetReservation>();
    public DbSet<Species> Species => Set<Species>();
    public DbSet<Shelters> Shelters => Set<Shelters>();
    public DbSet<ShelterNeed> ShelterNeeds => Set<ShelterNeed>();
    public DbSet<Trait> Traits => Set<Trait>();
    public DbSet<PetTraits> PetTraits => Set<PetTraits>();
    public DbSet<User> User => Set<User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<ShelterNeed>(need =>
        {
            need.Property(item => item.Description).HasMaxLength(300);
            need.HasOne(item => item.Shelter).WithMany().HasForeignKey(item => item.ShelterId);
            need.HasOne<User>().WithMany().HasForeignKey(item => item.DonorId).OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<PetPhoto>()
            .HasOne<Pet>()
            .WithMany()
            .HasForeignKey(photo => photo.PetId);

        modelBuilder.Entity<PetPhoto>()
            .HasIndex(photo => new { photo.PetId, photo.Slot })
            .IsUnique();

        modelBuilder.Entity<PetReservation>(reservation =>
        {
            reservation.HasKey(item => item.PetId);
            reservation.HasOne(item => item.Pet).WithOne()
                .HasForeignKey<PetReservation>(item => item.PetId);
            reservation.HasOne(item => item.Requester).WithMany()
                .HasForeignKey(item => item.RequesterId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<User>()
            .HasMany(user => user.PetsForAdoption)
            .WithOne()
            .HasForeignKey(pet => pet.UserId);

        modelBuilder.Entity<Shelters>()
            .HasMany(shelter => shelter.ShelterPets)
            .WithOne(pet => pet.Shelter)
            .HasForeignKey(pet => pet.ShelterId)
            .OnDelete(DeleteBehavior.Restrict);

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

        modelBuilder.Entity<User>()
            .OwnsOne(user => user.Address, address =>
        {
            address.ToTable("UserAddresses");
        });

        modelBuilder.Entity<Shelters>()
            .HasOne(shelter => shelter.User)
            .WithMany(user => user.Shelters)
            .HasForeignKey(shelter => shelter.UserId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<User>()
            .HasIndex(user => user.ClerkUserId)
            .IsUnique();
    }
}