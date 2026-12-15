const PORT = process.env.PORT || 3000;

const users = [
  {
    id: 1,
    name: "John",
    age: 30,
    email: "john@example.com",
    password: "123",
    role: "admin"
  },
  {
    id: 2,
    name: "Jane",
    age: 25,
    email: "jane@example.com",
    password: "1234",
    role: "user"
  },
  {
    id: 3,
    name: "Bob",
    age: 35,
    email: "bob@example.com",
    password: "12345",
    role: "user"
  }
];

const articles = [
  {
    id: 1,
    title: "Article 1",
    content: "Content 1",
    authorId: 1
  },
  {
    id: 2,
    title: "Article 2",
    content: "Content 2",
    authorId: 2
  }
];

export { PORT, users, articles };
