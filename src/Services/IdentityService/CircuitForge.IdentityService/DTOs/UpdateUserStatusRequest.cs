using System.ComponentModel.DataAnnotations;

public class UpdateUserStatusRequest
{
    [Required]
    public bool IsActive { get; set; }
}