namespace OHCSystem.DTO
{
    public class EmailReportRequest
    {
        public string EmployeeId { get; set; } = "";
        public string? Subject { get; set; }
        public bool IncludePdf { get; set; } = true;
    }
}
