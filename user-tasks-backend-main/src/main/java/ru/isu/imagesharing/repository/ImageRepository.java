package ru.isu.imagesharing.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ru.isu.imagesharing.model.Images;

import java.util.List;

public interface ImageRepository extends JpaRepository<Images, Integer> {
    // Картинки пользователя
    List<Images> findByUserId(Integer userId);

    // Картинки коллекции
    List<Images> findByCollectionId(Integer collectionId);

    public Object findById(Long id);
}
