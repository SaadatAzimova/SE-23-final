package com.alibou.security.product.controller;

import com.alibou.security.product.model.Bouquet;
import com.alibou.security.product.repository.BouquetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/bouquets")
@RequiredArgsConstructor
public class BouquetController {
    private final BouquetRepository bouquetRepository;

    @GetMapping
    public List<Bouquet> getAllBouquets() {
        return bouquetRepository.findAll();
    }

    @GetMapping("/{id}")
    public Bouquet getBouquetById(@PathVariable Integer id) {
        return bouquetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bouquet not found"));
    }
}