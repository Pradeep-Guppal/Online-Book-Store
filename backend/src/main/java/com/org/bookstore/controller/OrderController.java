package com.org.bookstore.controller;

import com.org.bookstore.entity.User;
import com.org.bookstore.entity.CartItem;
import com.org.bookstore.entity.Order;
import com.org.bookstore.repository.AppUserRepository;
import com.org.bookstore.service.CartService;
import com.org.bookstore.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;
    private final CartService cartService;
    private final AppUserRepository userRepository;

    public OrderController(OrderService orderService, CartService cartService, AppUserRepository userRepository) {
        this.orderService = orderService;
        this.cartService = cartService;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<Order>> getOrders(Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(orderService.getOrders(user));
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<Order> getOrderById(Authentication authentication,
                                              @PathVariable Long orderId) {
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(orderService.getOrder(user, orderId));
    }

    @PostMapping("/checkout")
    public ResponseEntity<Order> checkout(Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
        List<CartItem> cartItems = cartService.getCartItems(user);
        Order order = orderService.placeOrder(user, cartItems);
        return ResponseEntity.ok(order);
    }
}
