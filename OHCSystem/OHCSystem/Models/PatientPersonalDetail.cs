using System;
using System.Collections.Generic;

namespace OHCSystem.Models;

public partial class PatientPersonalDetail
{
    public ulong Id { get; set; }

    public string WorkerType { get; set; } = null!;

    public string EmployeeId { get; set; } = null!;

    public string? ContractorName { get; set; }

    public string? EmployeeFirstName { get; set; }

    public string? EmployeeLastName { get; set; }

    public string? Department { get; set; }

    public string? Designation { get; set; }

    public string? JobProfile { get; set; }

    public string? Location { get; set; }

    public DateOnly? DateOfJoining { get; set; }

    public DateOnly? BirthDate { get; set; }

    public int? Age { get; set; }

    public string? Gender { get; set; }

    public string? BloodGroup { get; set; }

    public string? Phone { get; set; }

    public string? Email { get; set; }

    public string? EmergencyContactNumber { get; set; }

    public string? Address { get; set; }

    public string? InsuranceDetails { get; set; }

    public string? PastMedicalHistory { get; set; }

    public bool Smoking { get; set; }

    public bool Drinking { get; set; }

    public bool OtherLifestyle { get; set; }

    public string? OtherLifestyleText { get; set; }

    public string? AllergyDetails { get; set; }

    public string? ProvisionalDiagnosis { get; set; }

    public string? FinalDiagnosis { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }

    public virtual ICollection<PrescribeTreatmentDetail> PrescribeTreatmentDetails { get; set; } = new List<PrescribeTreatmentDetail>();
}
