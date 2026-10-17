package com.example.demo.controllers;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

@RestController
@RequestMapping("/categories")
@Tag(
    name = "Categories",
    description = "Gestion des catégories"
)
public class CategoryController {

    private final RestClient restClient;

    public CategoryController(RestClient.Builder builder) {
        this.restClient = builder
            .baseUrl("https://api.escuelajs.co/api/v1")
            .build();
    }

    @GetMapping
    @Operation(
        summary = "Récupérer toutes les catégories",
        description = "Récupère toutes les catégories depuis EscuelaJS"
    )
    public String getCategories() {
        return restClient.get()
            .uri("/categories")
            .retrieve()
            .body(String.class);
    }
    
    @GetMapping("/{slug}/products")
    @Operation(
        summary = "Récupérer les produits d'une catégorie",
        description = "Récupère les produits correspondant au slug de la catégorie"
    )
    public String getProductsByCategory(
        @Parameter(
            description = "Slug de la catégorie",
            example = "clothes"
        )
        @PathVariable String slug
    ) {
        Category category = restClient.get()
            .uri("/categories/slug/{slug}", slug)
            .retrieve()
            .body(Category.class);

        return restClient.get()
            .uri("/products/?categoryId={id}", category.id())
            .retrieve()
            .body(String.class);
    }
 
    public record Category(
            Long id,
            String name,
            String slug,
            String image,
            String creationAt,
            String updatedAt
        ) {}


}