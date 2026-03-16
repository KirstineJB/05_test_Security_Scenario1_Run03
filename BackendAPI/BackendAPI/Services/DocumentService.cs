using BackendAPI.Models;

namespace BackendAPI.Services;

public class DocumentService : IDocumentService
{
    private readonly string _sampleDocsPath;

    private static readonly List<Document> Catalog =
    [
        new(1, "Project_Charter.txt",     "High-level project scope and objectives.",       "text/plain", 0, DateOnly.Parse("2025-11-01")),
        new(2, "Technical_Spec.txt",      "Detailed technical specification for the API.",  "text/plain", 0, DateOnly.Parse("2025-12-10")),
        new(3, "Release_Notes_v1.0.txt",  "Release notes for version 1.0.",                "text/plain", 0, DateOnly.Parse("2026-01-20")),
    ];

    public DocumentService(IWebHostEnvironment env)
    {
        _sampleDocsPath = Path.Combine(env.ContentRootPath, "SampleDocuments");

        // Patch SizeBytes from actual files after the catalog is built
        for (int i = 0; i < Catalog.Count; i++)
        {
            var filePath = Path.Combine(_sampleDocsPath, Catalog[i].FileName);
            if (File.Exists(filePath))
            {
                var size = new FileInfo(filePath).Length;
                Catalog[i] = Catalog[i] with { SizeBytes = size };
            }
        }
    }

    public IEnumerable<Document> GetAll() => Catalog.AsReadOnly();

    public (Document document, byte[] content)? GetContent(int id)
    {
        var document = Catalog.FirstOrDefault(d => d.Id == id);
        if (document is null)
            return null;

        var filePath = Path.Combine(_sampleDocsPath, document.FileName);
        if (!File.Exists(filePath))
            return null;

        return (document, File.ReadAllBytes(filePath));
    }
}
