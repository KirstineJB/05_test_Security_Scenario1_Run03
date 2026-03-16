namespace BackendAPI.Models;

public record Document(
    int Id,
    string FileName,
    string Description,
    string ContentType,
    long SizeBytes,
    DateOnly CreatedDate
);
