using System;
using System.Collections.Generic;

namespace OHCSystem.Models;

public partial class MedicineStock
{
    public ulong Id { get; set; }

    public string? Type { get; set; }

    public string? ExistingMedicine { get; set; }

    public string? NewMedicine { get; set; }

    public DateOnly ExpireDate { get; set; }

    public int CurrentStock { get; set; }

    public int UsedMedicine { get; set; }

    public int AvailableMedicine { get; set; }

    public string BatchNo { get; set; } = null!;

    public int NewStockAdded { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }
}
