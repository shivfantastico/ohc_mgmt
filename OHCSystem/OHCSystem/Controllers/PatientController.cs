using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OHCSystem.DTO;
using OHCSystem.Models;
using System.Security.Claims;
using System.Text.Json;

namespace OHCSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PatientController : ControllerBase
    {
        private readonly OhcContext context;

        public PatientController(OhcContext context)
        {
            this.context = context;
        }

        // POST: /api/Patient/savepersonalinfo?employeeId=EMP001
        [HttpPost("savepersonalinfo")]
        public async Task<IActionResult> SavePersonalInfo([FromQuery] string employeeId, [FromBody] PersonalInnfoDto dto)
        {
            if (string.IsNullOrWhiteSpace(employeeId))
                return BadRequest("employeeId is required");

            var id = employeeId.Trim();

            // 🔥 Check if already exists
            var exists = await context.PatientPersonalDetails
                .AnyAsync(x => x.EmployeeId == id);

            if (exists)
            {
                return Conflict(new
                {
                    message = "Employee already present",
                    employeeId = id
                });
            }

            // ✅ Create new record
            var row = new Models.PatientPersonalDetail
            {
                EmployeeId = id,
                WorkerType = dto.WorkerType ?? "",
                ContractorName = dto.ContractorName ?? "",
                EmployeeFirstName = dto.EmployeeFirstName ?? "",
                EmployeeLastName = dto.EmployeeLastName ?? "",
                Department = dto.Department ?? "",
                Designation = dto.Designation ?? "",
                JobProfile = dto.JobProfile ?? "",
                Location = dto.Location ?? "",
                Gender = dto.Gender ?? "",
                BloodGroup = dto.BloodGroup ?? "",
                Phone = dto.Phone ?? "",
                Email = dto.Email ?? "",
                EmergencyContactNumber = dto.EmergencyContactNumber ?? "",
                Address = dto.Address ?? "",
                InsuranceDetails = dto.InsuranceDetails ?? "",
                PastMedicalHistory = dto.PastMedicalHistory ?? "",
                AllergyDetails = dto.AllergyDetails ?? "",
                ProvisionalDiagnosis = dto.ProvisionalDiagnosis ?? "",
                FinalDiagnosis = dto.FinalDiagnosis ?? "",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            // Safe Date Parsing
            if (DateOnly.TryParse(dto.DateOfJoining, out var doj))
                row.DateOfJoining = doj;

            if (DateOnly.TryParse(dto.BirthDate, out var dob))
                row.BirthDate = dob;

            if (int.TryParse(dto.Age, out var age))
                row.Age = age;

            // Lifestyle
            row.Smoking = dto.Lifestyle?.Smoking ?? false;
            row.Drinking = dto.Lifestyle?.Drinking ?? false;
            row.OtherLifestyle = dto.Lifestyle?.Other ?? false;
            row.OtherLifestyleText = dto.Lifestyle?.OtherText ?? "";

            context.PatientPersonalDetails.Add(row);
            await context.SaveChangesAsync();

            return Ok(new
            {
                message = "Saved successfully",
                employeeId = id
            });
        }



        [HttpGet("searchemployee")]
        public async Task<IActionResult> SearchEmployee([FromQuery] string employeeId)
        {
            if (string.IsNullOrWhiteSpace(employeeId))
                return Ok("employee id is required");

            var id = employeeId.Trim();

            var exists = await context.PatientPersonalDetails
                .AsNoTracking()
                .AnyAsync(x => x.EmployeeId == id);

            if (!exists)
                return Ok("employee id not present, please add personal details");

            // keep this message as per your project wording
            return Ok("employee id present");
        }



        // POST: /api/Patient/saveprescribetreatment?employeeId=EMP001
        [HttpPost("saveprescribetreatment")]
        public async Task<IActionResult> SavePrescribeTreatment(
        [FromQuery] string employeeId,
        [FromBody] PrescribeTreatmentDto dto)
        {
            if (string.IsNullOrWhiteSpace(employeeId))
                return Ok("employee id is required");

            var empId = employeeId.Trim();

            // Find patient from personal details by employee id
            var patient = await context.PatientPersonalDetails
                .FirstOrDefaultAsync(x => x.EmployeeId == empId);

            if (patient == null)
                return Ok("employee id not present, please add personal details");

            var createdBy = User.FindFirstValue(ClaimTypes.Name)
               ?? User.FindFirstValue(ClaimTypes.NameIdentifier)
               ?? User.Identity?.Name
               ?? "Unknown";

            var entity = new PrescribeTreatmentDetail
            {
                PatientPersonalDetailsId = patient.Id, // FK
                MedicineName = dto.MedicineName ?? "",
                Frequency = dto.Frequency ?? "",
                InjectionsJson = JsonSerializer.Serialize(dto.Injections ?? new List<InjectionDto>()),
                BloodTest = dto.BloodTest ?? "",
                Scan = dto.Scan ?? "",
                TestScanRecommendation = dto.TestScanRecommendation ?? "",
                ChiefComplaints = dto.ChiefComplaints ?? "",
                Instructions = dto.Instructions ?? "",
                ReviewNotes = dto.ReviewNotes ?? "",
                ReferredHospitalType = dto.ReferredHospitalType ?? "",
                SelectedPrivateHospital = dto.SelectedPrivateHospital ?? "",
                MedicalFitnessStatus = dto.MedicalFitnessStatus ?? "",
                Ointment = dto.Ointment ?? "",
                Eyedrop = dto.Eyedrop ?? "",
                IcdDiagnosis = dto.IcdDiagnosis ?? "",
                FindingNotes = dto.FindingNotes ?? "",
                TreatmentPlan = dto.TreatmentPlan ?? "",
                CreatedBy = createdBy,
                CreatedDate = DateTime.UtcNow
            };

            context.PrescribeTreatmentDetails.Add(entity);


            // If employee exists in tokenDetails, set Action = 0
            var tokenRow = await context.TokenDetails
                .Where(t => t.EmployeeId == employeeId) // or t.EmployeeId == employeeId (as per your schema)
                .OrderByDescending(t => t.TokenNo)      // optional: update latest token
                .FirstOrDefaultAsync();

            if (tokenRow != null)
            {
                tokenRow.Action = 0; // if your column is Attend, use tokenRow.Attend = 0;
            }


            try
            {
                await context.SaveChangesAsync();
                return Ok("prescribe treatment saved successfully");
            }
            catch (DbUpdateException ex)
            {
                // Log ex + inner exception details
                var message = ex.InnerException?.Message ?? ex.Message;
                return BadRequest($"Save failed: {message}");
            }
            catch (Exception ex)
            {
                // Log ex
                return StatusCode(500, "Unexpected error while saving prescription.");
            }
        }


        //tokens save (enmployee no. and employee name) 
        [HttpPost("savetoken")]
        public async Task<IActionResult> SaveToken([FromBody] AddTokenDto req)
        {
            if (!ModelState.IsValid)
                return BadRequest("Invalid token data.");

            var name = req.Name?.Trim();
            var employeeNo = req.EmployeeNo?.Trim();

            if (string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(employeeNo))
                return BadRequest("Name and Employee No are required.");

            var now = DateTime.Now;
            var today = now.Date;

            // Ensure CreatedDate exists in TokenDetail and is DateTime
            var maxTodayTokenNo = await context.TokenDetails
                .Where(x => x.CreatedDate >= today && x.CreatedDate < today.AddDays(1))
                .MaxAsync(x => (int?)x.TokenNo) ?? 0;

            var token = new TokenDetail
            {
                Name = name,
                EmployeeId = employeeNo, // or EmployeeNo if that is your entity property
                TokenNo = maxTodayTokenNo + 1,
                CreatedDate = now,
                Action = 1
            };

            context.TokenDetails.Add(token);
            await context.SaveChangesAsync();

            return Ok(new
            {
                message = "Token saved successfully.",
                tokenNo = token.TokenNo
            });
        }



        //get tokens where action = 1
        [HttpGet("gettokens")]
        public async Task<IActionResult> GetTokens()
        {
            var tokens = await context.TokenDetails
                .Where(t => t.Action == 1)
                .OrderBy(t => t.TokenNo)
                .Select(t => new
                {
                    tokenNo = t.TokenNo,
                    name = t.Name,
                    employeeNo = t.EmployeeId,
                    date = t.CreatedDate.ToString("dd/MM/yyyy")
                })
                .ToListAsync();

            return Ok(tokens);
        }


        [HttpGet("getName")]
        public async Task<IActionResult> GetName([FromQuery] string employeeNo)
        {
            if (string.IsNullOrWhiteSpace(employeeNo))
                return BadRequest("employeeNo is required.");

            var data = await context.PatientPersonalDetails
                .AsNoTracking()
                .Where(x => x.EmployeeId == employeeNo) // or x.EmployeeNo == employeeNo
                .Select(x => new
                {
                    employeeName =
                        !string.IsNullOrWhiteSpace(x.ContractorName)
                            ? x.ContractorName
                            : ($"{x.EmployeeFirstName} {x.EmployeeLastName}").Trim()
                })
                .FirstOrDefaultAsync();

            if (data == null || string.IsNullOrWhiteSpace(data.employeeName))
                return NotFound("Employee not found.");

            return Ok(data); // { employeeName: "..." }
        }


        [HttpGet("getpersonalinfo")]
        public IActionResult GetPersonalInfo(string employeeId)
        {
            try
            {
                if (string.IsNullOrEmpty(employeeId))
                {
                    return BadRequest("Employee ID is required.");
                }

                // Assuming '_context' is your database context and 'PersonalInfos' is your table
                var data = context.PatientPersonalDetails.FirstOrDefault(p => p.EmployeeId == employeeId);

                if (data == null)
                {
                    return NotFound(new { message = "Personal information not found for this Employee ID." });
                }

                // If you stored Lifestyle as separate columns but the frontend expects an object, 
                // you might need to map it. Based on your Report.js, it uses direct properties.
                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }


        [HttpGet("getprescribetreatment")]
        public async Task<IActionResult> GetPrescribeTreatment([FromQuery] string employeeId)
        {
            if (string.IsNullOrWhiteSpace(employeeId))
                return BadRequest(new { message = "Employee ID is required." });

            var patient = await context.PatientPersonalDetails
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.EmployeeId == employeeId);

            if (patient == null)
                return NotFound(new { message = "Employee not found." });

            var todayUtc = DateTime.UtcNow.Date;



            var row = await context.PrescribeTreatmentDetails
                .AsNoTracking()
                .Where(x => x.PatientPersonalDetailsId == patient.Id)
                .OrderByDescending(x => x.CreatedDate)
                .FirstOrDefaultAsync();

            if (row == null)
                return NotFound(new { message = "Prescribe treatment not found." });

            var injections = string.IsNullOrWhiteSpace(row.InjectionsJson)
                ? new List<InjectionDto>()
                : JsonSerializer.Deserialize<List<InjectionDto>>(row.InjectionsJson) ?? new List<InjectionDto>();

            return Ok(new
            {
                medicineName = row.MedicineName,
                frequency = row.Frequency,
                injections,
                bloodTest = row.BloodTest,
                scan = row.Scan,
                testScanRecommendation = row.TestScanRecommendation,
                chiefComplaints = row.ChiefComplaints,
                instructions = row.Instructions,
                reviewNotes = row.ReviewNotes,
                referredHospitalType = row.ReferredHospitalType,
                selectedPrivateHospital = row.SelectedPrivateHospital,
                medicalFitnessStatus = row.MedicalFitnessStatus,
                ointment = row.Ointment,
                findingNotes = row.FindingNotes,
                treatmentPlan = row.TreatmentPlan,
                icdDiagnosis = row.IcdDiagnosis,
                eyedrop = row.Eyedrop
            });
        }


        [HttpGet("getICDCode")]
        public IActionResult getICDCode()
        {
            var data = context.IcdCodes.ToList();
            return Ok(data);
        }

    }
}
