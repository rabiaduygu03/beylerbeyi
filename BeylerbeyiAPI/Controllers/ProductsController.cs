using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BeylerbeyiAPI.Controllers;

[ApiController]
//[Authorize]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly AppDbContext _db;

    public ProductsController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetProducts()
    {
        // DB şemasında bazı kolonlar (description/unit/imageUrl) yok görünüyor.
        // Bu yüzden yemeksepeti tarafı için sabit liste döndürerek UI/ürün eşleşmesini bozmuyoruz.
        var products = new[]
        {
            new ProductDto(
                1,
                "Profiterol (500 gr.)",
                "Profiterol",
                650,
                42,
                "500 gr. olarak servis edilir.",
                "Kutu",
                "https://images.deliveryhero.io/image/fd-tr/Products/69706864.jpg?width=900&height=675&quality=75"),
            new ProductDto(
                2,
                "Profiterol (750 gr.)",
                "Profiterol",
                975,
                34,
                "750 gr. olarak servis edilir.",
                "Kutu",
                "https://images.deliveryhero.io/image/fd-tr/Products/69706859.jpg?width=900&height=675&quality=75"),
            new ProductDto(
                3,
                "Profiterol (1 kg.)",
                "Profiterol",
                1300,
                28,
                "1 kg. olarak servis edilir.",
                "Kutu",
                "https://images.deliveryhero.io/image/fd-tr/Products/69707143.jpg?width=900&height=675&quality=75"),
            new ProductDto(
                4,
                "Profiterollu Mag",
                "Kup Tatli",
                380,
                26,
                "Tek kisilik porsiyon.",
                "Adet",
                "https://images.deliveryhero.io/image/fd-tr/products/26828095.jpg?width=900&height=675&quality=75"),
            new ProductDto(
                5,
                "Supangle",
                "Sutlu Tatli",
                360,
                24,
                "Tek kisilik porsiyon.",
                "Adet",
                "https://images.deliveryhero.io/image/fd-tr/Products/3641934.jpg?width=900&height=675&quality=75"),
            new ProductDto(
                6,
                "Su (50 cl.)",
                "Icecek",
                25,
                120,
                "Pet sise.",
                "Adet",
                "https://images.deliveryhero.io/image/fd-tr/products/3642027.jpg?width=900&height=675&quality=75"),
            new ProductDto(
                7,
                "Sizdirmaz Profiterol Kabi",
                "Bayi Malzemesi",
                12,
                500,
                "Paket servis icin sizdirmaz kapakli servis kabi.",
                "Adet",
                ""),
            new ProductDto(
                8,
                "Beylerbeyi Baskili Tasima Poseti",
                "Bayi Malzemesi",
                6,
                750,
                "Bayi teslimatlari icin marka baskili tasima poseti.",
                "Adet",
                ""),
            new ProductDto(
                9,
                "Karton Dis Paket Kutusu",
                "Bayi Malzemesi",
                18,
                320,
                "Toplu siparis ve vitrin sevkiyati icin koruyucu dis kutu.",
                "Adet",
                ""),
            new ProductDto(
                10,
                "Kagit Kasik ve Pecete Seti",
                "Bayi Malzemesi",
                4,
                1000,
                "Tek porsiyon servisler icin kasik ve pecete seti.",
                "Set",
                ""),
            new ProductDto(
                11,
                "Soguk Zincir Tasima Cantasi",
                "Bayi Malzemesi",
                240,
                35,
                "Kisa mesafe teslimatta soguk zinciri destekleyen tasima cantasi.",
                "Adet",
                ""),
            new ProductDto(
                12,
                "Beylerbeyi Urun Etiketi",
                "Bayi Malzemesi",
                2,
                2500,
                "Paket uzerine uygulanan marka ve tarih etiketi.",
                "Adet",
                "")
        };

        return Ok(products);
    }
}

public record ProductDto(
    int Id,
    string Name,
    string Category,
    decimal Price,
    int Stock,
    string Description,
    string Unit,
    string ImageUrl);

