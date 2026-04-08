using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OHCSystem.DTO;
using OHCSystem.Models;
using System;

namespace OHCSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MedicineController : ControllerBase
    {

        private readonly OhcContext _db;
        public MedicineController(OhcContext db) => _db = db;

        [HttpGet("getmedicinestock")]
        public async Task<IActionResult> GetMedicineStock()
        {
            var data = await _db.MedicineStocks
                .OrderByDescending(x => x.Id)
                .Select(x => new
                {
                    x.Id,
                    x.Type,
                    Medicine = !string.IsNullOrEmpty(x.ExistingMedicine) ? x.ExistingMedicine : x.NewMedicine,
                    x.BatchNo,
                    x.ExpireDate,                               
                    x.NewStockAdded,
                    x.UsedMedicine,               // DB value
                    AvailableStock = x.NewStockAdded + x.CurrentStock - x.UsedMedicine // calculated
                })
                .ToListAsync();

            return Ok(data);
        }


        [HttpPost("addmedicinestock")]
        public async Task<IActionResult> Create([FromBody] MedicineStockCreateDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.ExistingMedicine) && string.IsNullOrWhiteSpace(dto.NewMedicine))
                return BadRequest("Either existingMedicine or newMedicine is required.");

            if (!string.IsNullOrWhiteSpace(dto.ExistingMedicine) && !string.IsNullOrWhiteSpace(dto.NewMedicine))
                return BadRequest("Use only one: existingMedicine or newMedicine.");

            var type = string.IsNullOrWhiteSpace(dto.Type) ? null : dto.Type.Trim();
            var existingName = string.IsNullOrWhiteSpace(dto.ExistingMedicine) ? null : dto.ExistingMedicine.Trim();
            var newName = string.IsNullOrWhiteSpace(dto.NewMedicine) ? null : dto.NewMedicine.Trim();

            if (!string.IsNullOrWhiteSpace(existingName))
            {
                // 1) must exist in Medicine master table
                var existsInMaster = await _db.Medicines
                    .AnyAsync(m => m.MedicineName == existingName); // adjust column

                if (!existsInMaster)
                    return NotFound($"Medicine not found in master table: {existingName}");

                // 2) if already in stock, update; else insert
                var row = await _db.MedicineStocks
                    .FirstOrDefaultAsync(x => x.ExistingMedicine == existingName);

                if (row != null)
                {
                    row.Type = type ?? row.Type;
                    row.ExpireDate = dto.ExpireDate;
                    row.BatchNo = dto.BatchNo?.Trim() ?? row.BatchNo;
                    row.NewStockAdded = row.NewStockAdded + dto.NewStockAdded;
                    row.UsedMedicine = row.UsedMedicine + dto.UsedMedicine;
                    row.AvailableMedicine = (row.CurrentStock + row.NewStockAdded) - row.UsedMedicine;

                    await _db.SaveChangesAsync();
                    return Ok(new { message = "Medicine stock updated", id = row.Id });
                }

                var createExisting = new MedicineStock
                {
                    Type = type,
                    ExistingMedicine = existingName,
                    NewMedicine = null,
                    ExpireDate = dto.ExpireDate,
                    CurrentStock = dto.CurrentStock,
                    BatchNo = dto.BatchNo.Trim(),
                    UsedMedicine = dto.UsedMedicine,
                    NewStockAdded = dto.NewStockAdded,
                    AvailableMedicine = (dto.CurrentStock + dto.NewStockAdded) - dto.UsedMedicine
                };

                _db.MedicineStocks.Add(createExisting);
                await _db.SaveChangesAsync();
                return Ok(new { message = "Medicine stock saved", id = createExisting.Id });
            }

            // new medicine flow (not from master list)
            if (!string.IsNullOrWhiteSpace(newName))
            {
                // check if already in master
                var existsInMaster = await _db.Medicines
                    .AnyAsync(m => m.MedicineName == newName); // adjust column

                if (!existsInMaster)
                {
                    var master = new Medicine
                    {
                        MedicineName = newName,   // adjust column
                        Type = type
                    };

                    _db.Medicines.Add(master);
                    await _db.SaveChangesAsync();
                }
            }

            var create = new MedicineStock
            {
                Type = type,
                ExistingMedicine = null,
                NewMedicine = newName,
                ExpireDate = dto.ExpireDate,
                CurrentStock = dto.CurrentStock,
                BatchNo = dto.BatchNo.Trim(),
                UsedMedicine = dto.UsedMedicine,
                NewStockAdded = dto.NewStockAdded,
                AvailableMedicine = (dto.CurrentStock + dto.NewStockAdded) - dto.UsedMedicine
            };

            _db.MedicineStocks.Add(create);
            await _db.SaveChangesAsync();
            return Ok(new { message = "Medicine stock saved", id = create.Id });

        }




        [HttpGet("getmedicinebytype")]
        public async Task<IActionResult> GetMedicineByType([FromQuery] string type)
        {
            if (string.IsNullOrWhiteSpace(type))
                return BadRequest("type is required");

            var medicines = await _db.Medicines
                .Where(m => m.Type == type)
                .Select(m => new {
                    m.Id,
                    m.MedicineName,
                    m.Type
                })
                .ToListAsync();

            return Ok(medicines);
        }
    }
}
