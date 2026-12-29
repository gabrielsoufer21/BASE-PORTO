// ============================================================
// SITE BASE — script.js
// 1) Troca de "páginas" pelo menu, sem recarregar o site
// 2) Menu transparente sobre o hero, sólido ao rolar
// 3) Menu do celular (botão ☰)
// 4) Animação dos elementos ao rolar a página
// 5) Formulário de apoio (exemplo)
// 6) Barra de rolagem embaixo dos cards de destaques
// 7) Formulário de inscrição das escolas (exemplo) e ano
//    atual no rodapé
// ============================================================

// ---------- 1) Troca de páginas ----------
// Cada link com data-pagina-link="escolas" mostra a seção
// com data-pagina="escolas" e esconde as outras. O endereço
// ganha o #escolas, então dá para compartilhar o link direto
// de cada página.
const paginas = document.querySelectorAll("[data-pagina]");
const linksPagina = document.querySelectorAll("[data-pagina-link]");

function mostrarPagina(nome) {
  let existe = false;
  paginas.forEach((pagina) => {
    const eEsta = pagina.dataset.pagina === nome;
    pagina.classList.toggle("ativa", eEsta);
    if (eEsta) existe = true;
  });
  // Se o nome não existir (link errado), volta para a inicial
  if (!existe) {
    mostrarPagina("inicio");
    return;
  }
  // Marca no menu qual página está aberta. Nas páginas de
  // explicação de cada escola e no formulário de inscrição,
  // quem fica destacado no menu é o item "Escolas".
  const paginaDoMenu =
    nome.startsWith("escola-") || nome === "formulario" ? "escolas" : nome;
  document
    .querySelectorAll("#menu-links [data-pagina-link]")
    .forEach((link) => {
      link.classList.toggle("ativo", link.dataset.paginaLink === paginaDoMenu);
    });
  // Volta para o topo e fecha o menu do celular
  window.scrollTo({ top: 0 });
  fecharMenuCelular();
  // Reobserva os elementos da nova página para a animação ao rolar
  observarRevelar();
}

linksPagina.forEach((link) => {
  link.addEventListener("click", (evento) => {
    evento.preventDefault();
    const nome = link.dataset.paginaLink;
    // Botão "Formulário de inscrição" de uma escola: já deixa
    // aquela escola escolhida no campo "Qual escola?" do
    // formulário (o nome vai no data-escola do botão).
    if (link.dataset.escola) {
      const campoEscola = document.querySelector("#escola-escolhida");
      if (campoEscola) campoEscola.value = link.dataset.escola;
    }
    history.replaceState(null, "", "#" + nome);
    mostrarPagina(nome);
  });
});

// (A abertura direto numa página pelo endereço, tipo
// #escola-eted, fica no fim deste arquivo — parte 8 — porque
// ela usa funções e elementos definidos mais abaixo.)

// ---------- 2) Menu sólido ao rolar ----------
// Sobre o hero o menu é transparente; depois de rolar um
// pouco, ele ganha fundo branco translúcido e texto preto.
const menu = document.querySelector("#menu");

function atualizarMenu() {
  menu.classList.toggle("menu-solido", window.scrollY > 40);
}
window.addEventListener("scroll", atualizarMenu, { passive: true });
atualizarMenu();

// ---------- 3) Menu do celular ----------
const menuBotao = document.querySelector("#menu-botao");
const menuLinks = document.querySelector("#menu-links");

function fecharMenuCelular() {
  menuLinks.classList.remove("aberto");
  menuBotao.textContent = "☰";
  menuBotao.setAttribute("aria-expanded", "false");
  menuBotao.setAttribute("aria-label", "Abrir menu");
}

menuBotao.addEventListener("click", () => {
  const aberto = menuLinks.classList.toggle("aberto");
  menuBotao.textContent = aberto ? "✕" : "☰";
  menuBotao.setAttribute("aria-expanded", aberto ? "true" : "false");
  menuBotao.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
});

// ---------- 4) Animação ao rolar ----------
// Elementos com a classe .revelar aparecem suavemente quando
// entram na tela (o visual da animação fica no style.css).
let observador = null;

function observarRevelar() {
  if (observador) observador.disconnect();
  observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visivel");
          observador.unobserve(entrada.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document
    .querySelectorAll(".pagina.ativa .revelar:not(.visivel)")
    .forEach((elemento) => observador.observe(elemento));
}
observarRevelar();

// ---------- 5) Formulário de apoio (exemplo) ----------
// Por enquanto o formulário NÃO envia nada: só mostra a
// confirmação na tela. Para receber as mensagens de verdade,
// ligue o <form> a um serviço como o Formspree (formspree.io)
// ou troque o botão por um link de WhatsApp/e-mail.
const formulario = document.querySelector("#formulario-apoio");
const formularioAviso = document.querySelector("#formulario-aviso");

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  formularioAviso.hidden = false;
  formulario.reset();
});

// ---------- 6) Barra de rolagem dos cards de destaques ----------
// Liga a barra embaixo dos cards à fileira deles: arrastar a
// barra rola os cards para o lado, e deslizar os cards move
// a barra junto (igual à barra dos Shorts do Site animações).
const fileiraDestaques = document.querySelector("#fileira-destaques");
const barraDestaques = document.querySelector("#barra-destaques");

if (fileiraDestaques && barraDestaques) {
  // Quanto a fileira consegue rolar no total
  const maximoQueRola = () =>
    fileiraDestaques.scrollWidth - fileiraDestaques.clientWidth;

  // Deslizou os cards -> a barra acompanha a posição
  function sincronizarBarra() {
    const maximo = maximoQueRola();
    const proporcao = maximo > 0 ? fileiraDestaques.scrollLeft / maximo : 0;
    barraDestaques.value = Math.round(proporcao * 1000);
    barraDestaques.style.setProperty(
      "--preenchido",
      Math.round(proporcao * 100) + "%"
    );
    // Sem nada para rolar, a barra desliga e apaga um pouco
    barraDestaques.disabled = maximo <= 0;
  }
  fileiraDestaques.addEventListener("scroll", sincronizarBarra, {
    passive: true,
  });

  // Arrastou a barra -> a fileira dos cards rola junto
  barraDestaques.addEventListener("input", () => {
    fileiraDestaques.scrollLeft = (barraDestaques.value / 1000) * maximoQueRola();
  });

  // Se a tela mudar de tamanho, confere a barra de novo
  window.addEventListener("resize", sincronizarBarra);
  sincronizarBarra();
}

// ---------- 7) Formulário de inscrição (exemplo) ----------
// Por enquanto o formulário NÃO envia nada: só mostra a
// confirmação na tela. Para receber as inscrições de verdade,
// ligue o <form> a um serviço como o Formspree ou troque os
// botões por um link de Google Forms — o passo a passo está
// no comentário da página do formulário, no index.html.
const formularioInscricao = document.querySelector("#formulario-inscricao");
const formularioInscricaoAviso = document.querySelector(
  "#formulario-inscricao-aviso"
);

if (formularioInscricao && formularioInscricaoAviso) {
  formularioInscricao.addEventListener("submit", (evento) => {
    evento.preventDefault();
    formularioInscricaoAviso.hidden = false;
    formularioInscricao.reset();
  });
}

// ---------- 8) Abrir direto numa página pelo endereço ----------
// Se o endereço tiver #escolas, #escola-eted ou #formulario
// (por exemplo), já abre direto naquela página — assim dá
// para compartilhar o link de cada escola.
const paginaDoEndereco = window.location.hash.replace("#", "");
if (paginaDoEndereco) mostrarPagina(paginaDoEndereco);

// Ano atual no rodapé, atualizado sozinho
document.querySelector("#ano-atual").textContent = new Date().getFullYear();