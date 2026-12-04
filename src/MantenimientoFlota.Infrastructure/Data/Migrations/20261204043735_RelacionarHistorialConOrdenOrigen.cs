using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MantenimientoFlota.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class RelacionarHistorialConOrdenOrigen : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "OrdenOrigenId",
                table: "HistorialEstados",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_HistorialEstados_OrdenOrigenId",
                table: "HistorialEstados",
                column: "OrdenOrigenId");

            migrationBuilder.AddForeignKey(
                name: "FK_HistorialEstados_OrdenesMantenimiento_OrdenOrigenId",
                table: "HistorialEstados",
                column: "OrdenOrigenId",
                principalTable: "OrdenesMantenimiento",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_HistorialEstados_OrdenesMantenimiento_OrdenOrigenId",
                table: "HistorialEstados");

            migrationBuilder.DropIndex(
                name: "IX_HistorialEstados_OrdenOrigenId",
                table: "HistorialEstados");

            migrationBuilder.DropColumn(
                name: "OrdenOrigenId",
                table: "HistorialEstados");
        }
    }
}
