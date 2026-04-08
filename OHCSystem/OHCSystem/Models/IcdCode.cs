using System;
using System.Collections.Generic;

namespace OHCSystem.Models;

public partial class IcdCode
{
    public long Id { get; set; }

    public string ConditionName { get; set; } = null!;

    public string IcdCode1 { get; set; } = null!;

    public string? Notes { get; set; }
}
