import mysql from "mysql2/promise";
import { faker } from "@faker-js/faker";

// config do banco
const connectionConfig = {
  host: "103.199.184.239",
  user: "root",       // ajuste
  password: "qwe123qwe123",  // ajuste
  database: "banco-de-teste"
};

async function main() {
  const conn = await mysql.createConnection(connectionConfig);

  console.log("🚀 Conectado ao MySQL");

  // garante que a tabela existe
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS Post (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      content TEXT,
      author VARCHAR(100),
      createdAt DATETIME
    )
  `);

  // gera 10 posts fake
  const posts = Array.from({ length: 100 }, () => ([
    faker.lorem.sentence(),
    faker.lorem.paragraphs(2),
    faker.person.fullName(),
    faker.date.past()
  ]));

  // insere todos de uma vez (melhor performance)
  await conn.query(
    "INSERT INTO Post (title, content, author, createdAt) VALUES ?",
    [posts]
  );

  console.log("✅ 10 posts inseridos!");

  await conn.end();
}

main().catch((err) => {
  console.error("❌ Erro:", err);
});
