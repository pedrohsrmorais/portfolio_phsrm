// server.js
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3008;

// Caminho da pasta do build (mude para "build" se for CRA)
const buildDir = path.join(__dirname, "dist");

// Servir arquivos estáticos do build
app.use(express.static(buildDir));

// Redireciona todas as rotas para o index.html (React Router compatível)
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(buildDir, "index.html"));
});

// Inicializa o servidor
app.listen(PORT, () => {
  console.log(`🚀 Frontend servido em http://localhost:${PORT}`);
});
