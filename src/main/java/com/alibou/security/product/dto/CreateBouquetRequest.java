package com.alibou.security.product.dto;

import lombok.Data;
import java.util.List;

@Data
public class CreateBouquetRequest {
    private String name;
    private String description;
    private Double price;
    private String imageUrl;
    private List<Integer> flowerIds;
}