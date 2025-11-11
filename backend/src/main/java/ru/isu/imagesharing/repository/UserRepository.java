package ru.isu.imagesharing.repository;

import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.isu.imagesharing.model.User;

@Repository
public interface UserRepository extends JpaRepository<User, Integer> {

    // Поиск пользователя по имени (регистр учитывается)
    Optional<User> findByUsername(String username);

    // Поиск пользователя без учёта регистра
    Optional<User> findByUsernameIgnoreCase(String username);

    // Проверка существования по имени
    boolean existsByUsername(String username);

    // Пагинация и сортировка пользователей
    Page<User> findAll(Pageable pageable);
}

