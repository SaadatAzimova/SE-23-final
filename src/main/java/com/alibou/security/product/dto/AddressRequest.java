package com.alibou.security.product.dto;
import lombok.Data;

@Data
public class AddressRequest {
    private String street;
    private String city;
    private String postalCode;
    private String country;
    private String phoneNumber;
    private boolean isDefault;
}