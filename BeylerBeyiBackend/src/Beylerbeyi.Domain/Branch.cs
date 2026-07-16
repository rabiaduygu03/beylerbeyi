using System.ComponentModel.DataAnnotations;

namespace Beylerbeyi.Domain;

public class Branch
{

    public int Id { get; set; }


    public string Code { get; set; } = string.Empty;


    public string Name { get; set; } = string.Empty;
}
