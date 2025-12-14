package com.alibou.security.product.repository;
import com.alibou.security.product.model.Flower;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FlowerRepository extends JpaRepository<Flower, Integer> {

}