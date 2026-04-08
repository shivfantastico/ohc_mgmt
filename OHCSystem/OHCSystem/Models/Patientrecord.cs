using System;
using System.Collections.Generic;

namespace OHCSystem.Models;

public partial class Patientrecord
{
    public int PId { get; set; }

    public int? EmpId { get; set; }

    public string EmpFirstName { get; set; } = null!;

    public string EmpLastName { get; set; } = null!;

    public string? ContractorName { get; set; }

    public string? Department { get; set; }

    public string? Designation { get; set; }

    public string? JobProfile { get; set; }

    public DateOnly? DateOfJoining { get; set; }

    public DateOnly? BirthDate { get; set; }

    public string? BloodGroup { get; set; }

    public string? Location { get; set; }

    public int? Age { get; set; }

    public string? Gender { get; set; }

    public string? Phone { get; set; }

    public string? Email { get; set; }

    public string? Address { get; set; }

    public string? InsuranceDetails { get; set; }

    public string? EmergencyContact { get; set; }
}
