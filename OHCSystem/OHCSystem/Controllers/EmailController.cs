using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using OHCSystem.DTO;
using OHCSystem.Models;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using System.Net;
using System.Net.Mail;


namespace OHCSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class EmailController : ControllerBase
    {
        private readonly OhcContext _context;
        private readonly SmtpSettings _smtp;

        public EmailController(OhcContext context, IOptions<SmtpSettings> smtp)
        {
            _context = context;
            _smtp = smtp.Value;
        }

        [HttpPost("emailreport")]
        public async Task<IActionResult> EmailReport([FromBody] EmailReportRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.EmployeeId))
                return BadRequest("EmployeeId is required.");

            var personal = await _context.PatientPersonalDetails
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.EmployeeId == request.EmployeeId);

            if (personal == null)
                return NotFound("Personal details not found.");

            var prescribe = await _context.PrescribeTreatmentDetails
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.PatientPersonalDetailsId == personal.Id);

            if (string.IsNullOrWhiteSpace(personal.Email))
                return BadRequest("Employee email not found.");

            byte[] pdfBytes = BuildReportPdf(personal, prescribe);

            using var msg = new MailMessage();
            msg.From = new MailAddress(_smtp.FromEmail);

            msg.To.Add(personal.Email);
            msg.Subject = string.IsNullOrWhiteSpace(request.Subject) ? "Medical Report" : request.Subject;
            msg.Body = "Please find the attached medical report.";

            if (request.IncludePdf)
            {
                msg.Attachments.Add(new Attachment(new MemoryStream(pdfBytes), "MedicalReport.pdf", "application/pdf"));
            }

            using var client = new SmtpClient(_smtp.Host, _smtp.Port)
            {
                EnableSsl = _smtp.EnableSsl,
                Credentials = new NetworkCredential(_smtp.Username, _smtp.Password)
            };

            await client.SendMailAsync(msg);

            return Ok("Report email with PDF sent successfully.");
        }

        private byte[] BuildReportPdf(OHCSystem.Models.PatientPersonalDetail personal, OHCSystem.Models.PrescribeTreatmentDetail? prescribe)
        {
            QuestPDF.Settings.License = LicenseType.Community;

            var displayName = personal.WorkerType == "Contractor"
                ? personal.ContractorName
                : $"{personal.EmployeeFirstName} {personal.EmployeeLastName}";

            var document = QuestPDF.Fluent.Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Size(PageSizes.A4);
                    page.Margin(20);
                    page.DefaultTextStyle(x => x.FontSize(12));

                    page.Content().Column(col =>
                    {
                        col.Item().Text("MEDICAL REPORT").FontSize(18).Bold().AlignCenter();
                        col.Item().LineHorizontal(1);

                        col.Item().Text($"Name: {displayName}");
                        col.Item().Text($"Employee ID: {personal.EmployeeId}");
                        col.Item().Text($"Department: {personal.Department}");
                        col.Item().Text($"Designation: {personal.Designation}");
                        col.Item().Text($"Job Profile: {personal.JobProfile}");
                        col.Item().Text($"Location: {personal.Location}");
                        col.Item().Text($"Age: {personal.Age}");
                        col.Item().Text($"Gender: {personal.Gender}");
                        col.Item().Text($"Blood Group: {personal.BloodGroup}");
                        col.Item().Text($"Phone: {personal.Phone}");

                        col.Item().LineHorizontal(1);
                        col.Item().Text("PRESCRIBE TREATMENT").Bold();

                        if (prescribe != null)
                        {
                            col.Item().Text($"Medicine: {prescribe.MedicineName}");
                            col.Item().Text($"Frequency: {prescribe.Frequency}");
                            col.Item().Text($"Blood Test: {prescribe.BloodTest}");
                            col.Item().Text($"Scan: {prescribe.Scan}");
                            col.Item().Text($"Test/Scan Recommendation: {prescribe.TestScanRecommendation}");
                            col.Item().Text($"Chief Complaints: {prescribe.ChiefComplaints}");
                            col.Item().Text($"Instructions: {prescribe.Instructions}");
                            col.Item().Text($"Review Notes: {prescribe.ReviewNotes}");
                            col.Item().Text($"Referred Hospital Type: {prescribe.ReferredHospitalType}");
                            col.Item().Text($"Private Hospital: {prescribe.SelectedPrivateHospital}");
                            col.Item().Text($"Medical Status: {prescribe.MedicalFitnessStatus}");
                        }
                        else
                        {
                            col.Item().Text("No prescribe treatment data found.");
                        }
                    });
                });
            });

            return document.GeneratePdf();
        }
    }
}
