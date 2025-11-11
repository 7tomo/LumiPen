package ru.isu.imagesharing.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import ru.isu.imagesharing.model.Collection;

import java.util.List;

public interface CollectionRepository extends JpaRepository<Collection, Integer> {

    // Новый метод: находим коллекции по user_id через таблицу images
    @Query("SELECT DISTINCT c FROM Collection c JOIN c.images i WHERE i.user.id = :userId")
List<Collection> findCollectionsByUserIdFromImages(@Param("userId") Integer userId);

}
