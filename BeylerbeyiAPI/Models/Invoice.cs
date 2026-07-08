using System;
using System.ComponentModel.DataAnnotations.Schema;

namespace BeylerbeyiAPI.Models;

[Table("invoices")]
public class Invoice
{
    [Column("id")]
    public int Id { get; set; }

    [Column("invoice_owner")]
    public string InvoiceOwner { get; set; } = string.Empty;

    [Column("invoice_no")]
    public string InvoiceNo { get; set; } = string.Empty;

    [Column("invoice_date")]
    public DateTime InvoiceDate { get; set; }

    [Column("total_amount")]
    public decimal TotalAmount { get; set; }

    [Column("payment_method")]
    public string PaymentMethod { get; set; } = string.Empty;

    [Column("order_id")]
    public int OrderId { get; set; }

    // Navigation property
    [ForeignKey("OrderId")]
    public virtual Order? Order { get; set; }
}
