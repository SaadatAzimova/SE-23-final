package com.alibou.security.config;
import com.alibou.security.product.model.Bouquet;
import com.alibou.security.product.repository.BouquetRepository;
import com.alibou.security.product.model.Flower;
import com.alibou.security.product.repository.FlowerRepository;
import com.alibou.security.product.model.SubscriptionPlan;
import com.alibou.security.product.repository.SubscriptionPlanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataLoader implements CommandLineRunner {

    private final FlowerRepository flowerRepository;
    private final BouquetRepository bouquetRepository;
    private final SubscriptionPlanRepository planRepository;

    @Override
    public void run(String... args) {
        createFlowers();
        createBouquets();
        createSubscriptionPlans();
    }

    private void createFlowers() {
        if (flowerRepository.count() == 0) {
            List<Flower> flowers = Arrays.asList(
                    Flower.builder().name("Роза").color("Красный").price(150.0).season("SPRING").imageUrl("/roses.jpg").build(),
                    Flower.builder().name("Тюльпан").color("Желтый").price(100.0).season("SPRING").imageUrl("/tulips.jpg").build(),
                    Flower.builder().name("Лилии").color("Белый").price(120.0).season("SUMMER").imageUrl("/narcissus.jpg").build(),
                    Flower.builder().name("Хризантема").color("Фиолетовый").price(90.0).season("AUTUMN").imageUrl("/chrysanthemum.jpg").build(),
                    Flower.builder().name("Гербера").color("Оранжевый").price(110.0).season("SUMMER").imageUrl("/gerbera.jpg").build(),
                    Flower.builder().name("Орхидея").color("Розовый").price(200.0).season("WINTER").imageUrl("/orchid.jpg").build(),
                    Flower.builder().name("Пион").color("Белый").price(180.0).season("SPRING").imageUrl("/peony.jpg").build(),
                    Flower.builder().name("Гипсофила").color("Белый").price(70.0).season("SUMMER").imageUrl("/gypsophila.jpg").build(),
                    Flower.builder().name("Гортензия").color("Голубой").price(160.0).season("SUMMER").imageUrl("/hydrangea.jpg").build(),
                    Flower.builder().name("Нарцисс").color("Желтый").price(95.0).season("SPRING").imageUrl("/narcissus2.jpg").build(),
                    Flower.builder().name("Ирис").color("Фиолетовый").price(115.0).season("SPRING").imageUrl("/iris.jpg").build(),
                    Flower.builder().name("Фрезия").color("Разноцветный").price(130.0).season("WINTER").imageUrl("/freesia.jpg").build()
            );
            flowerRepository.saveAll(flowers);
        }
    }

    private void createBouquets() {
        if (bouquetRepository.count() == 0) {
            List<Flower> allFlowers = flowerRepository.findAll();

            List<Bouquet> bouquets = Arrays.asList(
                    Bouquet.builder().name("Весеннее настроение").description("Свежие весенние цветы").price(1200.0)
                            .imageUrl("/bouquet1.jpg").flowers(allFlowers.subList(0, 4)).build(),
                    Bouquet.builder().name("Летний бриз").description("Яркие летние цветы").price(1400.0)
                            .imageUrl("/bouquet2.jpg").flowers(allFlowers.subList(2, 6)).build(),
                    Bouquet.builder().name("Осенняя гармония").description("Теплые осенние оттенки").price(1300.0)
                            .imageUrl("/bouquet3.jpg").flowers(allFlowers.subList(3, 7)).build(),
                    Bouquet.builder().name("Зимняя сказка").description("Нежные зимние цветы").price(1600.0)
                            .imageUrl("/bouquet4.jpg").flowers(allFlowers.subList(5, 9)).build(),
                    Bouquet.builder().name("Романтический").description("Для особенных моментов").price(1800.0)
                            .imageUrl("/bouquet5.jpg").flowers(allFlowers.subList(0, 3)).build(),
                    Bouquet.builder().name("Классический").description("Традиционная композиция").price(1100.0)
                            .imageUrl("/bouquet6.jpg").flowers(allFlowers.subList(4, 8)).build(),
                    Bouquet.builder().name("Экзотический").description("Уникальные цветы").price(2200.0)
                            .imageUrl("/bouquet7.jpg").flowers(allFlowers.subList(6, 10)).build(),
                    Bouquet.builder().name("Минимализм").description("Просто и элегантно").price(950.0)
                            .imageUrl("/bouquet8.jpg").flowers(allFlowers.subList(8, 10)).build(),
                    Bouquet.builder().name("Свадебный").description("Для торжественных событий").price(2500.0)
                            .imageUrl("/bouquet9.jpg").flowers(allFlowers.subList(1, 5)).build(),
                    Bouquet.builder().name("Детский").description("Яркий и веселый").price(1050.0)
                            .imageUrl("/bouquet10.jpg").flowers(allFlowers.subList(0, 2)).build(),
                    Bouquet.builder().name("Деловой").description("Строгий и элегантный").price(1350.0)
                            .imageUrl("/bouquet11.jpg").flowers(allFlowers.subList(3, 6)).build(),
                    Bouquet.builder().name("Праздничный").description("Для любого праздника").price(1900.0)
                            .imageUrl("/bouquet12.jpg").flowers(allFlowers.subList(7, 11)).build()
            );
            bouquetRepository.saveAll(bouquets);
        }
    }

    private void createSubscriptionPlans() {
        if (planRepository.count() == 0) {
            List<SubscriptionPlan> plans = Arrays.asList(
                    SubscriptionPlan.builder().name("Месячная подписка").description("1 букет в месяц").durationMonths(1).price(1200.0).build(),
                    SubscriptionPlan.builder().name("Квартальная подписка").description("3 месяца по 1 букету").durationMonths(3).price(3400.0).build(),
                    SubscriptionPlan.builder().name("Годовая подписка").description("12 месяцев разных букетов").durationMonths(12).price(13000.0).build()
            );
            planRepository.saveAll(plans);
        }
    }
}