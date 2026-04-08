using System;
using System.Collections.Generic;

namespace OHCSystem.Models;

public partial class Role
{
    public int Id { get; set; }

    public string Name { get; set; } = null!;

    public virtual ICollection<Pagesrole> Pagesroles { get; set; } = new List<Pagesrole>();

    public virtual ICollection<User> Users { get; set; } = new List<User>();
}
