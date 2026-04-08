using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OHCSystem.DTO;
using OHCSystem.Models;
using System;
using System.Security.Claims;
using System.Xml.Linq;

namespace OHCSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PagesController : ControllerBase
    {
        private readonly OhcContext _context;

        public PagesController(OhcContext context)
        {
            _context = context;
        }

        // GET: api/pages/role-pages
        [Authorize]
        [HttpGet("role-pages")]
        public IActionResult GetPagesForRole()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userIdClaim))
                return Unauthorized("UserId not found in token");

            int userId = int.Parse(userIdClaim);

            var pages = _context.Pagesroles
                .Include(pr => pr.Page)
                .Include(pr => pr.Role)
                .Where(pr => pr.UserId == userId)   // ✅ KEY CHANGE
                .Select(pr => new
                {
                    name = pr.Page.Name,
                    url = pr.Page.Url
                })
                .ToList();

            return Ok(pages);
        }


        //getting all pages
        [HttpGet("getPages")]
        public IActionResult Pages()
        {
            var data = _context.Pages.ToList();
            return Ok(data);
        }


        //getting all role
        [HttpGet("getRoles")]
        public IActionResult Roles()
        {
            var data = _context.Roles.ToList();
            return Ok(data);
        }


        [Authorize]
        [HttpGet("getUserName")]
        public async Task<IActionResult> UserName()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userIdClaim))
                return Unauthorized("UserId not found in token");

            int userId = int.Parse(userIdClaim);
            try{
                var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Id == userId);


                if (user == null)
                    return NotFound("User not found");

                return Ok(user);
            }
            catch (Exception ex){
                return BadRequest(ex.Message);
            }          
        }


        //save new user data
        [HttpPost("saveuser")]
        public async Task<IActionResult> SaveUser(UserDto dto)
        {
            if (dto == null)
                return BadRequest("DTO is null");

            if (dto.RoleId <= 0)
                return BadRequest("Invalid RoleId");

            if (dto.PageId == null || !dto.PageId.Any())
                return BadRequest("No pages selected");


            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                // 1️⃣ Save User
                var user = new User
                {
                    Name = dto.Name,
                    PhoneNo = dto.PhoneNo,
                    Designation = dto.Designation,
                    Username = dto.EmailId,
                    Password = dto.Password,
                    RoleId = dto.RoleId
                };

                _context.Users.Add(user);
                await _context.SaveChangesAsync();

                // 2️⃣ Save Role-Pages mapping
                var rolePages = dto.PageId.Select(pageId => new Pagesrole
                {
                    UserId = user.Id,
                    RoleId = dto.RoleId,
                    PageId = pageId
                }).ToList();

                _context.Pagesroles.AddRange(rolePages);
                await _context.SaveChangesAsync();

                await transaction.CommitAsync();

                return Ok(new
                {
                    message = "User & Role-Pages saved successfully",
                    userId = user.Id
                });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();

                return BadRequest(new
                {
                    message = "Save failed",
                    error = ex.Message,
                    inner = ex.InnerException?.Message
                });
            }
        }

    }

}
