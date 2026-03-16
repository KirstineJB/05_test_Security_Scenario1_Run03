using BackendAPI.Models;

namespace BackendAPI.Services;

public interface IDocumentService
{
    IEnumerable<Document> GetAll();
    (Document document, byte[] content)? GetContent(int id);
}
