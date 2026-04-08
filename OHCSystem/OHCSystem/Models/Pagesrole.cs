using System;
using System.Collections.Generic;

namespace OHCSystem.Models;

public partial class Pagesrole
{
    public int Id { get; set; }

    public int RoleId { get; set; }

    public int PageId { get; set; }

    public int UserId { get; set; }

    public virtual Page Page { get; set; } = null!;

    public virtual Role Role { get; set; } = null!;

    public virtual User User { get; set; } = null!;
}
