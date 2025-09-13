// main.js - CRUD com localStorage
var STORAGE_KEY = "livraria_livros";

/* Funções utilitárias */
function pegarElemento(seletor) {
  return document.querySelector(seletor);
}

function criarElemento(tag, atributos) {
  if (atributos === undefined) atributos = {};
  var elemento = document.createElement(tag);
  Object.entries(atributos).forEach(function(par) {
    var chave = par[0];
    var valor = par[1];
    if (chave === "class") {
      elemento.className = valor;
    } else {
      elemento.setAttribute(chave, valor);
    }
  });
  return elemento;
}

/* Carregar e salvar livros */
function carregarLivros() {
  var dados = localStorage.getItem(STORAGE_KEY);
  if (!dados) {
    var exemplo = [
      {id: crypto.randomUUID(), titulo: "Harry Potter e a camara secreta", autor: "J. K. Rowling", preco: 49.90, imagem: "https://http2.mlstatic.com/D_NQ_NP_859978-MLU72972319289_112023-O.webp"},
      {id: crypto.randomUUID(), titulo: "trono de vidro", autor: "Sarah J. Mass", preco: 54.50, imagem: "https://images-americanas.b2w.io/produtos/113996211/imagens/livro-trono-de-vidro-vol-1/113996211_1_xlarge.jpg"}
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(exemplo));
    return exemplo;
  }
  try {
    return JSON.parse(dados);
  } catch(e) {
    return [];
  }
}

function salvarLivros(listaLivros) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(listaLivros));
}

/* Mostrar catálogo */
function mostrarCatalogo(filtro) {
  if (filtro === undefined) filtro = "";
  var livros = carregarLivros();
  var grid = pegarElemento("#bookGrid");
  if (!grid) return;
  grid.innerHTML = "";

  var pesquisa = filtro.trim().toLowerCase();
  var filtrados = livros.filter(function(livro) {
    return !pesquisa || livro.titulo.toLowerCase().includes(pesquisa) || livro.autor.toLowerCase().includes(pesquisa);
  });

  filtrados.forEach(function(livro) {
    var card = criarElemento("div", {class: "card book-card"});
    var capa = criarElemento("div", {class: "book-card__media"});
    var img = criarElemento("img");
    img.src = livro.imagem;
    img.alt = livro.titulo;
    capa.appendChild(img);

    var corpo = criarElemento("div", {class: "book-card__body"});
    corpo.innerHTML =
      '<div class="book-card__title">' + livro.titulo + '</div>' +
      '<div class="book-card__meta">' + livro.autor + '</div>' +
      '<div class="book-card__price">R$ ' + Number(livro.preco).toFixed(2) + '</div>';

    var acoes = criarElemento("div", {class: "book-card__actions", style: "padding:.75rem;"});
    var botaoComprar = criarElemento("button", {class: "btn--primary"});
    botaoComprar.textContent = "Comprar";
    acoes.appendChild(botaoComprar);

    card.appendChild(capa);
    card.appendChild(corpo);
    card.appendChild(acoes);
    grid.appendChild(card);
  });
}

/* Mostrar tabela do admin */
function mostrarTabelaAdmin() {
  var corpoTabela = document.querySelector("#booksTable tbody");
  if (!corpoTabela) return;
  var livros = carregarLivros();
  corpoTabela.innerHTML = "";

  livros.forEach(function(livro) {
    var tr = document.createElement("tr");
    tr.innerHTML =
      '<td>' + livro.titulo + '</td>' +
      '<td>' + livro.autor + '</td>' +
      '<td>R$ ' + Number(livro.preco).toFixed(2) + '</td>' +
      '<td>' +
        '<button data-id="' + livro.id + '" class="btn--ghost btn-edit">Editar</button>' +
        '<button data-id="' + livro.id + '" class="btn--ghost btn--delete">Excluir</button>' +
      '</td>';
    corpoTabela.appendChild(tr);
  });
}

/* Formulário admin */
function configurarFormularioAdmin() {
  var form = document.getElementById("bookForm");
  if (!form) return;

  form.addEventListener("submit", function(evento) {
    evento.preventDefault();
    var dadosForm = new FormData(form);
    var novoLivro = {
      id: crypto.randomUUID(),
      titulo: dadosForm.get("title"),
      autor: dadosForm.get("author"),
      preco: Number(dadosForm.get("price")),
      imagem: dadosForm.get("image")
    };
    var lista = carregarLivros();
    lista.unshift(novoLivro);
    salvarLivros(lista);
    form.reset();
    mostrarTabelaAdmin();
    alert("Livro adicionado com sucesso!");
  });

  document.addEventListener("click", function(evento) {
    if (evento.target.matches(".btn--delete")) {
      var idExcluir = evento.target.dataset.id;
      if (!confirm("Confirma exclusão do livro?")) return;
      var listaNova = carregarLivros().filter(function(l) { return l.id !== idExcluir; });
      salvarLivros(listaNova);
      mostrarTabelaAdmin();

    } else if (evento.target.matches(".btn-edit")) {
      var idEditar = evento.target.dataset.id;
      var listaEditar = carregarLivros();
      var livroEditar = listaEditar.find(function(l) { return l.id === idEditar; });
      if (!livroEditar) return;

      var novoTitulo = prompt("Título:", livroEditar.titulo);
      if (novoTitulo === null) return;
      var novoAutor = prompt("Autor:", livroEditar.autor);
      if (novoAutor === null) return;
      var novoPreco = prompt("Preço:", String(livroEditar.preco));
      if (novoPreco === null) return;

      livroEditar.titulo = novoTitulo;
      livroEditar.autor = novoAutor;
      livroEditar.preco = Number(novoPreco);

      salvarLivros(listaEditar);
      mostrarTabelaAdmin();
    }
  });
}

/* Inicialização */
document.addEventListener("DOMContentLoaded", function() {
  var barraPesquisa = document.getElementById("search");
  if (barraPesquisa) {
    mostrarCatalogo();
    barraPesquisa.addEventListener("input", function(e) {
      mostrarCatalogo(e.target.value);
    });
  }
  if (document.getElementById("bookForm")) {
    mostrarTabelaAdmin();
    configurarFormularioAdmin();
  }
});
