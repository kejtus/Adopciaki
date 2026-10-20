using Backend.Dtos;
using Backend.Endpoints;
using Backend.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;


var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(
        builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddValidation();

var app = builder.Build();

app.MapPetsEndpoints();
app.MapSpeciesEndpoints();
app.MapSheltersEndpoints();
app.MapTraitsEndpoints();

app.Run();
