using Backend.Dtos;
using Backend.Endpoints;


var builder = WebApplication.CreateBuilder(args);

builder.Services.AddValidation();

var app = builder.Build();

app.MapPetsEndpoints();

app.Run();
