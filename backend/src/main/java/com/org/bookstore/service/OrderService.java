package com.org.bookstore.service;

import com.org.bookstore.entity.User;
import com.org.bookstore.entity.Book;
import com.org.bookstore.entity.CartItem;
import com.org.bookstore.entity.Order;
import com.org.bookstore.entity.OrderItem;
import com.org.bookstore.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartService cartService;

    public OrderService(OrderRepository orderRepository, CartService cartService) {
        this.orderRepository = orderRepository;
        this.cartService = cartService;
    }

    public List<Order> getOrders(User user) {
        return orderRepository.findByUser(user);
    }

    public Order getOrder(User user, Long orderId) {
        return orderRepository.findById(orderId)
                .filter(order -> order.getUser().getId().equals(user.getId()))
                .orElseThrow();
    }

    @Transactional
    public Order placeOrder(User user, List<CartItem> cartItems) {
        BigDecimal total = cartItems.stream()
                .map(item -> item.getBook().getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Order order = new Order(user, LocalDateTime.now(), total, "CREATED");
        for (CartItem cartItem : cartItems) {
            Book book = cartItem.getBook();
            OrderItem orderItem = new OrderItem(book, cartItem.getQuantity(), book.getPrice());
            order.addItem(orderItem);
        }

        Order savedOrder = orderRepository.save(order);
        cartService.clearCart(user);
        return savedOrder;
    }
}
