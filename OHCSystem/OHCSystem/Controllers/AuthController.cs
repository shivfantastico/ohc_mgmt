using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using OHCSystem.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace OHCSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly OhcContext _context;

        public AuthController(OhcContext context)
        {
            _context = context;
        }

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginDto dto)
        {
            var user = _context.Users
                .Include(u => u.Role)
                .FirstOrDefault(u =>
                    u.Username == dto.Username &&
                    u.Password == dto.Password);

            if (user == null)
                return Unauthorized("Invalid credentials");

            if (user.Role == null)
                return Unauthorized("Role not assigned");

            // MUST MATCH Program.cs
            var key = new SymmetricSecurityKey(
    Encoding.UTF8.GetBytes("THIS_IS_A_VERY_LONG_SECRET_KEY_32_CHARS_MIN"));


            //var claims = new[]
            //{
            //    new Claim(JwtRegisteredClaimNames.Sub, user.Username),
            //    new Claim("id", user.Id.ToString()),
            //    new Claim(ClaimTypes.Role, user.Role.Name)
            //};
            var claims = new[]
            {
                 new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()), // ✅ FIX
                 new Claim(ClaimTypes.Name, user.Username),
                 new Claim(ClaimTypes.Role, user.Role.Name)
            };


            var token = new JwtSecurityToken(
                issuer: "MyApp",
                audience: "MyApp",
                claims: claims,
                expires: DateTime.UtcNow.AddHours(2),
                signingCredentials:
                    new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
            );

            return Ok(new
            {
                token = new JwtSecurityTokenHandler().WriteToken(token)
            });
        }
    }

    public class LoginDto
    {
        public string? Username { get; set; }
        public string? Password { get; set; }
    }

}
