using System;
using System.Collections.Generic;

namespace OHCSystem.Models;

public partial class Building
{
    public int Id { get; set; }

    public string Name { get; set; } = null!;

    public string? Address { get; set; }

    public bool? IsActive { get; set; }

    public DateTime CreatedAt { get; set; }
}
