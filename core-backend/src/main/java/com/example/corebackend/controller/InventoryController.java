package com.example.corebackend.controller;

import com.example.corebackend.model.Category;
import com.example.corebackend.model.Product;
import com.example.corebackend.repository.CategoryRepository;
import com.example.corebackend.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @GetMapping("/products")
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    @PostMapping("/products")
    public Product createProduct(@RequestBody Product product) {
        return productRepository.save(product);
    }

    @GetMapping("/products/low-stock")
    public List<Product> getLowStockProducts(@RequestParam(defaultValue = "10") Integer threshold) {
        return productRepository.findByStockLevelLessThan(threshold);
    }

    @GetMapping("/categories")
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    @PostMapping("/categories")
    public Category createCategory(@RequestBody Category category) {
        return categoryRepository.save(category);
    }

    @PutMapping("/products/{id}/sell")
    public ResponseEntity<?> sellProduct(@PathVariable Long id) {
        return productRepository.findById(id).map(product -> {
            if (product.getStockLevel() > 0) {
                product.setStockLevel(product.getStockLevel() - 1);
                return ResponseEntity.ok(productRepository.save(product));
            } else {
                return ResponseEntity.badRequest().body("Product is out of stock");
            }
        }).orElse(ResponseEntity.notFound().build());
    }
}
