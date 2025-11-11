package ru.isu.imagesharing.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;

@Entity
@Table(name = "images")
public class Images {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String title;
    private String description;

    @Column(name = "file_name")
    private String fileName;

    @Column(name = "mime_type")
    private String mimeType;

    // связь с User
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    // связь с Collection
    @ManyToOne
    @JoinColumn(name = "collection_id")
    @JsonBackReference  // предотвращает бесконечную рекурсию
    private Collection collection;

    // --- геттеры/сеттеры ---
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }

    public String getMimeType() { return mimeType; }
    public void setMimeType(String mimeType) { this.mimeType = mimeType; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Collection getCollection() { return collection; }
    public void setCollection(Collection collection) { this.collection = collection; }
}
