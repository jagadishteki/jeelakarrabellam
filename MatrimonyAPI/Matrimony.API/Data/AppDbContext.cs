using Matrimony.API.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace Matrimony.API.Data;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<ProfileEntity> Profiles => Set<ProfileEntity>();
    public DbSet<ProfileActivityEntity> ProfileActivities => Set<ProfileActivityEntity>();
    public DbSet<BlockedNoEntity> BlockedNumbers => Set<BlockedNoEntity>();
    public DbSet<BlockedEmailEntity> BlockedEmails => Set<BlockedEmailEntity>();
    public DbSet<SubscriptionEntity> Subscriptions => Set<SubscriptionEntity>();
    public DbSet<EmailVerificationEntity> EmailVerifications => Set<EmailVerificationEntity>();
    public DbSet<FeaturedProfileSlotEntity> FeaturedProfileSlots => Set<FeaturedProfileSlotEntity>();
    public DbSet<ShortlistedEntity> Shortlisted => Set<ShortlistedEntity>();
    public DbSet<ViewedProfileEntity> ViewedProfiles => Set<ViewedProfileEntity>();
    public DbSet<HistoryEntity> History => Set<HistoryEntity>();
    public DbSet<ProfileRequestEntity> ProfileRequests => Set<ProfileRequestEntity>();
    public DbSet<ProfileReportEntity> ProfileReports => Set<ProfileReportEntity>();
    public DbSet<ConsultantEntity> Consultants => Set<ConsultantEntity>();
    public DbSet<StaffActivityEntity> StaffActivities => Set<StaffActivityEntity>();
    public DbSet<SuccessStoryEntity> SuccessStories => Set<SuccessStoryEntity>();

    public DbSet<ReligionEntity> Religions => Set<ReligionEntity>();
    public DbSet<CasteEntity> Castes => Set<CasteEntity>();
    public DbSet<GothramEntity> Gothrams => Set<GothramEntity>();
    public DbSet<StarEntity> Stars => Set<StarEntity>();
    public DbSet<PadamEntity> Padams => Set<PadamEntity>();
    public DbSet<RasiEntity> Rasis => Set<RasiEntity>();
    public DbSet<HeightEntity> Heights => Set<HeightEntity>();
    public DbSet<ComplexionEntity> Complexions => Set<ComplexionEntity>();
    public DbSet<BodyTypeEntity> BodyTypes => Set<BodyTypeEntity>();
    public DbSet<MaritalStatusEntity> MaritalStatuses => Set<MaritalStatusEntity>();
    public DbSet<QualificationEntity> Qualifications => Set<QualificationEntity>();
    public DbSet<OccupationEntity> Occupations => Set<OccupationEntity>();
    public DbSet<RegionEntity> Regions => Set<RegionEntity>();
    public DbSet<NativeDistrictEntity> NativeDistricts => Set<NativeDistrictEntity>();
    public DbSet<PostedByEntity> PostedByOptions => Set<PostedByEntity>();
    public DbSet<MatchingEntity> StarMatchings => Set<MatchingEntity>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        base.ConfigureConventions(configurationBuilder);
        // Legacy jeelakar_jb tables use varchar for all string columns except the 3 nvarchar auth columns below.
        // Without AreUnicode(false), EF Core sends nvarchar parameters causing CONVERT_IMPLICIT and disabling index seeks.
        configurationBuilder.Properties<string>().AreUnicode(false);
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("jeelakar_jb");

        modelBuilder.Entity<MatchingEntity>()
            .HasKey(m => new { m.Bride, m.Groom });

        modelBuilder.Entity<ProfileEntity>(entity =>
        {
            entity.Property(p => p.PasswordHash).IsUnicode(true);
            entity.Property(p => p.ResetTokenHash).IsUnicode(true);
        });

        modelBuilder.Entity<ConsultantEntity>(entity =>
        {
            entity.Property(c => c.PasswordHash).IsUnicode(true);
        });
    }
}
