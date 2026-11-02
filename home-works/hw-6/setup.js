import connection from "./db.js";

const createUsersTable = `
  CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL NOT NULL
  )
`;

connection.query(createUsersTable, (err, results) => {
  if (err) {
    console.error("Error creating users table:", err.stack);
    return;
  }
  console.log("Products table created successfully");
  //   connection.end(); // Закрываем соединение после выполнения запроса
});
