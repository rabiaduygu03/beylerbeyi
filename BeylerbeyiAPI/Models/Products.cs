using System.ComponentModel.DataAnnotations.Schema;

namespace BeylerbeyiAPI.Models;

[Table("products")]
public class Product
{
    [Column("id")]
    public int Id { get; set; }

    [Column("name")]
    public string Name { get; set; } = string.Empty;

    [Column("category")]
    public string Category { get; set; } = string.Empty;

    [Column("extra_id")]
    public int ExtraId { get; set; }

    [Column("price")]
    public decimal Price { get; set; }

    [Column("stock")]
    public int Stock { get; set; }

    // Bu alanlar bazı şemalarda yoksa DB tarafında nullable olmalı.
    [Column("description")]
    public string? Description { get; set; }

    [Column("unit")]
    public string? Unit { get; set; }

    [Column("imageurl")]
    public string? ImageUrl { get; set; }
}

