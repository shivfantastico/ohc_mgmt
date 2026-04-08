namespace OHCSystem.DTO
{
    public class MedicineStockCreateDto
    {
        public string? Type { get; set; }
        public string? ExistingMedicine { get; set; }
        public string? NewMedicine { get; set; }
        public DateOnly ExpireDate { get; set; }
        public int CurrentStock { get; set; }
        public int AvailableMedicine { get; set; }
        public string BatchNo { get; set; } = string.Empty;
        public int UsedMedicine { get; set; }
        public int NewStockAdded { get; set; }
    }
}
