package com.alibou.security.product.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "flower")
public class Flower {
    @Id
    @GeneratedValue
    private Integer id;

    private String name;
    private String color;
    private Double price;
    private String season; // SPRING, SUMMER, etc
    private String imageUrl;
}