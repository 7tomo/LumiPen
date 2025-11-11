package ru.isu.imagesharing.model;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ImageResponse {
    private Images images;
    private String file;
    private Integer collectionId;
}
