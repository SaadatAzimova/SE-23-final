package com.alibou.security.product.dto;
import lombok.Data;

@Data
public class CreateSubscriptionRequest {
    private Integer planId;
    private Integer addressId;
}