using System;
using System.Collections.Generic;

namespace OHCSystem.Models;

public partial class Medicine
{
    public int Id { get; set; }

    public string? MedicineName { get; set; }

    public string Type { get; set; } = null!;
}
