package ru.isu.imagesharing.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import ru.isu.imagesharing.model.Images;
import ru.isu.imagesharing.model.User;
import ru.isu.imagesharing.model.Collection;
import ru.isu.imagesharing.repository.ImageRepository;
import ru.isu.imagesharing.repository.UserRepository;
import ru.isu.imagesharing.repository.CollectionRepository;

import java.util.Map;
import java.util.HashMap;
import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api")
public class ImageController {

    private final ImageRepository imageRepository;
    private final UserRepository userRepository;
    private final CollectionRepository collectionRepository;

    public ImageController(ImageRepository imageRepository,
                           UserRepository userRepository,
                           CollectionRepository collectionRepository) {
        this.imageRepository = imageRepository;
        this.userRepository = userRepository;
        this.collectionRepository = collectionRepository;
    }

    // Получить все пины пользователя
    @GetMapping("/images/user/{userId}")
    public List<Images> getByUser(@PathVariable Integer userId) {
        return imageRepository.findByUserId(userId);
    }

    // Добавить новый пин
    @PostMapping("/addImage")
    public ResponseEntity<?> addImage(
            @RequestParam("title") String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam("user_id") Integer userId,
            @RequestParam(value = "collection_id", required = false) Integer collectionId,
            @RequestParam("file") MultipartFile file,
            HttpServletRequest request
    ) {
        try {
            User user = userRepository.findById(userId).orElse(null);
            if (user == null) {
                return ResponseEntity.badRequest().body("Пользователь не найден");
            }

            Collection collection = null;
            if (collectionId != null) {
                collection = collectionRepository.findById(collectionId).orElse(null);
                if (collection == null) {
                    return ResponseEntity.badRequest().body("Коллекция не найдена");
                }
            }

            String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
            Path uploadDir = Paths.get("uploads/images");
            if (!Files.exists(uploadDir)) {
                Files.createDirectories(uploadDir);
            }
            Files.copy(file.getInputStream(), uploadDir.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);

            Images image = new Images();
            image.setTitle(title);
            image.setDescription(description);
            image.setFileName(fileName);
            image.setMimeType(file.getContentType());
            image.setUser(user);
            image.setCollection(collection);

            Images saved = imageRepository.save(image);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);

        } catch (IOException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Ошибка при сохранении файла: " + e.getMessage());
        }
    }

    // DTO для обновления изображения (только одно определение в файле!)
    public static class UpdateImageRequest {
        private String title;
        private String description;
        private Integer collectionId; // <-- теперь здесь

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }

        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }

        public Integer getCollectionId() { return collectionId; }
        public void setCollectionId(Integer collectionId) { this.collectionId = collectionId; }
    }

    // Редактирование пина (включая смену / снятие коллекции)
    @PutMapping("/images/{id}")
    public ResponseEntity<?> updateImage(@PathVariable Integer id,
                                         @RequestBody UpdateImageRequest req) {
        try {
            Optional<Images> opt = imageRepository.findById(id);
            if (opt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body("Пин с id=" + id + " не найден");
            }

            Images img = opt.get();

            if (req.getTitle() != null) {
                img.setTitle(req.getTitle());
            }
            if (req.getDescription() != null) {
                img.setDescription(req.getDescription());
            }

            // Обработка collectionId:
            // - если поле присутствует и не-null — пытаемся привязать коллекцию
            // - если поле присутствует и == null — снимаем коллекцию (т.е. удаляем привязку)
            // (в случае, если поле вовсе не отправлено, оно будет null и мы тоже снимем коллекцию;
            //  если вам важно отличать "поле не отправлено" от "отправлено null" — нужно использовать отдельный DTO/обёртку)
            if (req.getCollectionId() != null) {
                // коллекция задана как число -> либо 0 значит убрать, либо найти коллекцию
                if (req.getCollectionId() == 0) {
                    img.setCollection(null);
                } else {
                    Optional<Collection> colOpt = collectionRepository.findById(req.getCollectionId());
                    if (colOpt.isEmpty()) {
                        return ResponseEntity.badRequest().body("Коллекция не найдена");
                    }
                    img.setCollection(colOpt.get());
                }
            } else {
                // Явное null — снимаем коллекцию (см комментарий выше)
                img.setCollection(null);
            }

            Images updated = imageRepository.save(img);
            return ResponseEntity.ok(updated);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Ошибка при обновлении: " + e.getMessage());
        }
    }

    // Удаление пина
    @DeleteMapping("/images/{id}")
    public ResponseEntity<?> deleteImage(@PathVariable Integer id) {
        try {
            Optional<Images> opt = imageRepository.findById(id);
            if (opt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body("Пин с id=" + id + " не найден");
            }

            Images img = opt.get();

            if (img.getFileName() != null && !img.getFileName().isBlank()) {
                Path filePath = Paths.get("uploads/images").resolve(img.getFileName());
                if (Files.exists(filePath)) {
                    try {
                        Files.delete(filePath);
                    } catch (IOException io) {
                        io.printStackTrace();
                    }
                }
            }

            imageRepository.deleteById(id);
            return ResponseEntity.ok("Пин удалён");

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Ошибка при удалении: " + e.getMessage());
        }
    }

@GetMapping("/images/collection/{collectionId}")
public List<Map<String, Object>> getImagesByCollectionFull(@PathVariable Integer collectionId,
                                                           HttpServletRequest request) {
    String baseUrl = String.format("%s://%s:%d",
            request.getScheme(),
            request.getServerName(),
            request.getServerPort());

    return imageRepository.findByCollectionId(collectionId).stream().map(img -> {
        Map<String, Object> map = new HashMap<>();
        map.put("id", img.getId());
        map.put("title", img.getTitle());
        map.put("description", img.getDescription());
        map.put("url", baseUrl + "/uploads/images/" + img.getFileName());

        // Вложенный объект user с аватаркой
        if (img.getUser() != null) {
            Map<String, Object> userMap = new HashMap<>();
            userMap.put("username", img.getUser().getUsername());
            userMap.put("avatarFileName", img.getUser().getAvatarImage()); // твоё поле из User.java
            map.put("user", userMap);
        }

        return map;
    }).toList();
}


    @GetMapping("/images/full")
public List<Map<String, Object>> getFullImages(HttpServletRequest request) {
    String baseUrl = String.format("%s://%s:%d",
            request.getScheme(),
            request.getServerName(),
            request.getServerPort());

    return imageRepository.findAll().stream().map(img -> {
        Map<String, Object> map = new HashMap<>();
        map.put("id", img.getId());
        map.put("title", img.getTitle());
        map.put("description", img.getDescription());
        map.put("url", baseUrl + "/uploads/images/" + img.getFileName());
        map.put("author", img.getUser() != null ? img.getUser().getUsername() : "Неизвестно");
        map.put("collection_name", img.getCollection() != null ? img.getCollection().getName() : "");

        // 🆕 добавим URL аватарки
        if (img.getUser() != null && img.getUser().getAvatarImage() != null) {
            map.put("avatarUrl", baseUrl + "/uploads/avatars/" + img.getUser().getAvatarImage());
        } else {
            map.put("avatarUrl", baseUrl + "/uploads/avatars/default.png");
        }

        return map;
    }).toList();
}


}
