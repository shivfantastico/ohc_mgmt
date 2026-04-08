namespace OHCSystem.DTO
{
    public class PrescribeTreatmentDto
    {
        public string? MedicineName { get; set; }
        public string? Frequency { get; set; }
        public List<InjectionDto>? Injections { get; set; }
        public string? BloodTest { get; set; }
        public string? Scan { get; set; }
        public string? TestScanRecommendation { get; set; }
        public string? ChiefComplaints { get; set; }
        public string? Instructions { get; set; }
        public string? ReviewNotes { get; set; }
        public string? ReferredHospitalType { get; set; }
        public string? SelectedPrivateHospital { get; set; }
        public string? MedicalFitnessStatus { get; set; }
        public string? Ointment { get; set; }
        public string? Eyedrop { get; set; }
        public string? IcdDiagnosis { get; set; }
        public string? FindingNotes { get; set; }
        public string? TreatmentPlan { get; set; }
        public string? CreatedBy { get; set; }
    }

    public class InjectionDto
    {
        public string? Injection { get; set; }
        public string? Dose { get; set; }
    }

    public class PatientPersonalDetail
    {
        public int Id { get; set; }
        public string EmployeeId { get; set; } = "";
    }
}
