# Online Bookstore

**Overview**
- Simple bookstore application with a Spring Boot backend and React frontend.
- Backend: Java 17 + Spring Boot (Maven). Frontend: React (Create React App).

**Prerequisites**
- Java 17+ and Maven (`mvn` or the included `mvnw`).
- Node 18+ and `npm` (or `yarn`) for the frontend.

**Run Backend (development)**
- Build & run (from project root):

```powershell
cd /d "d:\Software Engineering\work-space\bookstore"
.\mvnw -DskipTests clean spring-boot:run
```

- H2 console: http://localhost:8080/h2-console
  - JDBC URL: `jdbc:h2:mem:bookstoredb` (user `sa`, empty password)
- Key config: [backend/src/main/resources/application.properties](backend/src/main/resources/application.properties)

**Run Frontend**
- Start frontend (from `frontend` folder):

```bash
cd frontend
npm install
npm start
```

- App runs at: http://localhost:3000
- Main UI entry: [frontend/src/App.js](frontend/src/App.js)

**Database seeding**
- The project uses H2 in-memory DB and will seed initial data from: [backend/src/main/resources/data.sql](backend/src/main/resources/data.sql)
- If you change seed data, restart the backend so the in-memory DB recreates.

**Important Files**
- Backend main: [backend/src/main/java/com/org/bookstore/BookstoreApplication.java](backend/src/main/java/com/org/bookstore/BookstoreApplication.java)
- Global error handler: [backend/src/main/java/com/org/bookstore/exception/RestExceptionHandler.java](backend/src/main/java/com/org/bookstore/exception/RestExceptionHandler.java)
- Frontend app: [frontend/src/App.js](frontend/src/App.js)

**APIs (high level)**
- `POST /api/auth/register` — register account (body: `{ "username", "password" }`).
- `POST /api/auth/login` — login returns user info (front-end uses Basic auth header).
- `GET /api/cart` — get cart items for authenticated user.
- `POST /api/cart/add/{bookId}` — add book to cart.
- `PUT /api/cart/{cartItemId}` — update quantity.
- `DELETE /api/cart/{cartItemId}` — remove item; `DELETE /api/cart` — clear cart.
- `POST /api/orders/checkout` — create an order from cart.
- `GET /api/orders` — list user's orders.

Example `curl` (replace `<AUTH>` with `Basic <base64>`):
```bash
curl -H "Authorization: <AUTH>" http://localhost:8080/api/orders
```

**Error responses**
- Backend returns structured JSON error responses via `ErrorResponse` with fields: `timestamp`, `status`, `error`, `message`, `path`.
- Frontend reads `message` and displays it in the UI.

**Troubleshooting**
- If tables are missing or schema fails to create:
  - Check `application.properties` (`spring.jpa.hibernate.ddl-auto=update`).
  - Avoid reserved SQL names for table names (project uses `users`, `orders` now).
  - Inspect backend logs for SQL errors; run `.\mvnw clean spring-boot:run` and watch console output.

- If frontend shows `orders.map is not a function`:
  - Backend returned a non-array; confirm `GET /api/orders` returns JSON array. Use the H2 console and the backend logs to confirm persistent rows.

**Next steps / Suggestions**
- Add API tests (Postman/Newman or integration tests) to lock expected shapes.
- Persist DB to disk for local debugging by switching H2 URL to file mode.

**License & Contact**
- Project for learning/demo. Ask me to add tests, CI scripts, or a Dockerfile.
