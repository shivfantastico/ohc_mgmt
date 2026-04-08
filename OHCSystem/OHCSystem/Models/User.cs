using System;
using System.Collections.Generic;

namespace OHCSystem.Models;

public partial class User
{
    public int Id { get; set; }

    public string Username { get; set; } = null!;

    public string Password { get; set; } = null!;

    public int RoleId { get; set; }

    public string? Name { get; set; }

    public string? Designation { get; set; }

    public string? PhoneNo { get; set; }

    public virtual ICollection<Pagesrole> Pagesroles { get; set; } = new List<Pagesrole>();

    public virtual Role Role { get; set; } = null!;
}
