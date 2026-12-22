using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PharmacyApi.Migrations
{
    /// <inheritdoc />
    public partial class AddPrescriptionImage : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "PrescriptionImageId",
                table: "OrderItems",
                type: "int",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "PrescriptionImages",
                columns: table => new
                {
                    PrescriptionImageId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CustomerId = table.Column<int>(type: "int", nullable: false),
                    Data = table.Column<byte[]>(type: "varbinary(max)", nullable: false),
                    ContentType = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PrescriptionImages", x => x.PrescriptionImageId);
                });

            migrationBuilder.CreateIndex(
                name: "IX_OrderItems_PrescriptionImageId",
                table: "OrderItems",
                column: "PrescriptionImageId");

            migrationBuilder.AddForeignKey(
                name: "FK_OrderItems_PrescriptionImages_PrescriptionImageId",
                table: "OrderItems",
                column: "PrescriptionImageId",
                principalTable: "PrescriptionImages",
                principalColumn: "PrescriptionImageId",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_OrderItems_PrescriptionImages_PrescriptionImageId",
                table: "OrderItems");

            migrationBuilder.DropTable(
                name: "PrescriptionImages");

            migrationBuilder.DropIndex(
                name: "IX_OrderItems_PrescriptionImageId",
                table: "OrderItems");

            migrationBuilder.DropColumn(
                name: "PrescriptionImageId",
                table: "OrderItems");
        }
    }
}
