import axios from "axios";
import React, { useEffect, useState } from "react";

const fetchBookStub = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: 1, title: "The Great Gatsby", author: "F. Scott Fitzgerald", price: 9.99 },
        { id: 2, title: "1984", author: "George Orwell", price: 8.49 },
        { id: 3, title: "Clean Code", author: "Robert C. Martin", price: 24.99 },
        { id: 4, title: "The Pragmatic Programmer", author: "Andrew Hunt", price: 26.99 },
        { id: 5, title: "To Kill a Mockingbird", author: "Harper Lee", price: 7.99 },
        { id: 6, title: "The Catcher in the Rye", author: "J.D. Salinger", price: 6.99 },
        { id: 7, title: "The Lord of the Rings", author: "J.R.R. Tolkien", price: 29.99 },
        { id: 8, title: "Pride and Prejudice", author: "Jane Austen", price: 5.99 },
        { id: 9, title: "The Hobbit", author: "J.R.R. Tolkien", price: 10.99 },
        { id: 10, title: "Fahrenheit 451", author: "Ray Bradbury", price: 7.49 }
      ]);
    }, 500);
  });
};

function BookList({ addToCart, authHeader }) {
  const [books, setBooks] = useState([]);

  useEffect(() => {
    if (!authHeader) {
      setBooks([]);
      return;
    }

    axios
      .get("/api/books", {
        headers: {
          Authorization: authHeader,
        },
      })
      .then((res) => setBooks(res.data))
      .catch(() => {
        //fetchBookStub().then((data) => setBooks(data));
      });
  }, [authHeader]);

  return (
    <div>
      <h2>Available Books</h2>
      <div className="book-list">
        {books.map((book) => (
          <div key={book.id} className="book-item">
            <h3>{book.title}</h3>
            <p>{book.author}</p>
            <p>${book.price}</p>
            <button onClick={() => addToCart(book)}>Add to Cart</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BookList;
