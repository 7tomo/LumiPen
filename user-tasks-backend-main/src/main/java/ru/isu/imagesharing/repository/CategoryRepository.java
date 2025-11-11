package ru.isu.imagesharing.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ru.isu.imagesharing.model.Category;

public interface CategoryRepository extends JpaRepository<Category, Integer> {
}
