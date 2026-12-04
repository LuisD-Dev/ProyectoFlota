using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MantenimientoFlota.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class CompletarAvance2 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Diagnostico",
                table: "OrdenesMantenimiento",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "UmbralAvisoPreventivo",
                table: "CategoriasActivo",
                type: "decimal(5,2)",
                precision: 5,
                scale: 2,
                nullable: false,
                defaultValue: 80m);

            migrationBuilder.AddColumn<int>(
                name: "IntervaloPreventivoKm",
                table: "Activos",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "KilometrajeBasePreventivo",
                table: "Activos",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<decimal>(
                name: "UmbralAvisoPreventivo",
                table: "Activos",
                type: "decimal(5,2)",
                precision: 5,
                scale: 2,
                nullable: true);

            migrationBuilder.CreateTable(
                name: "EntradasStock",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    RepuestoId = table.Column<int>(type: "int", nullable: false),
                    Cantidad = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    Observacion = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    FechaUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UsuarioId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_EntradasStock", x => x.Id);
                    table.CheckConstraint("CK_Entradas_Cantidad", "[Cantidad] > 0");
                    table.ForeignKey(
                        name: "FK_EntradasStock_Repuestos_RepuestoId",
                        column: x => x.RepuestoId,
                        principalTable: "Repuestos",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_EntradasStock_Usuarios_UsuarioId",
                        column: x => x.UsuarioId,
                        principalTable: "Usuarios",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "LecturasActivo",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ActivoId = table.Column<int>(type: "int", nullable: false),
                    Kilometraje = table.Column<int>(type: "int", nullable: false),
                    FechaUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UsuarioId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_LecturasActivo", x => x.Id);
                    table.CheckConstraint("CK_Lecturas_Km", "[Kilometraje] >= 0");
                    table.ForeignKey(
                        name: "FK_LecturasActivo_Activos_ActivoId",
                        column: x => x.ActivoId,
                        principalTable: "Activos",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_LecturasActivo_Usuarios_UsuarioId",
                        column: x => x.UsuarioId,
                        principalTable: "Usuarios",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_EntradasStock_RepuestoId",
                table: "EntradasStock",
                column: "RepuestoId");

            migrationBuilder.CreateIndex(
                name: "IX_EntradasStock_UsuarioId",
                table: "EntradasStock",
                column: "UsuarioId");

            migrationBuilder.CreateIndex(
                name: "IX_LecturasActivo_ActivoId",
                table: "LecturasActivo",
                column: "ActivoId");

            migrationBuilder.CreateIndex(
                name: "IX_LecturasActivo_UsuarioId",
                table: "LecturasActivo",
                column: "UsuarioId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "EntradasStock");

            migrationBuilder.DropTable(
                name: "LecturasActivo");

            migrationBuilder.DropColumn(
                name: "Diagnostico",
                table: "OrdenesMantenimiento");

            migrationBuilder.DropColumn(
                name: "UmbralAvisoPreventivo",
                table: "CategoriasActivo");

            migrationBuilder.DropColumn(
                name: "IntervaloPreventivoKm",
                table: "Activos");

            migrationBuilder.DropColumn(
                name: "KilometrajeBasePreventivo",
                table: "Activos");

            migrationBuilder.DropColumn(
                name: "UmbralAvisoPreventivo",
                table: "Activos");
        }
    }
}
