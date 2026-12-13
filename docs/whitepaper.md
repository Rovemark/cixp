# CIXP · A experiência que atravessa a rede

**Collective Intelligence Exchange Protocol**
Whitepaper técnico e manifesto · Edição de pesquisa 2 · CIXP 0.0.1 · Dezembro de 2026
Idealização de Andre Ambrósio · Rovemark

[PDF com o manifesto](CIXP-Whitepaper-PT.pdf) · [Manifesto](../MANIFESTO.md) · [Guia do laboratório](guia.md) · [Especificação](../spec/cache-lab.md)

![Ilustração artística de raízes e micélio](../assets/forest.png)

## Da floresta à hipótese

**Resumo.** O CIXP investiga como preservar uma experiência, permitir sua contestação e medir se outro participante toma uma decisão melhor ao recebê-la. Em 128 sequências sintéticas, a invalidação imediata evitou 448 consultas sem leituras antigas. Em quatro controles de replicação, uma cópia assinada continuou ativa após a retirada na origem quando faltou a atualização do intermediário. A transferência de aprendizagem entre agentes autônomos continua uma hipótese experimental.

### A origem da imagem

Em 1997, Suzanne Simard e colegas publicaram na Nature um estudo de campo sobre a transferência de carbono entre espécies de árvores ectomicorrízicas [1]. Hifas são filamentos de fungos. Quando conectam raízes de plantas diferentes, podem formar uma rede micorrízica comum. A expressão Wood Wide Web tornou essa imagem conhecida entre públicos muito além da ecologia [2].

A história também contém uma advertência para projetistas. Uma revisão de 2023 apontou interpretações excessivas e viés favorável a resultados positivos na literatura sobre essas redes [3]. Saber que existe uma conexão, medir algo que passou por ela e demonstrar benefício para quem recebeu são três perguntas distintas.

### Três perguntas para uma rede digital

**Conexão.** Um participante consegue localizar e alcançar um par? Nesta edição o operador informa uma porta local conhecida.

**Transferência.** Um participante consegue recuperar os mesmos bytes, conferir autoria e preservar a contestação quando o autor fica offline? É a pergunta do laboratório.

**Benefício.** Um participante novo evita um erro em uma tarefa inédita, descontado o custo de descobrir, verificar e aplicar a regra? Esse é o próximo teste científico.

## Uma experiência precisa de contexto

A proposta original de Andre Ambrósio, em setembro de 2026, começou com o nome BrainNet. A imagem do micélio orientou o desenho da distribuição. As Brainets de Pais-Vieira, Nicolelis e colaboradores [4] e o BrainNet de Jiang e colaboradores [5] inspiraram a pergunta sobre cooperação entre unidades independentes. Os arquétipos de Jung serviram como metáfora para o acesso a padrões que o participante nunca viveu diretamente.

Na computação, o raciocínio baseado em casos oferece um precedente direto. Recuperar uma experiência, adaptá-la, revisá-la e preservá-la forma um ciclo de aprendizagem. Ontañón e Plaza investigaram em 2002 a troca de casos entre agentes com experiências complementares [6].

### A diferença que merece ser investigada

Uma aplicação de catálogo consulta o mesmo registro repetidas vezes. Uma aplicação de estoque também o faz, mas uma venda pode alterar a quantidade entre duas consultas. Para a primeira, a economia de leituras pode ser suficiente. Para a segunda, uma resposta desatualizada pode invalidar toda a solução.

Quando a mesma estratégia produz efeitos opostos, o CIXP propõe registrar a divergência e buscar a menor mudança de contexto que explique o resultado. A estratégia candidata passa a incluir o limite em que deve ser abandonada.

### O risco de aprender a coisa errada

O SkillsBench relata ganhos médios com habilidades selecionadas e perdas em uma parte das tarefas [7]. Uma média positiva pode esconder prejuízo para alguns receptores. O ensaio proposto deve contar separadamente decisões que melhoraram, decisões que pioraram e casos em que o agente preferiu se abster.

## O que um receptor pode concluir

**Tese.** Uma rede que encaminha apenas afirmações positivas torna barato repetir erros. Propomos transportar também o contexto que restringe cada afirmação e os eventos que mudam sua interpretação. O custo adicional só se justifica quando a informação muda uma decisão ou mantém uma correção disponível.

### Um modelo mínimo

Seja U o conjunto de envelopes verificáveis e Sᵢ o conjunto aceito pelo nó i. Uma experiência e descreve uma estratégia aplicada a um contexto. Uma avaliação a aponta para e. Uma retirada r aponta para e ou a e deve ter a mesma chave do alvo. Uma referência pode chegar antes do alvo no mesmo lote. Ao fim da transação, todo alvo precisa existir na união da base local com o lote.

A visão disponível em i contém três possibilidades relevantes. O objeto pode estar ausente. Pode estar presente sem retirada conhecida. Pode estar presente com uma retirada válida. A segunda condição significa apenas que i desconhece uma retirada. Dois leitores igualmente honestos podem apresentar estados diferentes durante uma partição.

### Separar três custos

O custo de transportar uma experiência depende de quantas cópias circulam. O custo de avaliar depende de quantas verificações independentes são feitas. O custo de errar depende do contexto do receptor. O mesmo cache que economiza sete acessos a um catálogo pode fornecer um saldo incorreto. Uma política de escolha precisa representar os três termos.

A edição atual mede apenas acessos lógicos e erros no exemplo de cache. Custos de rede, inferência e dano por decisão são variáveis a medir. Essa distinção limita o que se pode concluir do ensaio.


## Anatomia de uma experiência

Uma Cognitive Unit, ou CU, é um registro imutável de uma contribuição. O desenho amplo prevê contexto, método, autoria, permissão, origem, resultados e relações. A edição 0.0.1 usa um subconjunto fechado para permitir que outro implementador reproduza cada cálculo sem executar instruções recebidas.

### O envelope de laboratório

**Identidade.** O autor é uma chave pública Ed25519. O corpo inclui identificador do protocolo, tipo, autor, alvo, cenário e evidência. Identidades distintas podem pertencer ao mesmo operador.

**Integridade.** O emissor serializa os campos em ordem fixa, acrescenta um prefixo de domínio e calcula SHA-256. A assinatura cobre os mesmos bytes. O receptor reconstrói o corpo e as medições antes de aceitar o objeto. O perfil define a ordem, os valores e a codificação exatos [8].

**Relações.** Uma experiência inicia o histórico. Uma avaliação aponta para uma experiência e oferece outra medição. Uma retratação aponta para a experiência ou avaliação do próprio autor. A retirada conserva os bytes anteriores para que o leitor consiga reconstruir o que mudou.

### O que conta como evidência

Dois guardiões podem ter o mesmo registro. O identificador permite reconhecer a duplicata. Duas chaves podem também repetir o mesmo procedimento. A independência experimental exige examinar origem, método e dados. Neste perfil, emitir novamente o mesmo corpo sob a mesma chave produz o mesmo identificador. Não há contagem de repetições independentes.

Uma assinatura permite verificar a relação entre a mensagem e uma chave. A alegação só ganha sustentação empírica quando um teste apropriado permite avaliá-la.

## Propriedades e contraexemplos

### A união é condicional

Para um lote B verificável, com referências resolvidas e dentro da cota, a atualização é S′ = S ∪ B por identificador. Logo, reaplicar B deixa S′ inalterado. O emissor pode repetir o mesmo objeto após perder a resposta de uma sincronização. Uma segunda entrega não constitui uma segunda observação.

Para dois lotes admissíveis cuja união também seja admissível, a ordem das incorporações não altera o conjunto final de identificadores. Essa conclusão depende de a execução chegar ao fim e de cada estado intermediário ser válido. Um lote só de avaliações pode falhar se chegar antes das experiências correspondentes.

### Quando a convergência falha

Dois nós têm 255 registros em comum e recebem um objeto exclusivo cada. Ambos ocupam suas 256 posições. Uma troca completa requer espaço para 257 identificadores e os dois rejeitam a operação. A rede permanece conectada, mas a convergência falha. Uma retratação nova também pode ficar sem espaço.

A edição de laboratório prefere rejeição integral a descarte silencioso. Para uma edição de uso prolongado, propomos reservar capacidade para correções, medir o atraso de retirada e definir como compactar o histórico sem reativar recomendações retiradas. As três decisões precisam de testes de partição e reinício.

### Limite da retirada

Depois de incorporar uma retirada, uma nova cópia do original não o reativa enquanto a retirada permanecer no banco. Essa propriedade é local. Um banco recriado a partir de uma réplica antiga pode voltar a apresentar a experiência como ativa. O perfil atual não fornece uma prova global de atualização.


## Um segundo leitor para os mesmos bytes

Uma implementação independente pode começar pelo [vetor público](https://github.com/Rovemark/cixp/blob/main/spec/experience.json). Ele contém apenas uma chave pública, um registro e sua assinatura. Todas as operações usam bytes explícitos para que divergências possam ser localizadas antes da camada de rede.

### Do corpo à assinatura

Reconstruir o corpo, na ordem de protocolo, tipo, autor, alvo, cenário e evidência. Usar os nomes ingleses exatos do perfil. O objeto de evidência ordena baselineReads, originReads e staleReads. Codificar em JSON compacto UTF-8, sem quebra final. Acrescentar antes do corpo a sequência ASCII cixp/cache-lab/1 e um byte zero.

Aplicar SHA-256 à sequência completa e comparar os 64 dígitos hexadecimais minúsculos com id. Decodificar autor e assinatura em base64url sem preenchimento. Verificar Ed25519 sobre a sequência completa que entrou no hash. A chave pública ocupa 32 bytes e a assinatura 64 [13].

### O que tentar quebrar

Alterar uma medição conservando a assinatura deve falhar. Uma propriedade adicional no corpo também deve falhar. Reordenar propriedades na mensagem de transporte deve funcionar se o receptor reconstruir a ordem assinada. Acrescentar uma avaliação de alvo inexistente deve rejeitar a transação inteira.

O perfil fechado usa uma ordem própria. Generalizar a objetos arbitrários exigirá decidir sobre números, Unicode e chaves repetidas antes da análise sintática. A RFC 8785 [14] é candidata para outra versão. Alterar o algoritmo atual exige um novo identificador de protocolo e vetores de migração.


## O caminho entre três nós

A primeira versão separa identidade, armazenamento e transporte. Cada processo servidor lê um banco SQLite próprio. O operador inicia a transferência por uma porta conhecida em 127.0.0.1. Uma cópia inclui o histórico compartilhado completo. Cada receptor valida os objetos e as relações antes de confirmar a transação local.

### A publica. B preserva.

O autor A cria uma experiência com oito leituras da mesma chave. B recupera o registro, verifica a assinatura e o armazena. Uma segunda sincronização importa zero novos registros. O processo A é encerrado.

### C encontra uma exceção

O avaliador C começa com banco vazio. Ele busca a cópia em B e compara o conteúdo recuperado com o original. A execução introduz uma escrita e testa o efeito de invalidar o cache. C assina duas avaliações. B incorpora ambas.

### A volta e retira a recomendação

A reinicia com a mesma chave, recupera as avaliações de B e assina a retratação. A próxima sincronização leva a retirada de A a B e depois a C. O ensaio confere os quatro objetos em C e verifica que a retirada atingiu o registro correto.

### Limites operacionais

O perfil aceita até 256 objetos por banco e respostas de até 256 KiB. A transferência tem prazo de cinco segundos. Uma referência inválida invalida o lote inteiro. Uma retirada pode demorar a chegar a um participante desconectado. Se todos os provedores de uma experiência estiverem indisponíveis, a rede perde o acesso àquela experiência até que uma cópia volte.

## O primeiro resultado

O laboratório executa uma carga determinística sobre uma única chave. A origem começa com valor 1. Nos dois cenários com escrita, esse valor muda antes da quinta leitura. Cada resposta do cache é comparada ao valor vigente na origem. Sem cache, o controle faria oito consultas.

![Painel com as três condições experimentais](../assets/lab.png)

**Somente leitura.** Uma consulta à origem e zero respostas antigas. **Escrita sem invalidação.** Uma consulta e quatro respostas antigas. **Escrita com invalidação.** Duas consultas e zero respostas antigas.

O terceiro caso custa uma consulta adicional em relação ao segundo e restaura a correção das quatro leituras afetadas. Contar apenas consultas premiaria uma solução que devolveu dados incorretos em metade das leituras.

A sequência, a variação e a retirada são programadas. Não houve treinamento, inferência de modelo ou descoberta autônoma. Os números descrevem esse exemplo e não estimam latência, economia comercial ou efeito estatístico em produção.

## Ensaio I · 128 sequências de escrita

O exemplo principal altera o valor antes da quinta leitura. Para verificar a dependência desse momento, enumeramos todas as sequências com oito leituras e no máximo uma escrita em cada um dos sete intervalos entre elas. Cada intervalo vale 0 ou 1. Há 2⁷ = 128 sequências. Cada política recebe exatamente as mesmas 1.024 solicitações.

### Três políticas, dois resultados medidos

| Política | Consultas à origem | Leituras antigas | Sequências sem erro |
|---|---:|---:|---:|
| Acesso direto | 1.024 | 0 | 128 / 128 |
| Cache até o fim | 128 | 769 | 1 / 128 |
| Invalidação imediata | 576 | 0 | 128 / 128 |

O acesso direto sempre consulta a origem. O cache permanente paga uma consulta por sequência. A invalidação imediata custa uma consulta inicial por sequência e uma por escrita. Cada um dos sete intervalos contém uma escrita em exatamente 64 sequências. Logo, 128 + 7 × 64 = 576. A redução relativa diante do acesso direto é 43,75%.

O número 769 admite uma segunda verificação. Na leitura de posição j, contando a partir de 1, o valor inicial ainda serve em 2^(8−j) sequências. A soma de 128 a 1 em potências de dois é 255. Sob retenção permanente, as outras 1.024 − 255 = 769 respostas usam um valor antigo.

### Validade externa

As sequências têm peso igual por construção. A escrita é observada de imediato, sem concorrência nem perda de mensagens. O cálculo exclui o custo de produzir uma invalidação. A economia de consultas não estima ganho de tempo ou dinheiro em sistemas reais. [Programa](https://github.com/Rovemark/cixp/blob/main/research/reproduce.js) · [Resultado](https://github.com/Rovemark/cixp/blob/main/research/results.json)


## Ensaio II · Quando uma correção se perde

Em quatro execuções independentes, criamos três bancos novos. Variamos duas condições. B recebe uma cópia antes da primeira consulta de C? B volta a sincronizar com A depois de A retirar a experiência? C só consulta B. As transferências usam o servidor HTTP real do perfil local. Cada ensaio encerra o servidor anterior antes da etapa seguinte.

| Réplica inicial | Atualização após retirada | Primeira consulta de C | Visão final em C |
|---|---|---|---|
| Ausente | Ausente | Ausente | Ausente |
| Ausente | Recebida | Ausente | Retirada |
| Presente | Ausente | Disponível | Ativa localmente |
| Presente | Recebida | Disponível | Retirada |

### O resultado mais incômodo

Na terceira linha, C faz uma segunda sincronização com sucesso. A assinatura original continua válida. A recomendação já foi retirada na origem. Se uma interface disser “atualizado” com base apenas no sucesso da última consulta, estará induzindo uma interpretação que o protocolo não sustenta.

Na segunda linha, C descobre a recomendação e sua retirada pela primeira vez no mesmo lote. Uma política que agisse sobre cada chegada antes de conferir o conjunto inteiro poderia utilizar uma estratégia que já chega retirada. Essa é uma razão para calcular a visão de leitura depois da validação do lote.

### Consequência de projeto

O próximo perfil deve distinguir o instante da última consulta ao vizinho, a última evidência do autor e a idade máxima que a tarefa tolera. Para uma decisão sensível, o receptor pode se abster. O experimento controla a disponibilidade de registros em uma máquina. Ele não mede a chance de falha de uma rede mundial.


## Custos da distribuição

Se um nó guarda n unidades de tamanho médio b, uma sincronização completa transfere aproximadamente n × b bytes de objetos, além do envelope e transporte. Se p pares consultam esse provedor f vezes por hora, o envio cresce como p × f × n × b. Uma resposta idempotente pode incorporar zero novidades e ainda assim transferir o conjunto inteiro.

### Exemplo de dimensionamento

Com 200 unidades hipotéticas de 500 bytes, dez pares e seis consultas por hora, o provedor enviaria cerca de 6 MB por hora, antes de cabeçalhos. O valor é um cálculo de cenário. O perfil limita cada resposta recebida a 256 KiB e cada banco a 256 registros. Medir os tamanhos reais é trabalho separado.

Para r réplicas cuja probabilidade individual de indisponibilidade no momento da consulta é q, a disponibilidade idealizada é 1 − qʳ sob independência. Com q = 0,2 e r = 3, o cálculo dá 99,2%. Se todas as réplicas dependem da mesma tomada ou do mesmo operador, a queda conjunta pode reduzir esse número a 80%. Três chaves jamais bastam para demonstrar três domínios de falha.

### O que testar antes de escalar

Comparar cópia integral, inventário de identificadores e sincronização incremental pelo mesmo histórico. Medir bytes por objeto novo, consultas sem novidade, atraso de retirada e custo de verificar assinaturas. Injetar reconexões, anúncios vencidos e partições. Quando os identificadores forem sensíveis, uma lista de hashes também precisará de controle de acesso.

Uma futura DHT poderia localizar provedores por chave. A escolha de experiências por significado, condições e confiança continuaria dependendo do receptor.


## Soberania e confiança

A versão de laboratório reduz o que pode ser publicado a três cenários sintéticos e suas relações. O serviço local expõe o histórico compartilhado completo aos processos que o alcançam. O banco armazena a chave privada sem cifragem. O uso previsto é uma máquina de desenvolvimento confiável. O relatório exportado inclui chaves públicas, medições e assinaturas.

### A fronteira proposta para dados reais

A arquitetura futura prevê cinco camadas. Contexto de trabalho e memória individual permanecem locais. Grupos privados compartilham sob autorização. A memória coletiva recebe experiências liberadas. Sínteses herdam as restrições das fontes até que uma política autorize outro destino.

A Cognitive Membrane deverá classificar a origem, reduzir conteúdo, propagar restrições e conferir a saída final, incluindo metadados. Uma associação, um vetor ou um identificador podem revelar tanto quanto um trecho de texto. Uma negativa ou falha da política deverá bloquear a transmissão. Credenciais ficam em um cofre separado.

### Autoridade local

O desenho de experimentos futuros prevê que um par descreva uma pergunta e que o receptor selecione uma rotina local admitida. O operador controla tempo, processamento e acesso a dados. Um resultado recebido não concede permissão para agir.

A retirada alcança os participantes que a recebem e respeitam. Nenhum protocolo aberto garante a exclusão de cópias externas já entregues. Por isso, o momento decisivo para a privacidade é anterior à publicação.

## Quem pode enganar quem?

O laboratório supõe um computador de desenvolvimento confiável. O objetivo imediato é detectar erros de conteúdo e de relação. O desenho de uma rede aberta precisa declarar quais ataques cada mecanismo consegue limitar e qual decisão ainda exige confiança.

| Evento | Defesa ou limite atual |
|---|---|
| Alteração de uma medição assinada | Reconstrução da evidência, hash e assinatura |
| Retirada assinada por outra chave | Conferência da autoria do alvo |
| Vizinho omite uma retirada | A cópia pode parecer ativa mesmo após sincronização |
| Muitas chaves sob um operador | As identidades não provam independência |
| Leitura local do banco | Pode revelar a chave privada do nó |
| União maior que a cota | O lote é rejeitado, inclusive correções |

### Atores e responsabilidades

O autor controla a chave de emissão. O guardião escolhe o que serve e pode omitir registros. O avaliador observa uma condição específica. O receptor decide se o resultado é aplicável. Hoje todos podem estar na mesma máquina. Uma avaliação externa exigirá operadores distintos, evidência de execução e uma política explícita para dependências comuns.

### O que vai para a próxima etapa

Antes de aceitar material externo, separar autorização de transporte e de publicação, definir rotação e recuperação de chaves, testar limites de recursos e verificar a segregação de grupos. A derivação deve registrar quem produziu o objeto, qual atividade o originou e quais materiais influenciaram o resultado, seguindo conceitos de procedência do W3C [15].


## Onde procurar inovação

O AEXP já descreve evidências contrárias e avaliações com controle [9]. O Mesh Memory Protocol propõe identificar ecos pela linhagem [10]. O EvoMap documenta reprodução entre nós [11]. O ponto de pesquisa do CIXP é a passagem de uma divergência para um experimento discriminante que ajude um participante novo a decidir.

### Uma pergunta que a rede poderia formular

Duas instalações discordam sobre o cache. Uma hipótese é que o problema dependa da presença de escritas. Outra é que o dado incorreto apareça durante o atraso entre escrita e invalidação. Para distingui-las, um terceiro participante mantém a frequência de escrita constante e varia apenas o atraso. O desenho acompanha trabalhos de descoberta contrastiva [12].

O Dreamer proposto organizaria hipóteses e pediria medições. Um operador com condições relevantes escolheria se deseja contribuir. O protocolo preservaria também uma resposta inconclusiva. O receptor poderia então conferir se sua tolerância a dados antigos cabe no intervalo observado.

### O custo de uma resposta

A rede precisaria comparar o valor esperado de esclarecer a dúvida com o custo de executar outra tentativa. Uma única observação rara pode eliminar uma regra geral. Uma centena de cópias idênticas pode melhorar disponibilidade sem acrescentar evidência.

A prioridade técnica é demonstrar interoperabilidade com o menor conjunto possível de campos. Um formato adicional só se justifica quando um teste de ida e volta revela perda de contexto, permissão, origem ou significado. A investigação de originalidade continua aberta.

## Um protocolo para experimentar divergências

**Proposta de pesquisa.** A informação mais útil pode estar em um ambiente que ainda não aparece nos resultados. Quando duas avaliações discordam, um participante deve poder descrever a condição ausente sem entregar a conversa, os documentos ou os exemplos privados que deram origem à dúvida.

### Um pedido que possa ser recusado

O pedido identifica a alegação, aponta resultados incompatíveis, lista explicações concorrentes, define a variável que precisa mudar, a métrica, o orçamento máximo e quais informações podem retornar. O operador escolhe uma rotina local permitida. O objeto remoto não contém um comando executável.

Considere duas explicações para leituras antigas. Uma diz que qualquer escrita torna a estratégia inviável. Outra prevê falhas apenas quando a invalidação chega depois da leitura. Um ensaio controla a frequência de escrita e varia o atraso em zero, uma e duas leituras. O receptor precisa conhecer sua própria tolerância antes de aceitar a conclusão.

### Quando uma síntese perde sustentação

Uma síntese deve citar as evidências que a sustentam, as que a limitam e as condições sem cobertura. Se uma evidência for retirada, os consumidores marcam a síntese para nova avaliação. Retirar uma fonte pode deixar outras fontes válidas. Apagar toda a descendência perderia conhecimento independente e esconderia por que a confiança mudou.

Pedidos de pesquisa, múltiplos ancestrais, seleção de participantes e Dreamers pertencem a uma extensão ainda por especificar. O perfil atual admite apenas experiência, avaliação e retirada.


## Como tentar refutar a hipótese

Separar os casos de descoberta dos casos reservados antes do primeiro ensaio. Usar a mesma família de tarefas, modelos, ferramentas, limites de tempo e orçamento comparável. Registrar versões e sortear a ordem das condições. Um receptor novo recebe somente o material da condição sorteada.

### Quatro condições

**A · Individual.** O receptor utiliza a própria experiência. Essa condição mede a linha de base.

**B · Memória central.** O receptor consulta as mesmas unidades disponíveis em C, com política de recuperação equivalente. A comparação com A mede a contribuição do acesso aos relatos.

**C · Memória distribuída.** O receptor usa réplicas independentes e as mesmas evidências. Medir custo, latência, recuperação após falha e perda de acesso em relação a B.

**D · Descoberta distribuída.** Acrescentar a hipótese rival, o teste discriminante e a síntese com exceções. Repetir o mecanismo também em B e comparar com a escolha aleatória de um teste sob o mesmo orçamento.

### Critério de decisão

Medir o sucesso na primeira tentativa, a reincidência de erros, as abstenções e o custo total por tarefa correta. Incluir falhas e amortização do trabalho de descoberta. Publicar efeitos por contexto, incerteza e tentativas negativas.

Se ler os mesmos relatos brutos produzir resultado equivalente, a hipótese de benefício adicional da síntese perde sustentação. Se o mesmo ganho ocorrer com um banco central, atribuí-lo ao método de descoberta. Avaliar resiliência e soberania separadamente. Tamanho da amostra e efeito mínimo relevante permanecem em aberto até um estudo piloto.

## Critérios públicos de progresso

A Rovemark pode manter o padrão e ainda depender do julgamento de implementadores externos. Cada etapa abaixo inclui uma evidência que outra equipe deveria conseguir contestar.

### Compatibilidade

Um segundo leitor escrito sem importar o SDK verifica o vetor positivo, recusa alterações e produz os mesmos estados ao receber avaliações fora de ordem. Publicar a matriz de versões e os casos que falharam. Uma extensão deve preservar as permissões e a autoria ou declarar o que perde na tradução.

### Resiliência

Operadores em máquinas distintas repetem a jornada com a infraestrutura da Rovemark indisponível. Registrar quais nós já se conheciam, como um novo participante encontrou o primeiro par e quanto tempo uma retirada levou para alcançar cada leitor. Separar a capacidade de ingressar da capacidade de continuar.

### Transferência

Antes de executar tarefas reservadas, registrar critérios de exclusão, margem de qualidade, custo por tarefa correta e efeito mínimo de interesse. Usar pares por tarefa, publicar diferenças absolutas e estimar incerteza por grupo de tarefa. Comparar acertos perdidos, ganhos e abstenções. Disponibilizar resultados negativos com o mesmo detalhe dos positivos.

### Decisão de investimento

Se a distribuição melhorar disponibilidade e a síntese não aumentar acertos, a evidência favorece investir em replicação. Se a síntese funcionar igualmente bem num repositório central, sua utilidade continua real e sua causa é o método. Se o custo de verificar superar o benefício, reduzir o escopo é um resultado legítimo. O projeto precisa poder chegar a qualquer uma dessas conclusões.

## Fontes e reprodução

[1] [Simard et al. · Nature, 1997 · Transferência de carbono em campo](https://doi.org/10.1038/41557)

[2] [Nature Plants, 2024 · Selfish genes and mother trees](https://www.nature.com/articles/s41477-024-01721-z)

[3] [Karst, Jones e Hoeksema, 2023 · Evidência sobre redes micorrízicas](https://www.nature.com/articles/s41559-023-01986-1)

[4] [Pais-Vieira et al., 2015 · Brainets](https://pubmed.ncbi.nlm.nih.gov/26158615/)

[5] [Jiang et al., 2019 · BrainNet](https://pmc.ncbi.nlm.nih.gov/articles/PMC6467884/)

[6] [Ontañón e Plaza, 2002 · Case Exchange Strategies in Multiagent Learning](https://mlanthology.org/ecmlpkdd/2002/ontanon2002ecml-case/)

[7] [SkillsBench · avaliação de habilidades, preprint](https://arxiv.org/abs/2602.12670)

[8] [Rovemark · Perfil de comunicação do laboratório v0.0.1](https://github.com/Rovemark/cixp/blob/v0.0.1/spec/cache-lab.md)

[9] [AEXP · Especificação 0.1](https://github.com/symmetryseeker/dsh-akn-plugin/blob/main/spec/AEXP-0.1.md)

[10] [Mesh Memory Protocol · preprint](https://arxiv.org/abs/2604.19540)

[11] [EvoMap · Verifiable Trust](https://evomap.ai/wiki?doc=wiki%2F13-verifiable-trust)

[12] [Contrastive Discovery · preprint](https://arxiv.org/abs/2611.14514)

[13] [RFC 8032 · Ed25519](https://www.rfc-editor.org/rfc/rfc8032)

[14] [RFC 8785 · JSON Canonicalization Scheme](https://www.rfc-editor.org/rfc/rfc8785)

[15] [W3C · Modelo de procedência](https://www.w3.org/TR/prov-dm/)

### Reproduzir o ensaio

[Baixar o código da versão](https://github.com/Rovemark/cixp/releases/tag/v0.0.1) e executar `node bin/cixp.js demo` e `node --test` com Node.js 22.13 ou superior e SQLite nativo. Para os ensaios adicionais, usar o pacote multilíngue da mesma release, executar `node research/reproduce.js` e comparar com research/results.json. A imagem da floresta é uma ilustração artística gerada por IA. A captura do painel registra uma execução local. Código e documentação técnica sob Apache-2.0.
