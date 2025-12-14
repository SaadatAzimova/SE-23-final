package com.alibou.security.product.srevice;
import com.alibou.security.product.model.Bouquet;
import com.alibou.security.product.model.SubscriptionPlan;
import com.alibou.security.product.model.UserSubscription;
import com.alibou.security.product.repository.BouquetRepository;
import com.alibou.security.product.model.DeliverySchedule;
import com.alibou.security.product.repository.DeliveryScheduleRepository;
import com.alibou.security.product.repository.SubscriptionPlanRepository;
import com.alibou.security.product.repository.UserSubscriptionRepository;
import com.alibou.security.user.User;
import com.alibou.security.user.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SubscriptionService {

    private final UserSubscriptionRepository subscriptionRepository;
    private final SubscriptionPlanRepository planRepository;
    private final BouquetRepository bouquetRepository;
    private final DeliveryScheduleRepository deliveryRepository;
    private final UserRepository userRepository;

    @Transactional
    public UserSubscription createSubscription(Integer userId, Integer planId, Integer addressId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        SubscriptionPlan plan = planRepository.findById(planId)
                .orElseThrow(() -> new RuntimeException("Plan not found"));

        UserSubscription subscription = UserSubscription.builder()
                .user(user)
                .plan(plan)
                .startDate(LocalDateTime.now())
                .endDate(LocalDateTime.now().plusMonths(plan.getDurationMonths()))
                .status(UserSubscription.SubscriptionStatus.ACTIVE)
                .build();

        UserSubscription savedSubscription = subscriptionRepository.save(subscription);

        // Создаем расписание доставок
        createDeliverySchedule(savedSubscription);

        return savedSubscription;
    }

    private void createDeliverySchedule(UserSubscription subscription) {
        List<Bouquet> bouquets = bouquetRepository.findAll();

        for (int i = 0; i < subscription.getPlan().getDurationMonths(); i++) {
            Bouquet bouquet = bouquets.get(i % bouquets.size()); // Циклично берем букеты

            DeliverySchedule schedule = DeliverySchedule.builder()
                    .subscription(subscription)
                    .bouquet(bouquet)
                    .scheduledDate(LocalDateTime.now().plusMonths(i + 1))
                    .status(DeliverySchedule.DeliveryStatus.PENDING)
                    .build();

            deliveryRepository.save(schedule);
        }
    }

    public List<UserSubscription> getUserSubscriptions(Integer userId) {
        return subscriptionRepository.findByUserId(userId).stream()
                .map(sub -> {
                    // Инициализируем lazy поля
                    sub.getPlan().getId(); // Инициализация plan
                    return sub;
                })
                .collect(Collectors.toList());
    }

    @Transactional
    public void cancelSubscription(Integer subscriptionId) {
        UserSubscription subscription = subscriptionRepository.findById(subscriptionId)
                .orElseThrow(() -> new RuntimeException("Subscription not found"));

        subscription.setStatus(UserSubscription.SubscriptionStatus.CANCELLED);
        subscriptionRepository.save(subscription);

        // Отменяем будущие доставки
        List<DeliverySchedule> schedules = deliveryRepository.findBySubscriptionId(subscriptionId);
        schedules.forEach(schedule -> {
            if (schedule.getStatus() == DeliverySchedule.DeliveryStatus.PENDING) {
                schedule.setStatus(DeliverySchedule.DeliveryStatus.CANCELLED);
                deliveryRepository.save(schedule);
            }
        });
    }
}