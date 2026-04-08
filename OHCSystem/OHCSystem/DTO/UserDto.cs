namespace OHCSystem.DTO
{
    public class UserDto
    {
        public string EmailId { get; set; } = null!;
        public string Password { get; set; } = null!;
        public string Name { get; set; } = null!;

        public string? PhoneNo { get; set; }

        public string? Designation { get; set; }
        public int RoleId { get; set; }

        public List<int> PageId { get; set; } = new();

    }
}
