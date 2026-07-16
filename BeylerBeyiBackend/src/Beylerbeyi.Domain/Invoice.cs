using System;

namespace Beylerbeyi.Domain;

public class Invoice
{
    public int Id { get; set; }
    public string InvoiceOwner { get; set; } = string.Empty;
    public string InvoiceNo { get; set; } = string.Empty;
    public DateTime InvoiceDate { get; set; }
    public decimal TotalAmount { get; set; }
    public string PaymentMethod { get; set; } = string.Empty;
    public int OrderId { get; set; }

    public virtual Order? Order { get; set; }
}
