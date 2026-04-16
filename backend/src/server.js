const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

const employees = [
  { id: 1, name: "Alice Martin", position: "Lead Dev", salary: "4500€" },
  { id: 2, name: "Bob Durand", position: "DevOps", salary: "5000€" }
];

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username === "admin" && password === "admin") {
    res.json({ success: true, user: { name: "Admin", role: "HR" } });
  } else {
    res.status(401).json({ message: "Échec d'authentification" });
  }
});

app.get('/api/employees', (req, res) => res.json(employees));

app.listen(5000, () => console.log("Backend sur port 5000"));