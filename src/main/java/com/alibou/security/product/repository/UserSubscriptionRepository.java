package com.alibou.security.product.repository;
import com.alibou.security.product.model.UserSubscription;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserSubscriptionRepository extends JpaRepository<UserSubscription, Integer> {
    List<UserSubscription> findByUserId(Integer userId);
    Optional<UserSubscription> findByUserIdAndStatus(Integer userId, UserSubscription.SubscriptionStatus status);
    List<UserSubscription> findByStatus(UserSubscription.SubscriptionStatus status);
}

