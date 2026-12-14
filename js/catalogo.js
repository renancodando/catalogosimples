/* RNCWEB — catálogo, carrinho e composição de pedido. */
"use strict";
document.documentElement.classList.remove("sem-js");
const menu=document.getElementById("menu"), navegacao=document.getElementById("navegacao");
function abrirMenu(abrir){navegacao.classList.toggle("aberto",abrir);menu.setAttribute("aria-expanded",String(abrir));menu.setAttribute("aria-label",abrir?"Fechar menu":"Abrir menu");}
menu.addEventListener("click",()=>abrirMenu(menu.getAttribute("aria-expanded")!=="true"));
navegacao.addEventListener("click",e=>{if(e.target.closest("a"))abrirMenu(false);});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&menu.getAttribute("aria-expanded")==="true"){abrirMenu(false);menu.focus();}});
const telefone=window.RNCAdmin?.config.whatsapp||"5528992745086",chave="rncweb.catalogo.v1";
const $=(id)=>document.getElementById(id),grade=$("grade"),cart=$("carrinho"),detalhes=$("detalhes"),form=$("pedido");
// O manifesto pode ser gerado pelo painel; apenas a página atual vira DOM.
const dadosCatalogo=window.RNCAdmin?window.RNCAdmin.produtos.filter(p=>p.ativo).map(p=>({...p,preco:p.precos[0]})):JSON.parse($("dados-catalogo").textContent);
const produtos=new Map(dadosCatalogo.filter(p=>typeof p.id==="string"&&typeof p.nome==="string"&&typeof p.descricao==="string"&&Number.isSafeInteger(p.preco)&&p.preco>=0&&/^[a-z0-9-]+$/.test(p.imagem)).map((p,i)=>[p.id,{...p,i}]));
const moeda=new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"});
const dinheiro=n=>moeda.format(n/100),normalizar=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
let cesta=new Map(),avisoTimer;
try{const dados=JSON.parse(localStorage.getItem(chave)||"[]");if(Array.isArray(dados))for(const item of dados){if(Array.isArray(item)&&produtos.has(item[0])&&Number.isInteger(item[1])&&item[1]>0&&item[1]<=99)cesta.set(item[0],item[1]);}}catch{}
function elemento(tag,classe,texto){const el=document.createElement(tag);if(classe)el.className=classe;if(texto!==undefined)el.textContent=texto;return el;}
function botao(texto,acao,id,rotulo){const b=elemento("button","",texto);b.type="button";b.dataset[acao]=id;b.setAttribute("aria-label",rotulo);return b;}
function avisar(texto){$("aviso").textContent=texto;clearTimeout(avisoTimer);avisoTimer=setTimeout(()=>$("aviso").textContent="",2400);}
// Índice global: filtra todos os produtos, renderiza somente seis por página.
const indice=[...produtos.values()];
for(const p of indice)p.busca=normalizar(p.nome+" "+p.descricao);
const ordens={original:indice,menor:[...indice].sort((a,b)=>a.preco-b.preco),maior:[...indice].sort((a,b)=>b.preco-a.preco),nome:[...indice].sort((a,b)=>a.nome.localeCompare(b.nome,"pt-BR"))};
const porPagina=6, tamanhoFoto="(min-width: 1280px) 292px, (min-width: 768px) 24vw, (min-width: 570px) 31vw, (min-width: 369px) 46vw, 95vw";
let pagina=1, totalPaginas=1, idsVisiveis="";
function foto(p,tamanho,detalhe=false){
 const pic=elemento("picture"), fonte=elemento("source"), img=elemento("img"), base="imagens/"+p.imagem;if(p.foto){img.src=p.foto;img.alt=p.nome;img.width=640;img.height=480;img.loading=detalhe?"eager":"lazy";img.decoding="async";pic.append(img);return pic;}
 fonte.type="image/avif";fonte.srcset=base+"-320.avif 320w, "+base+"-640.avif 640w";fonte.sizes=tamanho;
 img.alt=p.nome;img.width=640;img.height=480;img.decoding="async";img.loading=detalhe?"eager":"lazy";img.sizes=tamanho;img.srcset=base+"-320.webp 320w, "+base+"-640.webp 640w";img.src=base+"-320.webp";
 pic.append(fonte,img);return pic;
}
function criarCard(p){
 const card=elemento("article","produto"), imagem=botao("","detalhes",p.id,"Ver detalhes de "+p.nome), corpo=elemento("div","produto-corpo"), adicionar=botao("Adicionar","adicionar",p.id,"Adicionar "+p.nome);
 card.dataset.id=p.id;imagem.className="foto-produto";imagem.append(foto(p,tamanhoFoto));adicionar.className="botao adicionar";
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg"), uso=document.createElementNS("http://www.w3.org/2000/svg","use");svg.setAttribute("aria-hidden","true");uso.setAttribute("href","#i-sacola");svg.append(uso);adicionar.prepend(svg);
 corpo.append(elemento("h3","",p.nome),elemento("p","preco",dinheiro(p.preco)),elemento("p","descricao",p.descricao),adicionar);card.append(imagem,corpo);return card;
}
function filtrar(reiniciar=true){
 if(reiniciar)pagina=1;
 const busca=normalizar($("busca").value),cat=$("filtro").value,ordem=$("ordenar").value;
 const encontrados=(ordens[ordem]||indice).filter(p=>(cat==="todos"||p.categoria===cat)&&p.busca.includes(busca));
 totalPaginas=Math.max(1,Math.ceil(encontrados.length/porPagina));pagina=Math.min(pagina,totalPaginas);
 const visiveis=encontrados.slice((pagina-1)*porPagina,pagina*porPagina), ids=visiveis.map(p=>p.id).join("|");
 if(ids!==idsVisiveis){const existentes=new Map(), frag=document.createDocumentFragment();for(const p of visiveis)frag.append(existentes.get(p.id)||criarCard(p));grade.replaceChildren(frag);idsVisiveis=ids;}
 const resultado=encontrados.length+" produto"+(encontrados.length===1?"":"s");if($("resultado").textContent!==resultado)$("resultado").textContent=resultado;
 $("vazio").hidden=encontrados.length!==0;$("paginacao").hidden=totalPaginas<=1;$("pagina-atual").textContent="Página "+pagina+" de "+totalPaginas;$("anterior").disabled=pagina===1;$("proxima").disabled=pagina===totalPaginas;
}
let filtroPendente=0;$("busca").addEventListener("input",()=>{cancelAnimationFrame(filtroPendente);filtroPendente=requestAnimationFrame(()=>filtrar());});$("filtro").addEventListener("change",()=>filtrar());$("ordenar").addEventListener("change",()=>filtrar());
function mudarPagina(delta){pagina=Math.max(1,Math.min(totalPaginas,pagina+delta));filtrar(false);$("resultado").scrollIntoView({behavior:"instant",block:"start"});}
$("anterior").addEventListener("click",()=>mudarPagina(-1));$("proxima").addEventListener("click",()=>mudarPagina(1));
function subtotal(){let valor=0;for(const [id,qtd] of cesta)valor+=produtos.get(id).preco*qtd;return valor;}
let persistencia=0;function salvarCesta(){clearTimeout(persistencia);persistencia=0;try{localStorage.setItem(chave,JSON.stringify([...cesta]));}catch{}}
window.addEventListener("pagehide",()=>{if(persistencia)salvarCesta();});
function atualizar(persistir=true){let qtd=0;for(const n of cesta.values())qtd+=n;$("contador").textContent=qtd;$("abrir-carrinho").setAttribute("aria-label","Abrir carrinho, "+qtd+" itens");$("subtotal").textContent=dinheiro(subtotal());$("finalizar").disabled=!cesta.size;if(persistir){clearTimeout(persistencia);persistencia=setTimeout(salvarCesta,100);}if(cart.open)renderizar();}
function alterar(id,delta){if(!produtos.has(id))return;const qtd=Math.min(99,Math.max(0,(cesta.get(id)||0)+delta));if(qtd)cesta.set(id,qtd);else cesta.delete(id);atualizar();}
function renderizar(){const alvo=$("itens"),foco=document.activeElement?.dataset;const acao=foco&&["mais","menos","remover"].find(k=>foco[k]);const idFoco=acao&&foco[acao];const fragmento=document.createDocumentFragment();if(!cesta.size)fragmento.append(elemento("p","ajuda","Seu carrinho está vazio."));for(const [id,qtd] of cesta){const p=produtos.get(id),linha=elemento("article","linha-item"),img=elemento("img");img.src=p.foto||"imagens/"+p.imagem+"-320.webp";img.alt="";img.width=54;img.height=39;const info=elemento("div");info.append(elemento("h3","",p.nome),elemento("p","",dinheiro(p.preco*qtd)));const controles=elemento("div","quantidade"),menos=botao("−","menos",id,"Diminuir "+p.nome),mais=botao("+","mais",id,"Aumentar "+p.nome);mais.disabled=qtd>=99;const remover=botao("Remover","remover",id,"Remover "+p.nome);remover.className="remover";controles.append(menos,elemento("span","",String(qtd)),mais,remover);linha.append(img,info,controles);fragmento.append(linha);}alvo.replaceChildren(fragmento);if(acao){const novo=[...alvo.querySelectorAll("button")].find(b=>b.dataset[acao]===idFoco&&!b.disabled);(novo||cart.querySelector("[data-fechar]"))?.focus({preventScroll:true});}}
function abrirDetalhes(id){const p=produtos.get(id);if(!p)return;$("detalhe-titulo").textContent=p.nome;const img=foto(p,"(min-width: 512px) 480px, 90vw",true);const b=botao("Adicionar ao pedido","adicionar",id,"Adicionar "+p.nome);b.className="botao principal";$("detalhe-corpo").replaceChildren(img,elemento("p","preco",dinheiro(p.preco)),elemento("p","",p.descricao),b);detalhes.showModal();}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;if(d.filtro){$("filtro").value=d.filtro;$("busca").value="";filtrar();$("catalogo").scrollIntoView();}else if(d.adicionar){if((cesta.get(d.adicionar)||0)>=99){avisar("Limite de 99 unidades por produto.");return;}alterar(d.adicionar,1);avisar(produtos.get(d.adicionar).nome+" adicionado ao carrinho.");if(detalhes.open){detalhes.close();cart.showModal();renderizar();}}else if(d.detalhes)abrirDetalhes(d.detalhes);else if(d.mais)alterar(d.mais,1);else if(d.menos)alterar(d.menos,-1);else if(d.remover){cesta.delete(d.remover);atualizar();}else if("fechar" in d)b.closest("dialog").close();});
$("abrir-carrinho").addEventListener("click",()=>{cart.showModal();renderizar();});
for(const dialogo of [cart,detalhes])dialogo.addEventListener("click",e=>{if(e.target!==dialogo)return;const r=dialogo.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialogo.close();});
$("recebimento").addEventListener("change",()=>{const entrega=$("recebimento").value==="entrega";$("endereco").hidden=!entrega;$("endereco").disabled=!entrega;});
const agora=new Date();form.elements.data.min=agora.getFullYear()+"-"+String(agora.getMonth()+1).padStart(2,"0")+"-"+String(agora.getDate()).padStart(2,"0");
form.addEventListener("submit",e=>{e.preventDefault();if(!cesta.size||!form.reportValidity())return;const f=new FormData(form),v=k=>String(f.get(k)||"").trim();if(!v("nome")){form.elements.nome.setCustomValidity("Informe seu nome.");form.elements.nome.reportValidity();return;}if(v("recebimento")==="entrega"){for(const k of ["cep","rua","numero","bairro","cidade"])if(!v(k)){form.elements[k].setCustomValidity("Preencha este campo.");form.elements[k].reportValidity();return;}}const linhas=["Olá, RNCWEB! Gostaria de solicitar um pedido pelo catálogo demonstrativo.","","*ITENS DO PEDIDO*"];for(const [id,qtd] of cesta){const p=produtos.get(id);linhas.push(qtd+"× "+p.nome+" — "+dinheiro(p.preco*qtd));}linhas.push("","*Subtotal dos produtos:* "+dinheiro(subtotal()),v("recebimento")==="entrega"?(Number.isSafeInteger(window.RNCAdmin?.config.freteCentavos)?"Frete: "+dinheiro(window.RNCAdmin.config.freteCentavos)+" · Total: "+dinheiro(subtotal()+window.RNCAdmin.config.freteCentavos):"Entrega e total final: a confirmar."):"Retirada gratuita · Total: "+dinheiro(subtotal()),"","*DADOS DO PEDIDO*","Nome: "+v("nome"),"Recebimento: "+v("recebimento"));if(v("recebimento")==="entrega")linhas.push("Endereço: "+v("rua")+", "+v("numero")+" — "+v("bairro"),"Cidade/UF: "+v("cidade"),"CEP: "+v("cep"),...(v("complemento")?["Complemento: "+v("complemento")]:[]));if(v("destinatario"))linhas.push("Destinatário: "+v("destinatario"));if(v("data"))linhas.push("Data desejada: "+v("data").split("-").reverse().join("/"));linhas.push("Período: "+v("periodo"),"Pagamento preferido: "+v("pagamento"));if(v("cartao"))linhas.push("Mensagem do cartão: "+v("cartao"));if(v("observacoes"))linhas.push("Observações: "+v("observacoes"));linhas.push("","Aguardo confirmação de disponibilidade, frete e pagamento.");import('./rnc-checkout.js').then(({abrirCheckout})=>abrirCheckout({texto:linhas.join('\n'),telefone,centavos:v('recebimento')==='entrega'?(Number.isSafeInteger(window.RNCAdmin?.config.freteCentavos)?subtotal()+window.RNCAdmin.config.freteCentavos:null):subtotal(),entrega:v('recebimento')==='entrega',dados:{comprador:v('nome'),destinatario:v('destinatario'),cep:v('cep'),rua:v('rua'),numero:v('numero'),bairro:v('bairro'),cidade:v('cidade'),complemento:v('complemento'),data:v('data'),cartao:v('cartao'),obs:v('observacoes')}})).catch(()=>avisar('Não foi possível abrir o checkout. Tente novamente.'));});
form.addEventListener("input",e=>{if(typeof e.target.setCustomValidity==="function")e.target.setCustomValidity("");});
atualizar(false);filtrar(false);