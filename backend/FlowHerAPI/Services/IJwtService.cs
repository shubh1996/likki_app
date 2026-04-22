using LikkiAPI.Models;

namespace LikkiAPI.Services;

public interface IJwtService
{
    string GenerateToken(User user);
}
