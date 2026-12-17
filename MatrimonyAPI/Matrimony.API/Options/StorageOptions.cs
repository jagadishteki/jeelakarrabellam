namespace Matrimony.API.Options;

public sealed class StorageOptions
{
    public const string SectionName = "Storage";

    public string UploadRootPath { get; set; } = string.Empty;
}
