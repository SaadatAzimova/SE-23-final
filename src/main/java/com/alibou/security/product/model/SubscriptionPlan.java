package com.alibou.security.product.model;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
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
@Table(name = "subscription_plan")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})

public class SubscriptionPlan {
    @Id
    @GeneratedValue
    private Integer id;

    private String name;
    private String description;
    private Integer durationMonths;
    private Double price;
}