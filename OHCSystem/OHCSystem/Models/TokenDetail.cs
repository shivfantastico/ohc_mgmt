using System;
using System.Collections.Generic;

namespace OHCSystem.Models;

public partial class TokenDetail
{
    public int Id { get; set; }

    public string Name { get; set; } = null!;

    public string EmployeeId { get; set; } = null!;

    public int TokenNo { get; set; }

    public DateTime CreatedDate { get; set; }

    public int Action { get; set; }
}
