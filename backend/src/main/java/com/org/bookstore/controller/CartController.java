package com.org.bookstore.controller;

import com.org.bookstore.entity.User;
import com.org.bookstore.entity.Book;
import com.org.bookstore.entity.CartItem;
import com.org.bookstore.repository.AppUserRepository;
import com.org.bookstore.service.BookService;
import com.org.bookstore.service.CartService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;
    private final BookService bookService;
    private final AppUserRepository userRepository;

    public CartController(CartService cartService, BookService bookService, AppUserRepository userRepository) {
        this.cartService = cartService;
        this.bookService = bookService;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<CartItem>> getCart(Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(cartService.getCartItems(user));
    }

    @PostMapping("/add/{bookId}")
    public ResponseEntity<CartItem> addToCart(Authentication authentication,
                                              @PathVariable Long bookId,
                                              @RequestParam(defaultValue = "1") Integer quantity) {
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
        Book book = bookService.findById(bookId);
        return ResponseEntity.ok(cartService.addToCart(user, book, quantity));
    }

    @PutMapping("/{cartItemId}")
    public ResponseEntity<CartItem> updateCartItem(Authentication authentication,
                                                   @PathVariable Long cartItemId,
                                                   @RequestParam Integer quantity) {
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(cartService.updateQuantity(user, cartItemId, quantity));
    }

    @DeleteMapping("/{cartItemId}")
    public ResponseEntity<Void> removeCartItem(Authentication authentication,
                                               @PathVariable Long cartItemId) {
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
        cartService.removeFromCart(user, cartItemId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> clearCart(Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
        cartService.clearCart(user);
        return ResponseEntity.noContent().build();
    }
}
