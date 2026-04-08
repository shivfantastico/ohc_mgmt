namespace OHCSystem.DTO
{
    public class PersonalInnfoDto
    {
        public string WorkerType { get; set; } = "";
        public string EmployeeId { get; set; } = "";
        public string ContractorName { get; set; } = "";
        public string EmployeeFirstName { get; set; } = "";
        public string EmployeeLastName { get; set; } = "";
        public string Department { get; set; } = "";
        public string Designation { get; set; } = "";
        public string JobProfile { get; set; } = "";
        public string Location { get; set; } = "";
        public string DateOfJoining { get; set; } = "";
        public string BirthDate { get; set; } = "";
        public string Age { get; set; } = "";
        public string Gender { get; set; } = "";
        public string BloodGroup { get; set; } = "";
        public string Phone { get; set; } = "";
        public string Email { get; set; } = "";
        public string EmergencyContactNumber { get; set; } = "";
        public string Address { get; set; } = "";
        public string InsuranceDetails { get; set; } = "";
        public string PastMedicalHistory { get; set; } = "";
        public LifestyleDto Lifestyle { get; set; } = new();
        public string AllergyDetails { get; set; } = "";
        public string ProvisionalDiagnosis { get; set; } = "";
        public string FinalDiagnosis { get; set; } = "";

    }
}

public class LifestyleDto
{
    public bool Smoking { get; set; }
    public bool Drinking { get; set; }
    public bool Other { get; set; }
    public string OtherText { get; set; } = "";
}