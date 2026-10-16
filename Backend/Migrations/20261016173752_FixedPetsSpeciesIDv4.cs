using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Backend.Migrations
{
    /// <inheritdoc />
    public partial class FixedPetsSpeciesIDv4 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Pets_Shelters_ShelterID",
                table: "Pets");

            migrationBuilder.DropForeignKey(
                name: "FK_Pets_Species_SpeciesId",
                table: "Pets");

            migrationBuilder.RenameColumn(
                name: "ShelterID",
                table: "Pets",
                newName: "ShelterId");

            migrationBuilder.RenameIndex(
                name: "IX_Pets_ShelterID",
                table: "Pets",
                newName: "IX_Pets_ShelterId");

            migrationBuilder.AlterColumn<int>(
                name: "SpeciesId",
                table: "Pets",
                type: "integer",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "integer",
                oldNullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Pets_Shelters_ShelterId",
                table: "Pets",
                column: "ShelterId",
                principalTable: "Shelters",
                principalColumn: "SheltersId",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Pets_Species_SpeciesId",
                table: "Pets",
                column: "SpeciesId",
                principalTable: "Species",
                principalColumn: "SpeciesId",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Pets_Shelters_ShelterId",
                table: "Pets");

            migrationBuilder.DropForeignKey(
                name: "FK_Pets_Species_SpeciesId",
                table: "Pets");

            migrationBuilder.RenameColumn(
                name: "ShelterId",
                table: "Pets",
                newName: "ShelterID");

            migrationBuilder.RenameIndex(
                name: "IX_Pets_ShelterId",
                table: "Pets",
                newName: "IX_Pets_ShelterID");

            migrationBuilder.AlterColumn<int>(
                name: "SpeciesId",
                table: "Pets",
                type: "integer",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "integer");

            migrationBuilder.AddForeignKey(
                name: "FK_Pets_Shelters_ShelterID",
                table: "Pets",
                column: "ShelterID",
                principalTable: "Shelters",
                principalColumn: "SheltersId",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Pets_Species_SpeciesId",
                table: "Pets",
                column: "SpeciesId",
                principalTable: "Species",
                principalColumn: "SpeciesId");
        }
    }
}
