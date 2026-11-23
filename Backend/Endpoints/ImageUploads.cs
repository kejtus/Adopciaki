namespace Backend.Endpoints;

internal static class ImageUploads
{
    internal const int MaxBytes = 2 * 1024 * 1024;

    internal static string? GetContentType(ReadOnlySpan<byte> image)
    {
        if (image.StartsWith(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 }))
            return "image/png";

        if (image.StartsWith(new byte[] { 255, 216, 255 }))
            return "image/jpeg";

        if (image.Length >= 16 && image.StartsWith("RIFF"u8) && image[8..12].SequenceEqual("WEBP"u8))
            return "image/webp";

        return null;
    }
}
