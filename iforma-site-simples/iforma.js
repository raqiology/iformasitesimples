/* ==========================================================
   IFORMA – comportamento das telas (JavaScript puro)
   Tudo fica salvo só no navegador (localStorage): é um
   protótipo de front-end, não existe servidor nem login real.
   ========================================================== */
(() => {
  'use strict';

  const $ = (seletor, raiz = document) => raiz.querySelector(seletor);
  const $$ = (seletor, raiz = document) => [...raiz.querySelectorAll(seletor)];
  const pagina = location.pathname.split('/').pop() || 'index.html';

  /* ---------- armazenamento local ---------- */
  const PREFIXO = 'iforma:';
  const ler = (chave, padrao) => {
    try {
      const valor = localStorage.getItem(PREFIXO + chave);
      return valor ? JSON.parse(valor) : padrao;
    } catch (erro) { return padrao; }
  };
  const gravar = (chave, valor) => {
    try { localStorage.setItem(PREFIXO + chave, JSON.stringify(valor)); } catch (erro) { /* sem espaço ou bloqueado */ }
  };
  const apagar = (chave) => {
    try { localStorage.removeItem(PREFIXO + chave); } catch (erro) { /* ignora */ }
  };

  /* ---------- utilitários ---------- */
  const hoje = () => new Date().toLocaleDateString('pt-BR');
  const nomeAtual = () => (ler('sessao', null) || {}).nome || 'Visitante';

  function criar(tag, classe, texto) {
    const no = document.createElement(tag);
    if (classe) no.className = classe;
    if (texto !== undefined) no.textContent = texto;
    return no;
  }

  /* aviso rápido na parte de baixo da tela */
  let avisoEl, avisoTempo;
  function aviso(mensagem) {
    if (!avisoEl) {
      avisoEl = criar('div', 'toast');
      avisoEl.setAttribute('role', 'status');
      document.body.appendChild(avisoEl);
    }
    avisoEl.textContent = mensagem;
    avisoEl.classList.add('visivel');
    clearTimeout(avisoTempo);
    avisoTempo = setTimeout(() => avisoEl.classList.remove('visivel'), 2800);
  }

  /* aviso que precisa sobreviver à mudança de página */
  function avisoNaProximaTela(mensagem) {
    try { sessionStorage.setItem(PREFIXO + 'aviso', mensagem); } catch (erro) { /* ignora */ }
  }

  /* ---------- erros de formulário ---------- */
  function limparErros() {
    $$('.msg-erro').forEach((no) => no.remove());
    $$('.campo-erro').forEach((no) => no.classList.remove('campo-erro'));
  }
  function mostrarErro(campo, mensagem, botao) {
    limparErros();
    campo.classList.add('campo-erro');
    const p = criar('p', 'msg-erro', mensagem);
    p.setAttribute('role', 'alert');
    botao.before(p);
    campo.focus();
    return false;
  }

  /* ---------- login e cadastro ---------- */
  function validarFormulario(botao) {
    const campos = $$('.campo-input');
    const email = campos.find((c) => c.type === 'email');
    const usuario = campos.find((c) => c.name === 'usuario');
    const senhas = campos.filter((c) => c.type === 'password');
    const cadastro = Boolean(usuario);

    if (!email.value.trim() || !email.checkValidity()) {
      return mostrarErro(email, 'Informe um e-mail válido.', botao);
    }
    if (cadastro && !usuario.value.trim()) {
      return mostrarErro(usuario, 'Escolha um nome de usuário.', botao);
    }
    if (!senhas[0].value) {
      return mostrarErro(senhas[0], 'Digite a senha.', botao);
    }
    if (cadastro && senhas[0].value.length < 6) {
      return mostrarErro(senhas[0], 'A senha precisa ter pelo menos 6 caracteres.', botao);
    }
    if (cadastro && senhas[1] && senhas[1].value !== senhas[0].value) {
      return mostrarErro(senhas[1], 'As senhas não conferem.', botao);
    }

    const tipo = pagina.includes('administrador') ? 'administrador' : 'aluno';
    if (cadastro) {
      avisoNaProximaTela('Cadastro feito! Agora é só entrar.');
    } else {
      /* a senha nunca é guardada */
      gravar('sessao', { nome: email.value.split('@')[0], email: email.value.trim(), tipo });
    }
    return true;
  }

  /* ---------- editor de notícia / denúncia ---------- */
  function publicar(botao) {
    const titulo = $('.editor-titulo');
    const texto = $('.editor-texto');
    if (!titulo.value.trim()) { aviso('Escreva um título.'); titulo.focus(); return false; }
    if (!texto.value.trim()) { aviso('Escreva o texto.'); texto.focus(); return false; }

    if (pagina.includes('noticias')) {
      const lista = ler('noticias', []);
      lista.unshift({ autor: nomeAtual(), data: hoje(), titulo: titulo.value.trim(), texto: texto.value.trim() });
      gravar('noticias', lista);
      avisoNaProximaTela('Notícia publicada!');
    } else {
      const lista = ler('denuncias', []);
      lista.unshift({
        id: Date.now(),
        anonima: botao.classList.contains('btn-secundario'),
        data: hoje(),
        titulo: titulo.value.trim(),
        texto: texto.value.trim(),
        status: 'pendente',
        resposta: ''
      });
      gravar('denuncias', lista);
      avisoNaProximaTela('Denúncia enviada. Ela aparece no fórum depois da análise.');
    }
    return true;
  }

  function escolherArquivo(link) {
    const campo = document.createElement('input');
    campo.type = 'file';
    campo.addEventListener('change', () => {
      const arquivo = campo.files[0];
      if (!arquivo) return;
      const textos = [...link.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
      if (textos.length) textos[textos.length - 1].textContent = ' ' + arquivo.name;
      aviso('Arquivo selecionado. (No protótipo ele ainda não é enviado.)');
    });
    campo.click();
  }

  /* ---------- notícias, denúncias e comentários na tela ---------- */
  function renderNoticias() {
    const lista = $('.lista');
    if (!lista || !pagina.includes('forum-noticias')) return;
    const modelo = $$('.post', lista).find((p) => !$('.post-imagem', p)) || $('.post', lista);
    if (!modelo) return;
    const fragmento = document.createDocumentFragment();
    ler('noticias', []).forEach((n) => {
      const post = modelo.cloneNode(true);
      const corpo = $('.post-corpo', post);
      $('b', $(':scope > div', corpo)).textContent = n.autor;
      $('.post-data', corpo).textContent = '· ' + n.data;
      $(':scope > b', corpo).textContent = n.titulo;
      $(':scope > span', corpo).textContent = n.texto;
      $$('.post-imagem', post).forEach((i) => i.remove());
      fragmento.appendChild(post);
    });
    lista.prepend(fragmento);
  }

  function renderDenunciasPublicas() {
    const lista = $('.lista');
    if (!lista || !pagina.includes('forum-publico-denuncias')) return;
    const modelo = $$('.denuncia-publica', lista).find((d) => !$('.denuncia-texto', d)) || $('.denuncia-publica', lista);
    if (!modelo) return;
    const fragmento = document.createDocumentFragment();
    ler('denuncias', []).filter((d) => d.status === 'publicada').forEach((d) => {
      const item = modelo.cloneNode(true);
      $('.texto-suave', item).textContent = d.data;
      $('.denuncia-titulo', item).textContent = d.titulo;
      $$(':scope > span', item)[2].textContent = d.texto;
      if (d.resposta) {
        const resposta = criar('div', 'denuncia-texto');
        resposta.append(criar('span', 'selo-resposta', 'RESPOSTA ADMINISTRATIVA'), document.createElement('br'), d.resposta);
        $('.denuncia-acoes-publica', item).before(resposta);
      }
      fragmento.appendChild(item);
    });
    lista.prepend(fragmento);
  }

  function renderDenunciasAdmin() {
    const lista = $('.lista');
    if (!lista || !pagina.includes('forum-denuncias')) return;
    const modelo = $('.denuncia-item', lista);
    if (!modelo) return;
    const fragmento = document.createDocumentFragment();
    ler('denuncias', []).filter((d) => d.status === 'pendente').forEach((d) => {
      const item = modelo.cloneNode(true);
      item.dataset.id = d.id;
      $('b', item).textContent = d.titulo + (d.anonima ? ' (anônima)' : '');
      $$(':scope > span', item)[0].textContent = d.texto;
      $('.texto-suave', item).textContent = d.resposta ? 'Respondida' : 'Aguardando análise';
      fragmento.appendChild(item);
    });
    lista.prepend(fragmento);
  }

  function novoComentario({ nome, texto, resposta }) {
    const linha = criar('div', 'comentario-linha' + (resposta ? ' resposta' : ''));
    linha.appendChild(criar('div', resposta ? 'avatar-32' : 'avatar-40'));
    const corpo = criar('div', 'comentario-corpo');
    const frase = criar('span');
    frase.append(criar('b', '', nome), ' ' + texto);
    const acoes = criar('div', 'comentario-acoes');
    ['Curtir', 'Não curtir', 'Responder'].forEach((rotulo) => {
      const acao = criar('a', 'acao-texto', rotulo);
      acao.href = '#';
      acoes.appendChild(acao);
    });
    corpo.append(frase, acoes);
    linha.appendChild(corpo);
    return linha;
  }

  function renderComentarios() {
    const lista = $('.comentarios-lista');
    if (!lista) return;
    ler('comentarios', []).forEach((c) => lista.appendChild(novoComentario(c)));
  }

  function enviarComentario() {
    const campo = $('.comentar-input');
    const lista = $('.comentarios-lista');
    const texto = campo.value.trim();
    if (!texto) { campo.focus(); return; }
    const comentario = { nome: nomeAtual(), texto, resposta: texto.startsWith('@') };
    const todos = ler('comentarios', []);
    todos.push(comentario);
    gravar('comentarios', todos);
    const linha = novoComentario(comentario);
    lista.appendChild(linha);
    linha.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    campo.value = '';
  }

  /* ---------- ações do administrador ---------- */
  function acaoAdmin(link, rotulo) {
    const item = link.closest('.denuncia-item');
    const id = Number(item.dataset.id);
    const todas = ler('denuncias', []);
    const denuncia = todas.find((d) => d.id === id);

    if (rotulo === 'Ver anexos') {
      aviso('Esta denúncia não tem anexos.');
    } else if (!denuncia) {
      aviso('Este é só um exemplo do protótipo. Envie uma denúncia pela tela "Denunciar" para testar.');
    } else if (rotulo === 'Responder') {
      const resposta = window.prompt('Resposta administrativa:', denuncia.resposta || '');
      if (resposta && resposta.trim()) {
        denuncia.resposta = resposta.trim();
        gravar('denuncias', todas);
        $('.texto-suave', item).textContent = 'Respondida';
        aviso('Resposta salva.');
      }
    }
  }

  /* ---------- cliques (um só ouvinte para a página inteira) ---------- */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;
    const href = link.getAttribute('href');
    const rotulo = (link.getAttribute('aria-label') || link.textContent).trim();

    /* links que só existem no desenho (href="#") não devem pular para o topo */
    if (href === '#') e.preventDefault();

    /* menu de cima */
    if (link.matches('.nav-item') && rotulo === 'Sair') { apagar('sessao'); return; }

    /* login e cadastro */
    if (link.matches('.btn-primario') && $('.campo-input')) {
      if (!validarFormulario(link)) e.preventDefault();
      return;
    }

    /* editor */
    if (link.matches('.editor-anexo')) { escolherArquivo(link); return; }
    if (link.matches('.btn-pill, .btn-secundario') && $('.editor-titulo')) {
      if (!publicar(link)) e.preventDefault();
      return;
    }

    /* comentários */
    if (link.matches('.comentar-enviar')) { enviarComentario(); return; }
    if (link.closest('.comentario-acoes')) {
      if (rotulo === 'Responder') {
        const campo = $('.comentar-input');
        const nome = $('b', link.closest('.comentario-corpo')).textContent.replace(/[[\]]/g, '');
        campo.value = '@' + nome + ' ';
        campo.focus();
      } else {
        const irmaos = $$('a', link.parentElement).filter((x) => x !== link && ['Curtir', 'Não curtir'].includes(x.textContent.trim()));
        irmaos.forEach((x) => { x.classList.remove('ativo'); x.removeAttribute('aria-pressed'); });
        const ligado = link.classList.toggle('ativo');
        link.setAttribute('aria-pressed', String(ligado));
      }
      return;
    }

    /* publicações */
    if (rotulo === 'Republicar') {
      const ligado = link.classList.toggle('republicado');
      link.setAttribute('aria-pressed', String(ligado));
      aviso(ligado ? 'Republicado.' : 'Republicação desfeita.');
      return;
    }
    if (rotulo === 'Compartilhar') {
      if (navigator.share) {
        navigator.share({ title: 'IFORMA', url: location.href }).catch(() => {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(location.href).then(
          () => aviso('Link copiado!'),
          () => aviso('Não foi possível copiar o link.')
        );
      }
      return;
    }

    /* administrador */
    if (link.matches('.acao-verde')) {
      if (rotulo === 'Encaminhar ao fórum') {
        const item = link.closest('.denuncia-item');
        const todas = ler('denuncias', []);
        const denuncia = todas.find((d) => d.id === Number(item.dataset.id));
        if (denuncia) {
          denuncia.status = 'publicada';
          gravar('denuncias', todas);
          avisoNaProximaTela('Denúncia encaminhada ao fórum.');
        }
        return; /* segue o link normalmente */
      }
      acaoAdmin(link, rotulo);
    }
  });

  /* Enter no campo de comentário também envia */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('.comentar-input')) {
      e.preventDefault();
      enviarComentario();
    }
  });

  /* ---------- ao abrir a tela ---------- */
  renderNoticias();
  renderDenunciasPublicas();
  renderDenunciasAdmin();
  renderComentarios();

  try {
    const pendente = sessionStorage.getItem(PREFIXO + 'aviso');
    if (pendente) {
      sessionStorage.removeItem(PREFIXO + 'aviso');
      aviso(pendente);
    }
  } catch (erro) { /* ignora */ }
})();
