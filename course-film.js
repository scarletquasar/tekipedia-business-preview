const frame=document.querySelector("#film-frame"), canvas=frame.querySelector("canvas"), ctx=canvas.getContext("2d")
const play=frame.querySelector("button"), seek=frame.querySelector("input"), clock=frame.querySelector("#film-time")
const preview=new URLSearchParams(location.search).has("roteiro")
const duration=preview?342:60
const stamp=t=>Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0")
frame.querySelector("#film-total").textContent=stamp(duration)
const scenes=preview?[
 [
  0,
  "Cursos sob demanda",
  "Como nasce|um curso?",
  "Imagine que hoje é o seu primeiro dia na equipe de vendas. Um cliente quer fechar um pedido importante, mas pede doze por cento de desconto. Você sabe onde preencher o valor. A dúvida é outra. Pode aprovar esse desconto ou precisa chamar alguém?",
  "Pedido recebido",
  "Desconto de 12%",
  "Quem decide?"
 ],
 [
  18,
  "Cursos sob demanda",
  "O trabalho|vem primeiro",
  "É desse tipo de dúvida que nasce um curso na Tekipédia Business. Cada empresa tem seus sistemas, suas regras e suas exceções. Para montar a aula, começamos pelo caminho que um pedido percorre, desde a conversa com o cliente até a confirmação da venda.",
  "Manual comercial",
  "Pedidos anteriores",
  "Regra de aprovação"
 ],
 [
  36,
  "Cursos sob demanda",
  "O que vale|para este caso?",
  "A empresa escolhe os documentos e as telas que podem servir de referência. Neste exemplo, o manual comercial estabelece um limite de dez por cento. Um pedido anterior mostra onde registrar a justificativa. E a liderança confirma quem tem autoridade para aprovar uma exceção.",
  "Política em vigor",
  "Limite de 10%",
  "Acima disso → gerência"
 ],
 [
  54,
  "Cursos sob demanda",
  "Uma venda,|três papéis",
  "Agora podemos separar o que cada pessoa precisa aprender. Quem vende prepara a justificativa. Quem gerencia verifica a margem e decide se autoriza o desconto. O financeiro confere se o valor faturado corresponde ao que foi aprovado. Cada função recebe uma trilha própria.",
  "Vendas · justificar",
  "Gerência · decidir",
  "Financeiro · conferir"
 ],
 [
  71,
  "Cursos sob demanda",
  "O roteiro|da aula",
  "Na trilha de vendas, a primeira aula apresenta a regra. A segunda mostra o campo de desconto. Na terceira, o colaborador precisa tomar uma decisão sozinho. Antes de publicar o curso, a pessoa responsável pelo processo revisa as etapas e confere as respostas.",
  "Conhecer a regra",
  "Praticar no pedido",
  "Explicar a escolha"
 ],
 [
  88,
  "Cursos sob demanda",
  "Você aprovaria|os 12%?",
  "Voltamos ao pedido do cliente. Se você aprovar os doze por cento diretamente, a simulação explica por que o valor ultrapassa sua alçada. Você pode tentar outra vez, incluir a justificativa e enviar o pedido à gerência. Tudo isso sem mexer em uma venda real.",
  "Aprovar agora",
  "Enviar à gerência",
  "Cancelar pedido"
 ],
 [
  106,
  "Cursos sob demanda",
  "O próximo|exercício",
  "Para saber se a regra ficou clara, mudamos o cenário. Desta vez, o desconto é de oito por cento. Você ainda precisa pedir autorização? Quem entende a diferença pode seguir em frente. Quem ainda tem dúvidas recebe outra oportunidade de praticar.",
  "Pedido de 8%",
  "Dentro do limite",
  "Aprovar diretamente"
 ],
 [
  123,
  "Cursos sob demanda",
  "Na primeira|semana",
  "No painel de cursos, o colaborador encontra a próxima aula, os treinamentos obrigatórios e os prazos. Pode começar no computador e retomar pelo celular. Se uma dúvida aparecer durante o trabalho, a extensão do navegador aproxima a explicação da tela em que ela surgiu.",
  "Minha trilha",
  "Próxima aula",
  "Meus certificados"
 ],
 [
  141,
  "Integrações",
  "Como os dados|se conectam?",
  "Mas como essas ferramentas se conectam? Vamos seguir o mesmo pedido até a equipe de tecnologia. Depois de uma atualização, a confirmação da venda começa a demorar. O Datadog registra um alerta de latência. A primeira pergunta é onde a requisição perdeu tempo.",
  "Datadog · alerta",
  "API de pedidos",
  "Tempo de resposta"
 ],
 [
  158,
  "Integrações",
  "Por dentro da|requisição",
  "Com a aplicação instrumentada pelo OpenTelemetry, cada etapa da requisição pode gerar um registro de duração, chamado span. Os registros compartilham um identificador de rastreamento. No Jaeger, a equipe acompanha a sequência e percebe que a maior espera aconteceu na consulta ao banco de dados.",
  "OpenTelemetry",
  "Jaeger · trace",
  "Banco de dados"
 ],
 [
  176,
  "Integrações",
  "Métricas|e registros",
  "No Grafana, a equipe compara o tempo de resposta medido pelo Prometheus com os registros do Loki. Filtra pelo serviço e pelo horário do alerta. Quando o identificador da requisição também aparece nos registros, fica mais fácil localizar a mensagem de erro daquela venda.",
  "Prometheus · p95",
  "Grafana Loki · logs",
  "Grafana · comparação"
 ],
 [
  194,
  "Integrações",
  "Do incidente|para a aula",
  "O chamado no ServiceNow descreve o impacto. A tarefa no Jira registra a correção. E a página do Confluence explica quando reverter uma atualização. Com essas fontes autorizadas, a Tekipédia monta um exercício. Que evidência você procuraria antes de decidir pela reversão?",
  "ServiceNow · incidente",
  "Jira · correção",
  "Confluence · guia"
 ],
 [
  211,
  "Integrações",
  "Aprender|com o código",
  "No GitHub, a extensão apresenta o objetivo do repositório e indica a documentação relevante. Em uma aula sobre a mesma aplicação, por exemplo, o desafio é testar a criação de pedidos. A pessoa envia uma requisição sem cliente e verifica se a resposta corresponde ao erro previsto no contrato da API.",
  "GitHub · README",
  "POST /pedidos",
  "Teste esperado · 422"
 ],
 [
  231,
  "Integrações",
  "Acesso e|comunicação",
  "Para acessar recursos restritos, o colaborador usa a rede privada da empresa quando necessário. O acesso único, conhecido como S S O, confirma sua identidade pelo provedor corporativo. Já o Slack e o Microsoft Teams podem levar o lembrete da próxima atividade até a equipe.",
  "VPN corporativa",
  "SSO · identidade",
  "Slack e Teams"
 ],
 [
  249,
  "Integrações",
  "A conclusão|volta ao sistema",
  "Quando a aula termina, um webhook pode avisar outro sistema. Neste exemplo, a Tekipédia envia uma requisição do tipo post com o identificador do curso, a pessoa e o horário da conclusão. O sistema de destino confirma o recebimento, e a equipe consulta o resultado no histórico de entregas.",
  "course.completed",
  "POST /events/learning",
  "HTTP 200 · recebido"
 ],
 [
  269,
  "Desenvolvimento",
  "A visão de|quem lidera",
  "De volta à equipe comercial, a liderança consegue relacionar o resultado das atividades ao plano de desenvolvimento individual. Se a meta é ganhar autonomia, vale observar em quais situações a pessoa ainda pede ajuda. Esse é um ponto concreto para a próxima conversa com o gestor.",
  "PDI · autonomia",
  "Meta individual",
  "Prática de exceções"
 ],
 [
  288,
  "Desenvolvimento",
  "O painel|do RH",
  "Para o RH, a prioridade é acompanhar quem precisa concluir cada treinamento. A equipe distribui cursos por função, consulta vencimentos e envia lembretes para quem tem pendências. Quando os critérios são cumpridos, o certificado reúne nome, data e carga horária para uma futura auditoria.",
  "Atribuir por função",
  "Lembrar vencimentos",
  "Emitir certificados"
 ],
 [
  306,
  "Desenvolvimento",
  "E se a regra|mudar?",
  "Agora imagine que a política comercial mudou. O novo limite é de quinze por cento. Aquele pedido de doze por cento passa a ter outra resposta. A empresa revisa a simulação e envia a atualização para as pessoas que usam essa regra no dia a dia.",
  "Novo limite de 15%",
  "Revisar a resposta",
  "Publicar atualização"
 ],
 [
  325,
  "Desenvolvimento",
  "Seu primeiro|curso",
  "Pense na última vez em que alguém da sua equipe precisou interromper o trabalho para perguntar como fazer uma tarefa. Traga essa pergunta para uma demonstração da Tekipédia Business. Vamos mostrar como ela pode se transformar na primeira aula da sua empresa.",
  "Escolha um processo",
  "Traga uma dúvida",
  "Agende uma conversa"
 ]
]:[
[0,"O trabalho real","Como nasce|uma aula?","Tudo começa com uma decisão que sua equipe precisa tomar.","Um pedido chega","O cliente pede 12%","Quem pode aprovar?"],
[5,"Fontes autorizadas","O que a equipe|já sabe?","A Tekipedia reúne os procedimentos, as conversas e os registros dos sistemas que sua empresa autoriza.","Slack e Teams","Logs e métricas","Manual de vendas"],
[12,"Contexto","Qual é a regra|do desconto?","No nosso exemplo, o cliente pede doze por cento de desconto. O vendedor só pode aprovar dez.","Pedido recebido","Desconto de 12%","Limite de 10%"],
[19,"Responsabilidades","Quem decide|cada etapa?","Quem vende aprende a encaminhar a exceção. A gerência aprende a avaliar a margem e registrar a decisão.","Vendas · encaminhar","Gerência · avaliar","Financeiro · conferir"],
[27,"Roteiro de aprendizado","Da regra|à prática.","Organizamos o curso em etapas. Primeiro, entender a regra. Depois, simular o pedido e receber uma explicação para cada escolha.","Conhecer a política","Simular a venda","Revisar a decisão"],
[36,"Simulação","Você aprovaria|os 12%?","Na tela do pedido, a pessoa pratica sem alterar uma venda real. Acima de dez por cento, é preciso chamar a gerência.","Aprovar agora","Enviar à gerência","Cancelar pedido"],
[44,"Acompanhamento","Onde ainda|há dúvidas?","O RH acompanha o progresso da equipe, os prazos e os certificados.","8 de 10 acertos","2 casos para revisar","Reforço sugerido"],
[50,"Atualização","A política|mudou?","Quando o limite muda, a equipe revisa a aula e publica a nova regra.","Novo limite de 15%","Revisar simulação","Atualizar a trilha"],
[55,"Tekipedia Business","Sua operação.|Seu curso.","Tekipedia Business. Vamos criar a primeira trilha da sua empresa?","Processos reais","Prática guiada","Mais autonomia"]
]
const images=["slack.svg","microsoft-teams.svg","datadog-app.png","grafana-mark.svg","otel-mark.svg","prometheus-mark.svg","loki-mark.svg","jaeger-mark.svg","teki-cursos.webp","teki-celebrate.webp","business-3d.webp"].map(file=>{
 const img=new Image()
 img.src=new URL(file,import.meta.url)
 return img
})
const ink="#102427",lime="#bcfa9e", white="#fafbf8"
const clamp=x=>Math.max(0,Math.min(1,x))
function box(x,y,w,h,r,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
}
function label(str,x,y,size,color,max=660){
 ctx.fillStyle=color;ctx.font="bold "+size+"px Inter, Arial";ctx.fillText(str,x,y,max)
}
function image(i,x,y,w){
 const img=images[i]
 if(!img.naturalWidth)return
 const h=w*img.naturalHeight/img.naturalWidth
 ctx.drawImage(img,x-w/2,y-h/2,w,h)
}
function line(x,y,X,Y,t){
 const p=t-Math.floor(t)
 ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x,y+65,X,Y-65,X,Y)
 ctx.strokeStyle="#6eb799";ctx.lineWidth=4;ctx.stroke()
 box(x+(X-x)*p*p*(3-2*p)-6,y+195*p*(1-p)**2+3*p*p*(1-p)*(Y-y-65)+(Y-y)*p**3-6,12,12,6,lime)
}
let time=0,base=0,playing=false,raf,audio,last=-1,beat=-1
const track=new Audio(new URL(preview?"course-preview.mp3":"course-mix.mp3",import.meta.url).href)
function draw(){
 const i=scenes.findLastIndex(s=>time>=s[0])
 const [start,tag,title,voice,...items]=scenes[i], t=time-start
 const poster=time===0, u=poster?3:t
 const light=i===5||i===7
 box(0,0,1600,900,0,ink)
 box(790,0,810,820,0,"#103936")
 box(0,0,790,820,0,light?lime:"#ecf7ef")
 for(let n=0;n<110;n++)box(800+(n*157+time*23)%800,(n*87+time*18)%810,4,4,2,"#ffffff26")
 label(String(i+1).padStart(2,"0")+"   /   "+tag.toUpperCase(),65,101,27,"#07583f")
 title.split("|").forEach((word,j)=>{
 const f=clamp((u-j*.18)*2.6)
 ctx.globalAlpha=f
 label(word,62,260+j*101+60*(1-f)**3,94,ink,672)
 ctx.globalAlpha=1
 })
 const length=(scenes[i+1]?.[0]??duration)-start
 const chunks=voice.match(/tekipedia-business-preview/.{1,115}(?:\s|$)/g)||[voice]
 const part=Math.min(chunks.length-1,Math.floor(t/length*chunks.length))
 const words=chunks[part].trim().split(" ")
 let row="",y=483
 for(const word of words){
 ctx.font="bold 33px Inter, Arial"
 if(ctx.measureText(row+word).width>640){label(row,66,y,33,"#265347");row="";y+=45}
 row+=word+" "
 }
 label(row,66,y,33,"#265347")
 if(i===scenes.length-1)image(10,325,713,510)
 else for(let k=0;k<scenes.length;k++)box(67+k*640/scenes.length,730,640/scenes.length-7,9,4,k<=i?"#087555":"#a6c7b6")
 const cx=1190
 for(let k=0;k<8;k++){
 const x=875+k*90,y=107+15*Math.sin(time*3+k)
 line(x,y,cx,270,time*.78+k/8)
 const f=clamp((u-.055*k)*4)
 box(x-36,y-36-130*(1-f)**2,72,72,19,white)
 image(k,x,y-130*(1-f)**2,48)
 }
 box(975,230,430,84,42,ink);image(10,cx,272,345)
 const split=i===3||i===4
 if(i===7){
 ctx.save()
 ctx.strokeStyle=lime;ctx.lineWidth=5;ctx.setLineDash([16,13]);ctx.lineDashOffset=-time*80
 ctx.beginPath();ctx.moveTo(920,614);ctx.bezierCurveTo(778,614,778,106,850,106);ctx.stroke()
 ctx.restore()
 }
 items.forEach((item,k)=>{
 const f=clamp((u-.48-k*.52)*3)
 const active=preview?k===Math.min(2,Math.floor(u*3/length)):i===5?k===1&&t>3:k===Math.min(2,Math.floor(u/1.6))
 const y=392+k*111,x=cx+(split?(k-1)*70:0)+190*(1-f)**3
 ctx.globalAlpha=f
 if(!k)line(cx,315,x,352,time)
 else line(x-(split?70:0),y-70,x,y-41,time)
 box(x-268,y-41,536,82,20,active?lime:white)
 label(active&&i===5?"✓":"0"+(k+1),x-239,y+12,30,"#076047")
 label(item,x-166,y+12,35,ink,410)
 ctx.globalAlpha=1
 })
 if(!preview&&i===6){
 box(925,719,405,14,7,ink)
 box(925,719,405*.8*clamp(u/2),14,7,lime)
 }
 if(i===scenes.length-1)label("Agende uma demonstração",894,742,32,lime,460)
 image(i>=6?9:8,1470,728+6*Math.sin(time*4),130)
 box(0,812,1600*clamp(u/((scenes[i+1]?.[0]||duration)-start)),6,0,lime)
 seek.value=time*100;clock.textContent=stamp(time)
 if(playing) soundtrack(i,voice,t)
}
function tone(hz,end,duration,volume,type="sine"){
 if(!audio)return
 const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime
 o.type=type;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,now+duration)
 g.gain.value=.0001;g.gain.linearRampToValueAtTime(volume,now+.012)
 g.gain.exponentialRampToValueAtTime(.0001,now+duration)
 o.connect(g).connect(audio.destination);o.start();o.stop(now+duration)
}
function soundtrack(i,text,t){
 if(last!==i){
 last=i
 tone(360,75,.36,.085,"triangle")

 }
 const n=Math.floor(t*8)
 if(n===beat)return
 beat=n

 if(n<5)tone(1100,350,.048,.025,"triangle")
 if([4,8,12].includes(n))tone(260,740+n*24,.2,.048)
 if(i===5&&n===24)tone(660,990,.45,.08)
}
function tick(){
 time=Math.min(duration,track.currentTime)
 if(time>=duration)pause()
 draw()
 if(playing)raf=requestAnimationFrame(tick)
}
function pause(){
 playing=false;cancelAnimationFrame(raf);track.pause();audio?.suspend()
 play.style.opacity=time>0&&time<60?".82":"1";play.style.width=time>0?"8%":"";play.classList.remove("is-hidden");play.setAttribute("aria-label","Reproduzir vídeo")
 play.firstElementChild.textContent=time===duration?"↻":"▶"
}
function toggle(){
 if(playing)return pause()
 if(time>=duration){time=0;last=-1}
 if(window.AudioContext)audio??=new AudioContext()
 audio?.resume();track.currentTime=time;track.play().catch(pause)
 base=performance.now()-time*1000;playing=true
 play.style.opacity="0";play.classList.add("is-hidden");play.setAttribute("aria-label","Pausar vídeo");tick()
}
frame.onclick=e=>{if(!e.target.closest(".film-controls"))toggle()}
seek.max=duration*100
seek.oninput=()=>{
 time=Number(seek.value)/100;base=performance.now()-time*1000
 track.currentTime=time;last=beat=-1
 if(!playing)play.firstElementChild.textContent=time===duration?"↻":"▶"
 draw()
}
document.addEventListener("visibilitychange",()=>{if(document.hidden&&playing)pause()})
track.onended=()=>{time=duration;pause();draw()}
draw()
Promise.allSettled(images.map(img=>img.decode())).then(draw)
