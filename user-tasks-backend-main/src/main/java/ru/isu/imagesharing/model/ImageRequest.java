package ru.isu.imagesharing.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ImageRequest {

    @NotBlank
    private String title;

    private String description;

    @NotBlank
    @JsonProperty("file")
    private String file;

    @NotBlank
    @JsonProperty("mime_type")
    private String mimeType;

    @NotNull
    @JsonProperty("user_id")
    private Integer userId;

    @NotNull
    @JsonProperty("collection_id")
    private Integer collectionId;
}
