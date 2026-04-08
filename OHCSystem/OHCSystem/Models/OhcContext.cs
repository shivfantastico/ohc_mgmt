using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using Pomelo.EntityFrameworkCore.MySql.Scaffolding.Internal;

namespace OHCSystem.Models;

public partial class OhcContext : DbContext
{
    public OhcContext()
    {
    }

    public OhcContext(DbContextOptions<OhcContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Building> Buildings { get; set; }

    public virtual DbSet<Efmigrationshistory> Efmigrationshistories { get; set; }

    public virtual DbSet<IcdCode> IcdCodes { get; set; }

    public virtual DbSet<Medicine> Medicines { get; set; }

    public virtual DbSet<MedicineStock> MedicineStocks { get; set; }

    public virtual DbSet<Page> Pages { get; set; }

    public virtual DbSet<Pagesrole> Pagesroles { get; set; }

    public virtual DbSet<PatientPersonalDetail> PatientPersonalDetails { get; set; }

    public virtual DbSet<PrescribeTreatmentDetail> PrescribeTreatmentDetails { get; set; }

    public virtual DbSet<Role> Roles { get; set; }

    public virtual DbSet<TokenDetail> TokenDetails { get; set; }

    public virtual DbSet<User> Users { get; set; }

//    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
//#warning To protect potentially sensitive information in your connection string, you should move it out of source code. You can avoid scaffolding the connection string by using the Name= syntax to read it from configuration - see https://go.microsoft.com/fwlink/?linkid=2131148. For more guidance on storing connection strings, see https://go.microsoft.com/fwlink/?LinkId=723263.
//        => optionsBuilder.UseMySql("server=localhost;port=3306;database=ohc;user=root;password=Admin@123", Microsoft.EntityFrameworkCore.ServerVersion.Parse("8.0.44-mysql"));

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder
            .UseCollation("utf8mb4_0900_ai_ci")
            .HasCharSet("utf8mb4");

        modelBuilder.Entity<Building>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("buildings");

            entity.HasIndex(e => e.IsActive, "idx_buildings_is_active");

            entity.HasIndex(e => e.Name, "uq_buildings_name").IsUnique();

            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.Address)
                .HasMaxLength(255)
                .HasColumnName("address");
            entity.Property(e => e.CreatedAt)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("timestamp")
                .HasColumnName("created_at");
            entity.Property(e => e.IsActive)
                .IsRequired()
                .HasDefaultValueSql("'1'")
                .HasColumnName("is_active");
            entity.Property(e => e.Name)
                .HasMaxLength(50)
                .HasColumnName("name");
        });

        modelBuilder.Entity<Efmigrationshistory>(entity =>
        {
            entity.HasKey(e => e.MigrationId).HasName("PRIMARY");

            entity.ToTable("__efmigrationshistory");

            entity.Property(e => e.MigrationId).HasMaxLength(150);
            entity.Property(e => e.ProductVersion).HasMaxLength(32);
        });

        modelBuilder.Entity<IcdCode>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("icd_codes");

            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.ConditionName)
                .HasMaxLength(255)
                .HasColumnName("condition_name");
            entity.Property(e => e.IcdCode1)
                .HasMaxLength(255)
                .HasColumnName("icd_code");
            entity.Property(e => e.Notes)
                .HasColumnType("text")
                .HasColumnName("notes");
        });

        modelBuilder.Entity<Medicine>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("medicine");

            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.MedicineName)
                .HasMaxLength(255)
                .HasColumnName("medicine_name");
            entity.Property(e => e.Type)
                .HasMaxLength(255)
                .HasColumnName("type");
        });

        modelBuilder.Entity<MedicineStock>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("medicine_stock");

            entity.HasIndex(e => e.BatchNo, "idx_batch_no");

            entity.HasIndex(e => e.ExpireDate, "idx_expire_date");

            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.AvailableMedicine).HasColumnName("available_medicine");
            entity.Property(e => e.BatchNo)
                .HasMaxLength(80)
                .HasColumnName("batch_no");
            entity.Property(e => e.CreatedAt)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("timestamp")
                .HasColumnName("created_at");
            entity.Property(e => e.CurrentStock).HasColumnName("current_stock");
            entity.Property(e => e.ExistingMedicine)
                .HasMaxLength(150)
                .HasColumnName("existing_medicine");
            entity.Property(e => e.ExpireDate).HasColumnName("expire_date");
            entity.Property(e => e.NewMedicine)
                .HasMaxLength(150)
                .HasColumnName("new_medicine");
            entity.Property(e => e.NewStockAdded).HasColumnName("new_stock_added");
            entity.Property(e => e.Type)
                .HasMaxLength(50)
                .HasColumnName("type");
            entity.Property(e => e.UpdatedAt)
                .ValueGeneratedOnAddOrUpdate()
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("timestamp")
                .HasColumnName("updated_at");
            entity.Property(e => e.UsedMedicine).HasColumnName("used_medicine");
        });

        modelBuilder.Entity<Page>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("pages");

            entity.Property(e => e.Name).HasMaxLength(100);
            entity.Property(e => e.Url).HasMaxLength(100);
        });

        modelBuilder.Entity<Pagesrole>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("pagesroles");

            entity.HasIndex(e => e.PageId, "fk_pagesroles_page");

            entity.HasIndex(e => e.RoleId, "fk_pagesroles_role");

            entity.HasIndex(e => e.UserId, "fk_pagesroles_user");

            entity.HasOne(d => d.Page).WithMany(p => p.Pagesroles)
                .HasForeignKey(d => d.PageId)
                .HasConstraintName("fk_pagesroles_page");

            entity.HasOne(d => d.Role).WithMany(p => p.Pagesroles)
                .HasForeignKey(d => d.RoleId)
                .HasConstraintName("fk_pagesroles_role");

            entity.HasOne(d => d.User).WithMany(p => p.Pagesroles)
                .HasForeignKey(d => d.UserId)
                .HasConstraintName("fk_pagesroles_user");
        });

        modelBuilder.Entity<PatientPersonalDetail>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("patient_personal_details");

            entity.HasIndex(e => e.EmployeeId, "uq_patient_personal_employee_id").IsUnique();

            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.Address)
                .HasColumnType("text")
                .HasColumnName("address");
            entity.Property(e => e.Age).HasColumnName("age");
            entity.Property(e => e.AllergyDetails)
                .HasColumnType("text")
                .HasColumnName("allergy_details");
            entity.Property(e => e.BirthDate).HasColumnName("birth_date");
            entity.Property(e => e.BloodGroup)
                .HasColumnType("enum('A+','A-','B+','B-','AB+','AB-','O+','O-')")
                .HasColumnName("blood_group");
            entity.Property(e => e.ContractorName)
                .HasMaxLength(100)
                .HasColumnName("contractor_name");
            entity.Property(e => e.CreatedAt)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("timestamp")
                .HasColumnName("created_at");
            entity.Property(e => e.DateOfJoining).HasColumnName("date_of_joining");
            entity.Property(e => e.Department)
                .HasMaxLength(30)
                .HasColumnName("department");
            entity.Property(e => e.Designation)
                .HasMaxLength(30)
                .HasColumnName("designation");
            entity.Property(e => e.Drinking).HasColumnName("drinking");
            entity.Property(e => e.Email)
                .HasMaxLength(150)
                .HasColumnName("email");
            entity.Property(e => e.EmergencyContactNumber)
                .HasMaxLength(20)
                .HasColumnName("emergency_contact_number");
            entity.Property(e => e.EmployeeFirstName)
                .HasMaxLength(30)
                .HasColumnName("employee_first_name");
            entity.Property(e => e.EmployeeId)
                .HasMaxLength(10)
                .HasColumnName("employee_id");
            entity.Property(e => e.EmployeeLastName)
                .HasMaxLength(30)
                .HasColumnName("employee_last_name");
            entity.Property(e => e.FinalDiagnosis)
                .HasColumnType("text")
                .HasColumnName("final_diagnosis");
            entity.Property(e => e.Gender)
                .HasColumnType("enum('Male','Female','Other')")
                .HasColumnName("gender");
            entity.Property(e => e.InsuranceDetails)
                .HasColumnType("text")
                .HasColumnName("insurance_details");
            entity.Property(e => e.JobProfile)
                .HasMaxLength(30)
                .HasColumnName("job_profile");
            entity.Property(e => e.Location)
                .HasMaxLength(150)
                .HasColumnName("location");
            entity.Property(e => e.OtherLifestyle).HasColumnName("other_lifestyle");
            entity.Property(e => e.OtherLifestyleText)
                .HasMaxLength(255)
                .HasColumnName("other_lifestyle_text");
            entity.Property(e => e.PastMedicalHistory)
                .HasColumnType("text")
                .HasColumnName("past_medical_history");
            entity.Property(e => e.Phone)
                .HasMaxLength(20)
                .HasColumnName("phone");
            entity.Property(e => e.ProvisionalDiagnosis)
                .HasColumnType("text")
                .HasColumnName("provisional_diagnosis");
            entity.Property(e => e.Smoking).HasColumnName("smoking");
            entity.Property(e => e.UpdatedAt)
                .ValueGeneratedOnAddOrUpdate()
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("timestamp")
                .HasColumnName("updated_at");
            entity.Property(e => e.WorkerType)
                .HasDefaultValueSql("'Employee'")
                .HasColumnType("enum('Employee','Contractor')")
                .HasColumnName("worker_type");
        });

        modelBuilder.Entity<PrescribeTreatmentDetail>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("prescribe_treatment_details");

            entity.HasIndex(e => e.PatientPersonalDetailsId, "FK_prescribe_treatment_patient_personal_details");

            entity.Property(e => e.BloodTest).HasMaxLength(100);
            entity.Property(e => e.CreatedBy)
                .HasMaxLength(60)
                .HasColumnName("created_by");
            entity.Property(e => e.CreatedDate)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("datetime");
            entity.Property(e => e.Eyedrop).HasMaxLength(255);
            entity.Property(e => e.FindingNotes)
                .HasMaxLength(255)
                .HasColumnName("finding_notes");
            entity.Property(e => e.Frequency).HasMaxLength(100);
            entity.Property(e => e.IcdDiagnosis)
                .HasMaxLength(100)
                .HasColumnName("Icd_diagnosis");
            entity.Property(e => e.MedicalFitnessStatus).HasMaxLength(200);
            entity.Property(e => e.MedicineName).HasMaxLength(200);
            entity.Property(e => e.Ointment).HasMaxLength(255);
            entity.Property(e => e.ReferredHospitalType).HasMaxLength(100);
            entity.Property(e => e.Scan).HasMaxLength(100);
            entity.Property(e => e.SelectedPrivateHospital).HasMaxLength(200);
            entity.Property(e => e.TreatmentPlan)
                .HasMaxLength(255)
                .HasColumnName("treatmentPlan");

            entity.HasOne(d => d.PatientPersonalDetails).WithMany(p => p.PrescribeTreatmentDetails)
                .HasForeignKey(d => d.PatientPersonalDetailsId)
                .HasConstraintName("FK_prescribe_treatment_patient_personal_details");
        });

        modelBuilder.Entity<Role>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("roles");

            entity.Property(e => e.Name).HasMaxLength(50);
        });

        modelBuilder.Entity<TokenDetail>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("token_details");

            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.Action)
                .HasDefaultValueSql("'1'")
                .HasColumnName("action");
            entity.Property(e => e.CreatedDate)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("datetime")
                .HasColumnName("created_date");
            entity.Property(e => e.EmployeeId)
                .HasMaxLength(50)
                .HasColumnName("employee_id");
            entity.Property(e => e.Name)
                .HasMaxLength(150)
                .HasColumnName("name");
            entity.Property(e => e.TokenNo).HasColumnName("token_no");
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("users");

            entity.HasIndex(e => e.RoleId, "fk_user_roles");

            entity.Property(e => e.Designation)
                .HasMaxLength(100)
                .HasColumnName("designation");
            entity.Property(e => e.Name)
                .HasMaxLength(100)
                .HasColumnName("name");
            entity.Property(e => e.Password).HasMaxLength(255);
            entity.Property(e => e.PhoneNo)
                .HasMaxLength(15)
                .HasColumnName("phone_no");
            entity.Property(e => e.Username).HasMaxLength(50);

            entity.HasOne(d => d.Role).WithMany(p => p.Users)
                .HasForeignKey(d => d.RoleId)
                .HasConstraintName("fk_user_roles");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
