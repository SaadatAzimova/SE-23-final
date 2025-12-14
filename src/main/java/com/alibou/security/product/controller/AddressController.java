package com.alibou.security.product.controller;

import com.alibou.security.product.dto.AddressRequest;
import com.alibou.security.product.model.Address;
import com.alibou.security.product.repository.AddressRepository;
import com.alibou.security.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/addresses")
@RequiredArgsConstructor
public class AddressController {

    private final AddressRepository addressRepository;

    @GetMapping
    public ResponseEntity<List<Address>> getMyAddresses(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(addressRepository.findByUserId(user.getId()));
    }

    @PostMapping
    public ResponseEntity<Address> createAddress(
            @RequestBody AddressRequest request,
            @AuthenticationPrincipal User user) {

        // Если новый адрес помечен как default, сбрасываем все остальные default
        if (request.isDefault()) {
            List<Address> userAddresses = addressRepository.findByUserId(user.getId());
            userAddresses.forEach(addr -> {
                if (addr.isDefault()) {
                    addr.setDefault(false);
                    addressRepository.save(addr);
                }
            });
        }

        Address address = Address.builder()
                .user(user)
                .street(request.getStreet())
                .city(request.getCity())
                .postalCode(request.getPostalCode())
                .country(request.getCountry())
                .phoneNumber(request.getPhoneNumber())
                .isDefault(request.isDefault())
                .build();

        return ResponseEntity.ok(addressRepository.save(address));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAddress(
            @PathVariable Integer id,
            @AuthenticationPrincipal User user) {
        addressRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}