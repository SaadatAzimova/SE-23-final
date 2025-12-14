package com.alibou.security.product.model;
import com.alibou.security.product.model.Flower;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "bouquet")
public class Bouquet {
    @Id
    @GeneratedValue
    private Integer id;

    private String name;
    private String description;
    private Double price;
    private String imageUrl;

    @ManyToMany
    @JoinTable(
            name = "bouquet_flowers",
            joinColumns = @JoinColumn(name = "bouquet_id"),
            inverseJoinColumns = @JoinColumn(name = "flower_id")
    )
    private List<Flower> flowers;
}