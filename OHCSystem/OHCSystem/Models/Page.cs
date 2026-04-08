using System;
using System.Collections.Generic;

namespace OHCSystem.Models;

public partial class Page
{
    public int Id { get; set; }

    public string Name { get; set; } = null!;

    public string Url { get; set; } = null!;

    public virtual ICollection<Pagesrole> Pagesroles { get; set; } = new List<Pagesrole>();
}
