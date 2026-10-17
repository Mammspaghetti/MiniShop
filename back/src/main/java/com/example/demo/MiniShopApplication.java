package com.example.demo;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.client.RestClient;

import com.example.demo.entity.Category;
import com.example.demo.entity.Product;
import com.example.demo.repository.CategoryRepository;
import com.example.demo.repository.ProductRepository;

@SpringBootApplication
public class MiniShopApplication {

    public static void main(String[] args) {
        SpringApplication.run(MiniShopApplication.class, args);
    }

    @Bean
    CommandLineRunner initDatabase(ProductRepository repository) {
        return args -> {
            repository.save(new Product("Clavier", 49.99, 6 ));
            repository.save(new Product("Souris", 29.99, 4));
            repository.save(new Product("Écran", 199.99, 3));
            repository.save(new Product("Chaise", 59.99 , 5));
            repository.save(new Product("Bureau", 159.99 ,4));
            repository.save(new Product("Souris Razor", 39.99 , 7));
        };
    }
    
    @Bean
    CommandLineRunner initCategories(CategoryRepository repository) {

        return args -> {

            repository.save(new Category("Electronique"));
            repository.save(new Category("Mobilier"));
        };
    }

    @Bean
    public RestClient.Builder restClientBuilder() {
        return RestClient.builder();
    }
    
    
}