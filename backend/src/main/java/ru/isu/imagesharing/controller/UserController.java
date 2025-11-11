package ru.isu.imagesharing.controller;
import java.net.MalformedURLException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import ru.isu.imagesharing.model.User;
import ru.isu.imagesharing.repository.UserRepository;
import java.util.Map;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:4200")
public class UserController {

    private final UserRepository userRepository;
    private final String uploadDir = "uploads/avatars/";

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }
    
    
    
    
@GetMapping("/avatars/{filename}")
public ResponseEntity<Resource> getAvatar(@PathVariable String filename) {
    try {
        Path filePath = Paths.get("uploads/avatars/").resolve(filename).normalize();
        Resource resource = new UrlResource(filePath.toUri());

        if (!resource.exists()) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_PNG)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                .body(resource);

    } catch (MalformedURLException e) {
        return ResponseEntity.badRequest().build();
    }
}


   @PostMapping("/{id}/avatar")
public ResponseEntity<?> updateAvatar(@PathVariable Integer id,
                                      @RequestParam("file") MultipartFile file) {
    try {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));

        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String fileName = id + "_" + file.getOriginalFilename();
        Path filePath = uploadPath.resolve(fileName);
        Files.write(filePath, file.getBytes());

        // ⚡ теперь avatarImage — это имя файла
        user.setAvatarImage(fileName);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("avatarImage", fileName));

    } catch (IOException e) {
        return ResponseEntity.status(500).body("Ошибка при сохранении файла");
    }
}
}