const express = require("express");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "ejs");

app.use(
    session({
        secret: "segredo123",
        resave: false,
        saveUninitialized: true,
        cookie: { maxAge: 600000 }
    })
);

let listaProdutos = [];

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public/login.html"));
});

app.post("/login", (req, res) => {
    const { usuario, senha } = req.body;

    if (usuario === "produtos" && senha === "123abc") {
        req.session.usuario = usuario;
        res.cookie("ultimoAcesso", new Date().toLocaleString(), { maxAge: 86400000 });
        return res.redirect("/cadastro-produto");
    }

    return res.send("<h2>Usuário ou senha inválidos!</h2><a href='/'>Voltar</a>");
});

function verificarLogin(req, res, next) {
    if (!req.session.usuario) {
        return res.send("<h3>Você precisa fazer login para acessar!</h3><a href='/'>Ir para Login</a>");
    }
    next();
}

app.get("/cadastro-produto", verificarLogin, (req, res) => {
    const ultimoAcesso = req.cookies.ultimoAcesso || "Primeiro acesso";

    res.render("home", {
        usuario: req.session.usuario,
        ultimoAcesso,
        produtos: listaProdutos
    });
});

app.post("/gravar-produto", verificarLogin, (req, res) => {
    const { cod, descricao, custo, venda, validade, estoque, fabricante } = req.body;

    listaProdutos.push({
        cod,
        descricao,
        custo,
        venda,
        validade,
        estoque,
        fabricante
    });

    return res.redirect("/cadastro-produto");
});

app.get("/logout", (req, res) => {
    req.session.destroy();
    res.redirect("/");
});

app.listen(3000, () => console.log("Servidor rodando em http://localhost:3000"));
