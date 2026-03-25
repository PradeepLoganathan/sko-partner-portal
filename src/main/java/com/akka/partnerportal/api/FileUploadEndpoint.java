package com.akka.partnerportal.api;

import akka.http.javadsl.model.*;
import akka.javasdk.annotations.Acl;
import akka.javasdk.annotations.http.*;
import akka.javasdk.http.AbstractHttpEndpoint;
import akka.javasdk.http.HttpException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@HttpEndpoint("/files")
@Acl(allow = @Acl.Matcher(principal = Acl.Principal.ALL))
public class FileUploadEndpoint extends AbstractHttpEndpoint {

    private static final Path UPLOAD_DIR = Paths.get("uploads");
    private static final long MAX_FILE_SIZE = 8 * 1024 * 1024; // 8MB

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            "pdf", "pptx", "ppt", "docx", "doc", "xlsx", "xls", "png", "jpg", "jpeg", "gif", "svg");

    private static final Map<String, ContentType> CONTENT_TYPE_MAP = Map.of(
            "pdf", ContentTypes.create(MediaTypes.APPLICATION_PDF),
            "png", ContentTypes.create(MediaTypes.IMAGE_PNG),
            "jpg", ContentTypes.create(MediaTypes.IMAGE_JPEG),
            "jpeg", ContentTypes.create(MediaTypes.IMAGE_JPEG),
            "gif", ContentTypes.create(MediaTypes.IMAGE_GIF),
            "svg", ContentTypes.create(MediaTypes.IMAGE_SVG_XML)
    );

    public record UploadResponse(String fileId, String fileName, String url, long size) {}

    /**
     * Upload a file. Send the raw file bytes with the appropriate Content-Type header.
     * The filename is passed as a path parameter.
     *
     * Example: POST /files/upload/overview.pdf  (with binary body)
     */
    @Post("/upload/{fileName}")
    public UploadResponse upload(String fileName, HttpEntity.Strict body) {
        var bytes = body.getData();
        if (bytes.size() == 0) {
            throw HttpException.badRequest("File is empty");
        }
        if (bytes.size() > MAX_FILE_SIZE) {
            throw HttpException.badRequest("File exceeds maximum size of 8MB");
        }

        var extension = getExtension(fileName);
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw HttpException.badRequest("File type '" + extension + "' is not allowed. Allowed: " + ALLOWED_EXTENSIONS);
        }

        var fileId = UUID.randomUUID().toString();
        var storedName = fileId + "." + extension;

        try {
            Files.createDirectories(UPLOAD_DIR);
            var filePath = UPLOAD_DIR.resolve(storedName);
            Files.write(filePath, bytes.toArray());
        } catch (IOException e) {
            throw new RuntimeException("Failed to store file: " + e.getMessage());
        }

        var url = "/files/" + storedName;
        return new UploadResponse(fileId, fileName, url, bytes.size());
    }

    /**
     * Download a previously uploaded file.
     *
     * Example: GET /files/abc-123.pdf
     */
    @Get("/{storedName}")
    public HttpResponse download(String storedName) {
        var filePath = UPLOAD_DIR.resolve(storedName);

        if (!Files.exists(filePath)) {
            throw HttpException.notFound();
        }

        // Prevent directory traversal
        if (!filePath.normalize().startsWith(UPLOAD_DIR.normalize())) {
            throw HttpException.forbidden("Access denied");
        }

        try {
            var bytes = Files.readAllBytes(filePath);
            var extension = getExtension(storedName);
            var contentType = CONTENT_TYPE_MAP.getOrDefault(extension,
                    ContentTypes.APPLICATION_OCTET_STREAM);

            return HttpResponse.create()
                    .withStatus(StatusCodes.OK)
                    .withEntity(contentType, bytes);
        } catch (IOException e) {
            throw new RuntimeException("Failed to read file: " + e.getMessage());
        }
    }

    private String getExtension(String fileName) {
        var lastDot = fileName.lastIndexOf('.');
        if (lastDot < 0) return "";
        return fileName.substring(lastDot + 1).toLowerCase();
    }
}
