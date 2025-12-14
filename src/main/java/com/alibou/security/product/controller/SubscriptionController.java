package com.alibou.security.product.controller;
import com.alibou.security.product.dto.CreateSubscriptionRequest;
import com.alibou.security.product.model.UserSubscription;
import com.alibou.security.product.srevice.SubscriptionService;
import com.alibou.security.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/subscriptions")
@RequiredArgsConstructor
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    @PostMapping
    public ResponseEntity<UserSubscription> createSubscription(
            @RequestBody CreateSubscriptionRequest request,
            @AuthenticationPrincipal User user) {
        UserSubscription subscription = subscriptionService.createSubscription(
                user.getId(),
                request.getPlanId(),
                request.getAddressId()
        );
        return ResponseEntity.ok(subscription);
    }

    @GetMapping("/my")
    public ResponseEntity<List<UserSubscription>> getMySubscriptions(
            @AuthenticationPrincipal User user) {
        List<UserSubscription> subscriptions = subscriptionService.getUserSubscriptions(user.getId());
        return ResponseEntity.ok(subscriptions);
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<Void> cancelSubscription(
            @PathVariable Integer id,
            @AuthenticationPrincipal User user) {
        subscriptionService.cancelSubscription(id);
        return ResponseEntity.ok().build();
    }
}