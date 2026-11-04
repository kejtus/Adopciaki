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
    public DbSet<Species> Species => Set<Species>();
    public DbSet<Shelters> Shelters => Set<Shelters>();
    public DbSet<Trait> Traits => Set<Trait>();
    public DbSet<PetTraits> PetTraits => Set<PetTraits>();
    public DbSet<User> User => Set<User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        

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