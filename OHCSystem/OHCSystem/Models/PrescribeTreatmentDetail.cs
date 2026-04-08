using System;
using System.Collections.Generic;

namespace OHCSystem.Models;

public partial class PrescribeTreatmentDetail
{
    public int Id { get; set; }

    public ulong PatientPersonalDetailsId { get; set; }

    public string? MedicineName { get; set; }

    public string? Frequency { get; set; }

    public string? Ointment { get; set; }

    public string? Eyedrop { get; set; }

    public string? IcdDiagnosis { get; set; }

    public string? InjectionsJson { get; set; }

    public string? BloodTest { get; set; }

    public string? Scan { get; set; }

    public string? TestScanRecommendation { get; set; }

    public string? ChiefComplaints { get; set; }

    public string? Instructions { get; set; }

    public string? FindingNotes { get; set; }

    public string? TreatmentPlan { get; set; }

    public string? ReviewNotes { get; set; }

    public string? ReferredHospitalType { get; set; }

    public string? SelectedPrivateHospital { get; set; }

    public string? MedicalFitnessStatus { get; set; }

    public DateTime CreatedDate { get; set; }

    public string? CreatedBy { get; set; }

    public virtual PatientPersonalDetail PatientPersonalDetails { get; set; } = null!;
}
