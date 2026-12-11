# Mão Amiga: análise do problema e do modelo

## Qual é a dor?

Quem organiza uma ação pequena não acha ajuda para tarefas específicas. A cozinheira que faz 60 quentinhas no domingo não precisa de "voluntários" em geral. Precisa de 2 pessoas para cozinhar, 2 motoboys para entregar e 1 pessoa para embalar, naquele dia e naquele bairro. Hoje ela pede em grupos de WhatsApp e conta as respostas à mão. Muitas vezes descobre na véspera que ninguém vai entregar.

Do outro lado, quem quer ajudar não sabe onde nem como. A vontade existe, mas falta um convite concreto, perto de casa, que diga o que a pessoa vai fazer e por quanto tempo.

## Qual é o problema?

A oferta de ajuda e a demanda por ajuda não se encontram, principalmente fora das instituições formais:

- **As ações informais ficam invisíveis.** As plataformas de voluntariado são feitas para ONGs com CNPJ. A vizinha, o grupo da igreja e o coletivo do bairro ficam de fora.
- **A ajuda é pedida de forma genérica.** "Precisamos de voluntários" não diz o que fazer. Quem tem uma moto ou um carro não sabe que é exatamente o que falta.
- **A coordenação é manual.** Listas no WhatsApp, sem controle de vagas e sem confirmação, fazem uma tarefa faltar enquanto outra sobra.

## Qual o tamanho do problema?

- **Demanda:** 27,6% dos domicílios brasileiros (21,6 milhões) estavam em insegurança alimentar em 2023. Neles vivem 64,2 milhões de pessoas. Em 3,2 milhões de domicílios a insegurança era grave, com 8,7 milhões de pessoas passando fome ([IBGE, PNAD Contínua 2023](https://agenciadenoticias.ibge.gov.br/pt/agencia-noticias/39838-seguranca-alimentar-nos-domicilios-brasileiros-volta-a-crescer-em-2023.html?lang=pt-BR)).
- **Oferta ativa:** 7,3 milhões de pessoas fizeram trabalho voluntário em 2022 (4,2% da população com 14 anos ou mais), 603 mil a mais que em 2019 ([IBGE, Outras formas de trabalho 2022](https://biblioteca.ibge.gov.br/visualizacao/livros/liv102020_informativo.pdf)).
- **O voluntariado fora das instituições está crescendo.** A parcela de voluntários que atua por meio de uma organização caiu 4,2 pontos percentuais, para 86,4%. Também cresceu o voluntariado ocasional, de uma vez por mês ou menos (mesma fonte).
- **Oferta latente:** 56% dos brasileiros já fizeram voluntariado e 34% fazem hoje. A solidariedade é a principal motivação para 74% deles ([IDIS, Pesquisa Voluntariado no Brasil 2021](https://www.idis.org.br/en/wp-content/uploads/sites/3/2022/10/Livro-Digital-Voluntariado-no-Brasil-ENGLISH_2022.pdf)).

Há milhões de pessoas dispostas a ajudar e dezenas de milhões precisando de ajuda. O que falta é a ligação entre elas, sobretudo nas ações pequenas e pontuais, que são justamente as que estão crescendo.

## Quem é o público-alvo?

1. **Quem organiza:** pessoas físicas que já fazem ações (cozinheiras de quentinhas, grupos de igreja, coletivos de bairro, campanhas de agasalho) e pequenas instituições sem estrutura de gestão de voluntários.
2. **Quem ajuda:** pessoas de 18 a 45 anos, com celular, que querem ajudar de forma pontual e perto de casa. Também quem tem um recurso específico: moto, carro, cozinha, tempo no fim de semana.

## Qual é a proposta de valor?

- **Para quem organiza:** "Diga do que você precisa e a plataforma junta as pessoas certas." A ação é publicada em minutos, com vagas por função, a lista de inscritos fica pronta e o contato é feito pelo WhatsApp.
- **Para quem ajuda:** "Ajude com o que você sabe fazer, perto de você, quando puder." O voluntário vê o dia, o horário, o local e a tarefa exata antes de se comprometer.

## Qual é o diferencial?

- **Vagas por função, não por cabeça.** A ação diz "faltam 2 motoboys e 1 pessoa para embalar", e o voluntário filtra por "Posso ajudar com: moto". É isso que conecta a cozinheira ao motoboy.
- **Qualquer pessoa pode organizar.** Não exige CNPJ nem cadastro de ONG. A maioria das plataformas existentes, como Atados e V2V, é pensada para instituições.
- **Simples de propósito.** Uma ação se cria em uma tela e a inscrição leva dois toques. O contato continua no WhatsApp, onde as pessoas já estão.
- **Privacidade.** O telefone do voluntário só aparece para quem organiza a ação em que ele se inscreveu.

## Quem pagaria?

O voluntário e quem organiza uma ação pequena nunca pagam: cobrar deles mataria a rede. Quem paga é quem ganha com a rede funcionando:

1. **Empresas com programas de voluntariado corporativo (ESG).** Pagam uma assinatura para engajar funcionários em ações reais e receber relatórios de horas e de impacto. Hoje esse dinheiro vai para eventos isolados.
2. **Instituições médias e grandes.** Pagam por um plano com várias pessoas gerenciando, ações recorrentes, relatórios para prestação de contas a doadores e editais, e página própria.
3. **Prefeituras e secretarias de assistência social.** Contratam para coordenar campanhas, como as do agasalho ou de enchentes, com voluntários da cidade, sem precisar desenvolver um sistema.
4. **Patrocínio local.** Mercados, restaurantes e atacarejos patrocinam ações do bairro em troca de visibilidade (por exemplo, "quentinhas com apoio do Mercado X") e doam insumos.

## Como o projeto se sustenta?

- **Modelo freemium B2B:** gratuito para pessoas e pequenas ações. Planos pagos para empresas (por funcionário ativo), instituições (mensalidade) e poder público (licença anual).
- **Custo baixo:** a infraestrutura é serverless (Firebase), com custo próximo de zero até milhares de usuários. Não há equipe de atendimento para cada ação, porque a coordenação fica com quem organiza.
- **Crescimento orgânico:** cada ação publicada é compartilhada no WhatsApp pelo próprio organizador e traz novos voluntários. Cada voluntário pode virar organizador.
- **Fontes complementares:** editais de inovação social, leis de incentivo e parcerias com fundações, que financiam bem projetos com impacto medido. A plataforma gera esses dados (ações, pessoas e horas) automaticamente.

### Próximos passos depois do MVP

Ficaram fora de propósito, para manter o MVP enxuto:

- busca por distância (mapa);
- lembrete automático por WhatsApp ou e-mail na véspera;
- confirmação de presença e horas voluntárias;
- painel de impacto para empresas, que é a base dos planos pagos.
