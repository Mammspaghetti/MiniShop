package com.example.demo.controllers;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

import com.example.demo.entity.Product;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/products")
@Tag(
    name = "Products",
    description = "Gestion des produits"
)
public class ProductController {

    private final RestClient restClient;

    public ProductController(RestClient.Builder builder) {
        this.restClient = builder
            .baseUrl("https://api.escuelajs.co/api/v1")
            .build();
    }

    @GetMapping
    @Operation(
        summary = "Récupérer tous les produits",
        description = "Récupère les produits depuis EscuelaJS"
    )
    public String getProducts() {
        return restClient.get()
            .uri("/products?offset=0&limit=180")
            .retrieve()
            .body(String.class);
    }
    
    @GetMapping("/{id}")
    public Product getProduct(
        @PathVariable Long id
    ) {
        return restClient.get()
            .uri("/products/{id}", id)
            .retrieve()
            .body(Product.class);
    }
    
    
    
    @GetMapping("/category/{slug}")
    public String getProductsByCategory(
        @PathVariable String slug
    ) {
        return restClient.get()
            .uri("/products/?categorySlug={slug}", slug)
            .retrieve()
            .body(String.class);
    }
    
    
}