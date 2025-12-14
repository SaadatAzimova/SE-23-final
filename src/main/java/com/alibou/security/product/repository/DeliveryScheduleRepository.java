package com.alibou.security.product.repository;

import com.alibou.security.product.model.DeliverySchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DeliveryScheduleRepository extends JpaRepository<DeliverySchedule, Integer> {
    List<DeliverySchedule> findBySubscriptionId(Integer subscriptionId);
    List<DeliverySchedule> findByStatus(DeliverySchedule.DeliveryStatus status);
}