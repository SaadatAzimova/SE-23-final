package com.alibou.security.product.controller;

import com.alibou.security.product.model.SubscriptionPlan;
import com.alibou.security.product.repository.SubscriptionPlanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/subscription-plans")
@RequiredArgsConstructor
public class SubscriptionPlanController {
    private final SubscriptionPlanRepository planRepository;

    @GetMapping
    public List<SubscriptionPlan> getAllPlans() {
        return planRepository.findAll();
    }
}