using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Backend.Migrations
{
    /// <inheritdoc />
    public partial class UpdateShelterModel : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Shelter_name",
                table: "Shelters",
                newName: "ShelterName");

            migrationBuilder.AddColumn<int>(
                name: "AddressShelterAddressId",
                table: "Shelters",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateTable(
                name: "ShelterAddress",
                columns: table => new
                {
                    ShelterAddressId = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Street = table.Column<string>(type: "text", nullable: false),
                    City = table.Column<string>(type: "text", nullable: false),
                    PostalCode = table.Column<string>(type: "text", nullable: false),
                    Latitude = table.Column<double>(type: "double precision", nullable: false),
                    Longitude = table.Column<double>(type: "double precision", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ShelterAddress", x => x.ShelterAddressId);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Shelters_AddressShelterAddressId",
                table: "Shelters",
                column: "AddressShelterAddressId");

            migrationBuilder.AddForeignKey(
                name: "FK_Shelters_ShelterAddress_AddressShelterAddressId",
                table: "Shelters",
                column: "AddressShelterAddressId",
                principalTable: "ShelterAddress",
                principalColumn: "ShelterAddressId",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Shelters_ShelterAddress_AddressShelterAddressId",
                table: "Shelters");

            migrationBuilder.DropTable(
                name: "ShelterAddress");

            migrationBuilder.DropIndex(
                name: "IX_Shelters_AddressShelterAddressId",
                table: "Shelters");

            migrationBuilder.DropColumn(
                name: "AddressShelterAddressId",
                table: "Shelters");

            migrationBuilder.RenameColumn(
                name: "ShelterName",
                table: "Shelters",
                newName: "Shelter_name");
        }
    }
}
