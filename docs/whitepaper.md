# CIXP · A experiência que atravessa a rede

**Collective Intelligence Exchange Protocol**
Whitepaper técnico e manifesto · Edição 0.0.1 · Dezembro de 2026
Idealização de Andre Ambrósio · Rovemark

[PDF com o manifesto](CIXP-Whitepaper-PT.pdf) · [Manifesto](../MANIFESTO.md) · [Guia do laboratório](guia.md) · [Especificação](../spec/cache-lab.md)

![Ilustração artística de raízes e micélio](../assets/forest.png)

## Da floresta à hipótese

**Resumo.** O CIXP investiga como preservar uma experiência, permitir sua contestação e medir se outro participante toma uma decisão melhor ao recebê-la. A primeira implementação demonstra o percurso de quatro registros assinados entre três processos locais. A transferência de aprendizagem entre agentes autônomos continua uma hipótese experimental.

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

## Anatomia de uma experiência

Uma Cognitive Unit, ou CU, é um registro imutável de uma contribuição. O desenho amplo prevê contexto, método, autoria, permissão, origem, resultados e relações. A edição 0.0.1 usa um subconjunto fechado para permitir que outro implementador reproduza cada cálculo sem executar instruções recebidas.

### O envelope de laboratório

**Identidade.** O autor é uma chave pública Ed25519. O corpo inclui identificador do protocolo, tipo, autor, alvo, cenário e evidência. Identidades distintas podem pertencer ao mesmo operador.

**Integridade.** O emissor serializa os campos em ordem fixa, acrescenta um prefixo de domínio e calcula SHA-256. A assinatura cobre os mesmos bytes. O receptor reconstrói o corpo e as medições antes de aceitar o objeto. O perfil define a ordem, os valores e a codificação exatos [8].

**Relações.** Uma experiência inicia o histórico. Uma avaliação aponta para uma experiência e oferece outra medição. Uma retratação aponta para a experiência ou avaliação do próprio autor. A retirada conserva os bytes anteriores para que o leitor consiga reconstruir o que mudou.

### O que conta como evidência

Dois guardiões podem ter o mesmo registro. O identificador permite reconhecer a duplicata. Duas chaves podem também repetir o mesmo procedimento. A independência experimental exige examinar origem, método e dados. Neste perfil, emitir novamente o mesmo corpo sob a mesma chave produz o mesmo identificador. Não há contagem de repetições independentes.

Uma assinatura permite verificar a relação entre a mensagem e uma chave. A alegação só ganha sustentação empírica quando um teste apropriado permite avaliá-la.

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

## Soberania e confiança

A versão de laboratório reduz o que pode ser publicado a três cenários sintéticos e suas relações. O serviço local expõe o histórico compartilhado completo aos processos que o alcançam. O banco armazena a chave privada sem cifragem. O uso previsto é uma máquina de desenvolvimento confiável. O relatório exportado inclui chaves públicas, medições e assinaturas.

### A fronteira proposta para dados reais

A arquitetura futura prevê cinco camadas. Contexto de trabalho e memória individual permanecem locais. Grupos privados compartilham sob autorização. A memória coletiva recebe experiências liberadas. Sínteses herdam as restrições das fontes até que uma política autorize outro destino.

A Cognitive Membrane deverá classificar a origem, reduzir conteúdo, propagar restrições e conferir a saída final, incluindo metadados. Uma associação, um vetor ou um identificador podem revelar tanto quanto um trecho de texto. Uma negativa ou falha da política deverá bloquear a transmissão. Credenciais ficam em um cofre separado.

### Autoridade local

O desenho de experimentos futuros prevê que um par descreva uma pergunta e que o receptor selecione uma rotina local admitida. O operador controla tempo, processamento e acesso a dados. Um resultado recebido não concede permissão para agir.

A retirada alcança os participantes que a recebem e respeitam. Nenhum protocolo aberto garante a exclusão de cópias externas já entregues. Por isso, o momento decisivo para a privacidade é anterior à publicação.

## Onde procurar inovação

O AEXP já descreve evidências contrárias e avaliações com controle [9]. O Mesh Memory Protocol propõe identificar ecos pela linhagem [10]. O EvoMap documenta reprodução entre nós [11]. O ponto de pesquisa do CIXP é a passagem de uma divergência para um experimento discriminante que ajude um participante novo a decidir.

### Uma pergunta que a rede poderia formular

Duas instalações discordam sobre o cache. Uma hipótese é que o problema dependa da presença de escritas. Outra é que o dado incorreto apareça durante o atraso entre escrita e invalidação. Para distingui-las, um terceiro participante mantém a frequência de escrita constante e varia apenas o atraso. O desenho acompanha trabalhos de descoberta contrastiva [12].

O Dreamer proposto organizaria hipóteses e pediria medições. Um operador com condições relevantes escolheria se deseja contribuir. O protocolo preservaria também uma resposta inconclusiva. O receptor poderia então conferir se sua tolerância a dados antigos cabe no intervalo observado.

### O custo de uma resposta

A rede precisaria comparar o valor esperado de esclarecer a dúvida com o custo de executar outra tentativa. Uma única observação rara pode eliminar uma regra geral. Uma centena de cópias idênticas pode melhorar disponibilidade sem acrescentar evidência.

A prioridade técnica é demonstrar interoperabilidade com o menor conjunto possível de campos. Um formato adicional só se justifica quando um teste de ida e volta revela perda de contexto, permissão, origem ou significado. A investigação de originalidade continua aberta.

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

### Reproduzir o ensaio

[Baixar o código da versão](https://github.com/Rovemark/cixp/releases/tag/v0.0.1) e executar `node bin/cixp.js demo` e `node --test` com Node.js 22.13 ou superior e SQLite nativo. Para explorar o relatório visual, obter o pacote do painel na mesma release. A imagem da floresta é uma ilustração artística gerada por IA. A captura do painel registra uma execução local. Código e documentação técnica sob Apache-2.0.
