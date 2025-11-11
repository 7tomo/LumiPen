package ru.isu.imagesharing.controller;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import ru.isu.imagesharing.model.Collection;
import ru.isu.imagesharing.repository.CollectionRepository;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/collections")
public class CollectionController {

    private final CollectionRepository collectionRepository;
    private final Path uploadDir = Paths.get("uploads/collections");

    public CollectionController(CollectionRepository collectionRepository) {
        this.collectionRepository = collectionRepository;
        try {
            if (!Files.exists(uploadDir)) {
                Files.createDirectories(uploadDir);
            }
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    // Получить все коллекции
    @GetMapping
    public ResponseEntity<List<Collection>> getAllCollections() {
        return ResponseEntity.ok(collectionRepository.findAll());
    }

    // Получить коллекцию по id
    @GetMapping("/{id}")
    public ResponseEntity<Collection> getCollection(@PathVariable Integer id) {
        return collectionRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    
    
    // Создать коллекцию с превью
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> createCollection(
            @RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam("picture") MultipartFile picture
    ) {
        if (picture == null || picture.isEmpty()) {
            return ResponseEntity.badRequest().body("Файл картинки обязателен");
        }

        try {
            String fileName = System.currentTimeMillis() + "_" + picture.getOriginalFilename();
            Path filePath = uploadDir.resolve(fileName);
            Files.copy(picture.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            Collection collection = new Collection();
            collection.setName(name);
            collection.setDescription(description);
            collection.setPreviewPath(fileName);
            collectionRepository.save(collection);

            return ResponseEntity.ok(collection);

        } catch (IOException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Ошибка при сохранении файла: " + e.getMessage());
        }
    }

    // Обновить коллекцию (только имя)
    @PostMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
public ResponseEntity<?> updateCollection(
        @PathVariable Integer id,
        @RequestParam("name") String name,
        @RequestParam(value = "description", required = false) String description,
        @RequestParam(value = "picture", required = false) MultipartFile picture
) {
    Optional<Collection> opt = collectionRepository.findById(id);
    if (opt.isEmpty()) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Коллекция не найдена");
    }

    Collection collection = opt.get();
    collection.setName(name);
    collection.setDescription(description);

    if (picture != null && !picture.isEmpty()) {
        try {
            // Удаляем старый файл превью
            if (collection.getPreviewPath() != null) {
                Path oldFile = uploadDir.resolve(collection.getPreviewPath());
                Files.deleteIfExists(oldFile);
            }

            // Сохраняем новый файл
            String fileName = System.currentTimeMillis() + "_" + picture.getOriginalFilename();
            Path filePath = uploadDir.resolve(fileName);
            Files.copy(picture.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            collection.setPreviewPath(fileName);
        } catch (IOException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Ошибка при сохранении превью: " + e.getMessage());
        }
    }

    Collection updated = collectionRepository.save(collection);
    return ResponseEntity.ok(updated);
}



    
    // Удалить коллекцию
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCollection(@PathVariable Integer id) {
        Optional<Collection> opt = collectionRepository.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Collection col = opt.get();
        if (col.getPreviewPath() != null) {
            Path filePath = uploadDir.resolve(col.getPreviewPath());
            try {
                Files.deleteIfExists(filePath);
            } catch (IOException ignored) {
            }
        }

        collectionRepository.deleteById(id);
        return ResponseEntity.ok("Коллекция удалена");
    }

    // Получить превью-картинку коллекции
    @GetMapping("/{id}/preview")
    public ResponseEntity<byte[]> getPreviewImage(@PathVariable Integer id) {
        Optional<Collection> opt = collectionRepository.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Collection col = opt.get();
        if (col.getPreviewPath() == null) {
            return ResponseEntity.notFound().build();
        }

        Path filePath = uploadDir.resolve(col.getPreviewPath());
        if (!Files.exists(filePath)) {
            return ResponseEntity.notFound().build();
        }

        try {
            byte[] imageBytes = Files.readAllBytes(filePath);
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.parseMediaType(getMimeTypeFromFileName(col.getPreviewPath())));
            return new ResponseEntity<>(imageBytes, headers, HttpStatus.OK);
        } catch (IOException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    private String getMimeTypeFromFileName(String fileName) {
        String lower = fileName.toLowerCase();
        if (lower.endsWith(".png")) {
            return "image/png";
        }
        if (lower.endsWith(".gif")) {
            return "image/gif";
        }
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) {
            return "image/jpeg";
        }
        return "application/octet-stream";
    }
}
