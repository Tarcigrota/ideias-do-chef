import { Recipe, DayInfo } from '../types';

export const DAYS_OF_WEEK: DayInfo[] = [
  { id: 'segunda', label: 'Segunda-feira', shortLabel: 'Seg' },
  { id: 'terca', label: 'Terça-feira', shortLabel: 'Ter' },
  { id: 'quarta', label: 'Quarta-feira', shortLabel: 'Qua' },
  { id: 'quinta', label: 'Quinta-feira', shortLabel: 'Qui' },
  { id: 'sexta', label: 'Sexta-feira', shortLabel: 'Sex' },
  { id: 'sabado', label: 'Sábado', shortLabel: 'Sáb' },
  { id: 'domingo', label: 'Domingo', shortLabel: 'Dom' },
];

export const CATEGORY_DETAILS = {
  pratica: {
    emoji: '⚡',
    name: 'Práticas',
    description: 'Pouca louça, preparo rápido e prontas em até 20 minutos.',
    colorAccent: 'text-amber-700 bg-amber-50 border-amber-200',
  },
  facil: {
    emoji: '😊',
    name: 'Fáceis',
    description: 'Comida caseira simples e gostosa que dá certo de primeira.',
    colorAccent: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  },
  diferentona: {
    emoji: '🤪',
    name: 'Diferentonas',
    description: 'Ideias criativas e combinações diferentes para fugir da rotina.',
    colorAccent: 'text-purple-700 bg-purple-50 border-purple-200',
  },
  elaborada: {
    emoji: '👨‍🍳',
    name: 'Elaboradas',
    description: 'Receitas mais caprichadas para quem quer cozinhar com calma.',
    colorAccent: 'text-orange-800 bg-orange-50 border-orange-200',
  },
} as const;

const RAW_MOCK_RECIPES = [
  // ⚡ Práticas (4 receitas)
  {
    id: 'rec-1',
    title: 'Frango Dourado de Frigideira com Arroz e Tomate',
    category: 'pratica',
    categoryName: 'Práticas',
    categoryEmoji: '⚡',
    categoryTagline: 'Feito em uma única frigideira',
    description: 'Uma opção rápida e gostosa para matar a fome: tirinhas de frango bem douradas misturadas com arroz e tomate picado.',
    timeMinutes: 18,
    difficulty: 'Fácil',
    servings: 2,
    ownedIngredients: [
      'Peito de frango (300g cortado em tiras)',
      'Arroz cozido (2 xícaras)',
      'Tomate (2 unidades picadas)',
      'Cenoura ralada (1 unidade)',
    ],
    extraIngredients: [
      'Alho (2 dentes picados)',
      'Azeite ou manteiga (2 colheres de sopa)',
    ],
    instructions: [
      'Aqueça a frigideira com o azeite e doure as tiras de frango temperadas com sal por cerca de 6 minutos.',
      'Abra um espaço no meio da frigideira, junte o alho e a cenoura ralada para dourar rapidinho.',
      'Jogue o arroz cozido e misture bem para pegar todo o fundinho gostoso da frigideira.',
      'No final, junte os tomates picados só para aquecer e tá pronto.',
    ],
    chefTips: 'Deixe o fogo alto para o frango dourar bem bonito sem juntar água.',
  },
  {
    id: 'rec-2',
    title: 'Frango Ensopadinho Rápido com Ovos e Tomate',
    category: 'pratica',
    categoryName: 'Práticas',
    categoryEmoji: '⚡',
    categoryTagline: 'Pronto em 15 minutos',
    description: 'Aquele prato reconfortante com caldinho caseiro de tomate, frango desfiado e ovos cozidos direto no molho.',
    timeMinutes: 15,
    difficulty: 'Fácil',
    servings: 2,
    ownedIngredients: [
      'Tomate (3 unidades picadas)',
      'Cenoura (meia unidade ralada)',
      'Peito de frango (desfiado ou em cubinhos)',
    ],
    extraIngredients: [
      'Ovos (2 ou 3 unidades)',
      'Cebola (meia unidade picada)',
      'Cheiro-verde a gosto',
    ],
    instructions: [
      'Refogue a cebola e a cenoura no azeite até murchar.',
      'Junte os tomates e o frango, aperte os tomates com a colher e deixe ferver por 4 minutinhos até formar um caldinho.',
      'Abra espaço no molho e quebre os ovos. Tampe a panela por 3 minutos até os ovos cozinharem no ponto que você gostar.',
      'Salpique cheiro-verde e sirva quentinho.',
    ],
    chefTips: 'Fica uma delícia para comer com arroz quente ou com um pãozinho.',
  },
  {
    id: 'rec-3',
    title: 'Tiras de Frango Crocantes com Cenoura Salteada',
    category: 'pratica',
    categoryName: 'Práticas',
    categoryEmoji: '⚡',
    categoryTagline: 'Crocante e muito rápido',
    description: 'Iscas de frango macias com palitos de cenoura crocantes preparados em fogo bem quente.',
    timeMinutes: 15,
    difficulty: 'Fácil',
    servings: 2,
    ownedIngredients: [
      'Peito de frango (250g em tirinhas)',
      'Cenoura (1 unidade em tirinhas)',
    ],
    extraIngredients: [
      'Molho de soja shoyu (2 colheres)',
      'Alho picadinho (1 dente)',
      'Azeite ou óleo (1 colher)',
    ],
    instructions: [
      'Aqueça bem a frigideira com óleo e coloque o frango para dourar por 3 minutos sem mexer toda hora.',
      'Junte a cenoura em tiras e mexa por mais 2 minutos para ela ficar al dente e crocante.',
      'Pingue o shoyu e o alho, misture por 30 segundos e desligue o fogo.',
      'Sirva direto por cima do arroz quentinho.',
    ],
    chefTips: 'Não cozinhe demais a cenoura para ela continuar crocante.',
  },
  {
    id: 'rec-prat-4',
    title: 'Omelete Recheado de Frango, Cenoura e Tomate',
    category: 'pratica',
    categoryName: 'Práticas',
    categoryEmoji: '⚡',
    categoryTagline: 'Refeição completa em 12 minutos',
    description: 'Uma omelete fofinha e dourada recheada com peito de frango desfiado, cenoura ralada e tomatinhos.',
    timeMinutes: 12,
    difficulty: 'Fácil',
    servings: 1,
    ownedIngredients: [
      'Peito de frango (meia xícara cozido e desfiado)',
      'Cenoura ralada (2 colheres de sopa)',
      'Tomate picadinho (1 unidade)',
    ],
    extraIngredients: [
      'Ovos (2 ou 3 unidades)',
      'Queijo ralado (opcional)',
    ],
    instructions: [
      'Bata os ovos numa tigelinha com um garfo e uma pitada de sal.',
      'Aqueça a frigideira untada com um pingo de azeite e despeje os ovos batidos.',
      'Quando o fundo firmar, espalhe o frango, a cenoura e o tomate por cima.',
      'Dobre ao meio com a espátula, deixe dourar mais 1 minuto e sirva quentinho.',
    ],
    chefTips: 'Perfeito para quando você quer comer bem sem sujar quase nada de louça.',
  },

  // 😊 Fáceis (4 receitas)
  {
    id: 'rec-4',
    title: 'Frango com Molho Caseiro de Cenoura e Tomate',
    category: 'facil',
    categoryName: 'Fáceis',
    categoryEmoji: '😊',
    categoryTagline: 'Aquele clássico com sabor de casa',
    description: 'Pedaços macios de frango cozidos na panela com rodelas de cenoura e um molho espesso de tomate caseiro.',
    timeMinutes: 30,
    difficulty: 'Fácil',
    servings: 4,
    ownedIngredients: [
      'Peito de frango (500g em cubos)',
      'Cenoura (2 unidades em rodelas)',
      'Tomate maduro (3 unidades picadas)',
      'Arroz (para acompanhar)',
    ],
    extraIngredients: [
      'Cebola (1 unidade picadinha)',
      'Alho (2 dentes amassados)',
      'Cheiro-verde picadinho',
    ],
    instructions: [
      'Tempere o frango com alho e sal. Doure na panela com um fio de azeite até ficar bem moreninho.',
      'Junte a cebola e refogue. Adicione os tomates picados e mexa raspando o fundinho gostoso da panela.',
      'Coloque a cenoura e meio copo de água quente. Tampe e cozinhe por 15 minutos até a cenoura ficar bem macia.',
      'Finalize com bastante cheiro-verde e sirva com arroz bem soltinho.',
    ],
    chefTips: 'Para o molho ficar ainda mais encorpado, amasse dois pedacinhos de cenoura cozida no próprio caldo.',
  },
  {
    id: 'rec-5',
    title: 'Arroz de Panela com Frango e Cenoura',
    category: 'facil',
    categoryName: 'Fáceis',
    categoryEmoji: '😊',
    categoryTagline: 'Tudo cozido junto na mesma panela',
    description: 'O arroz cozinha direto no caldinho do refogado de frango com cenoura ralada, ficando soltinho e super saboroso.',
    timeMinutes: 28,
    difficulty: 'Fácil',
    servings: 3,
    ownedIngredients: [
      'Arroz cru (1 xícara e meia)',
      'Peito de frango (350g em cubinhos)',
      'Cenoura ralada (1 unidade)',
      'Tomate picadinho (1 unidade)',
    ],
    extraIngredients: [
      'Alho e cebola picados',
      'Água quente (3 xícaras)',
    ],
    instructions: [
      'Refogue o frango até dourar bem. Adicione a cebola e o alho e deixe perfumar.',
      'Coloque a cenoura ralada e o tomate, mexendo por 2 minutos para soltar cor e sabor.',
      'Junte o arroz cru e misture por 1 minuto.',
      'Despeje a água quente, acerte o sal e deixe cozinhar com a panela semiaberta até secar a água e o arroz ficar macio.',
    ],
    chefTips: 'Não mexa o arroz enquanto a água estiver secando para não empapar.',
  },
  {
    id: 'rec-6',
    title: 'Torta Rápida de Frango com Cenoura e Tomate',
    category: 'facil',
    categoryName: 'Fáceis',
    categoryEmoji: '😊',
    categoryTagline: 'Bateu a massa, recheou e assou',
    description: 'Uma torta fofinha e dourada feita no liquidificador, recheada com frango desfiado suculento e legumes temperados.',
    timeMinutes: 35,
    difficulty: 'Fácil',
    servings: 6,
    ownedIngredients: [
      'Peito de frango cozido e desfiado (300g)',
      'Tomate picadinho (2 unidades)',
      'Cenoura ralada (1 unidade)',
    ],
    extraIngredients: [
      'Ovos (3 unidades)',
      'Leite (1 xícara e meia)',
      'Óleo (meia xícara)',
      'Farinha de trigo (2 xícaras)',
      'Fermento em pó (1 colher de sopa)',
    ],
    instructions: [
      'Bata no liquidificador os ovos, o leite, o óleo e uma pitadinha de sal. Adicione a farinha aos poucos até ficar uma massa cremosa.',
      'Misture o fermento delicadamente com uma colher.',
      'Numa tigela, misture o frango desfiado, o tomate e a cenoura ralada com um toque de sal.',
      'Coloque metade da massa na assadeira untada, espalhe o recheio e cubra com o restante da massa. Leve ao forno médio por 30 a 35 minutos até dourar.',
    ],
    chefTips: 'Dá para congelar fatias já assadas para levar de lanche ou comer no almoço do dia seguinte.',
  },
  {
    id: 'rec-fac-4',
    title: 'Frango Cremoso com Cenoura de Panela',
    category: 'facil',
    categoryName: 'Fáceis',
    categoryEmoji: '😊',
    categoryTagline: 'Cremoso e muito fácil',
    description: 'Cubinhos de frango dourados na panela e envolvidos num creme suave de requeijão ou creme de leite com cenoura ralada.',
    timeMinutes: 25,
    difficulty: 'Fácil',
    servings: 3,
    ownedIngredients: [
      'Peito de frango (400g em cubos)',
      'Cenoura ralada fina (1 unidade)',
      'Tomate picado (1 unidade)',
    ],
    extraIngredients: [
      'Creme de leite ou requeijão (1 caixinha ou copo)',
      'Alho picado (2 dentes)',
      'Cebola (meia unidade)',
    ],
    instructions: [
      'Doure os cubos de frango no azeite com o alho e a cebola picadinha até ficarem dourados por fora.',
      'Adicione a cenoura ralada e o tomate picado, refogando por 3 minutos até murcharem.',
      'Abaixe o fogo e junte o creme de leite ou requeijão. Mexa bem para envolver todo o frango.',
      'Deixe ferver bem de leve por 2 minutos, ajuste o sal e sirva quentinho com arroz.',
    ],
    chefTips: 'Fica sensacional com batata palha por cima ou com um arroz branco soltinho.',
  },

  // 🤪 Diferentonas (4 receitas)
  {
    id: 'rec-7',
    title: 'Frango com Molho Agridoce de Cenoura e Laranja',
    category: 'diferentona',
    categoryName: 'Diferentonas',
    categoryEmoji: '🤪',
    categoryTagline: 'Um toque agridoce delicioso',
    description: 'Filés de frango bem dourados envolvidos em um molho brilhante e caseiro de cenoura batida com um toque cítrico de laranja.',
    timeMinutes: 25,
    difficulty: 'Média',
    servings: 2,
    ownedIngredients: [
      'Peito de frango (2 filés ou 350g)',
      'Cenoura (2 unidades cozidas e batidas)',
      'Arroz branco (para acompanhar)',
    ],
    extraIngredients: [
      'Suco de 1 laranja',
      'Mel ou açúcar mascavo (1 colher de sopa)',
      'Manteiga (1 colher de sopa)',
    ],
    instructions: [
      'Tempere os filés de frango e doure na frigideira quente até ficarem bem moreninhos e suculentos. Reserve num prato.',
      'Na mesma frigideira, coloque a cenoura batida, o suco de laranja e o mel.',
      'Deixe ferver no fogo baixo por 3 minutinhos até o molho encorpar e ficar brilhante.',
      'Desligue o fogo, junte a manteiga, devolva o frango ao molho e sirva com arroz.',
    ],
    chefTips: 'O doce da cenoura com o azedinho da laranja combina perfeitamente com a carne macia do frango.',
  },
  {
    id: 'rec-8',
    title: 'Bolinhos Crocantes de Arroz Recheados com Frango',
    category: 'diferentona',
    categoryName: 'Diferentonas',
    categoryEmoji: '🤪',
    categoryTagline: 'Crocante por fora e recheado',
    description: 'Aproveite as sobras de arroz para fazer bolinhos dourados recheados com frango desfiado temperado e tomatinho.',
    timeMinutes: 30,
    difficulty: 'Média',
    servings: 4,
    ownedIngredients: [
      'Arroz cozido (2 xícaras)',
      'Peito de frango desfiado (1 xícara)',
      'Tomate picadinho (1 unidade)',
      'Cenoura ralada (1 unidade)',
    ],
    extraIngredients: [
      'Ovo (1 unidade)',
      'Farinha de rosca (para empanar)',
      'Queijo em cubinhos (opcional)',
    ],
    instructions: [
      'Misture o arroz cozido com o ovo e a cenoura ralada bem fininha até formar uma massa que dê para moldar com a mão.',
      'Abra um pouco de massa na mão, coloque o frango temperado no meio (e queijo se tiver) e feche em formato de bolinha.',
      'Passe as bolinhas na farinha de rosca.',
      'Asse na Airfryer a 200°C por 12 a 15 minutos ou doure na frigideira com óleo até a casquinha ficar bem crocante.',
    ],
    chefTips: 'Ótima ideia para fazer um petisco diferente no fim de semana ou reaproveitar sobras com muito sabor.',
  },
  {
    id: 'rec-9',
    title: 'Frango com Molho Cremoso de Cenoura e Toque de Especiarias',
    category: 'diferentona',
    categoryName: 'Diferentonas',
    categoryEmoji: '🤪',
    categoryTagline: 'Cremoso, perfumado e aconchegante',
    description: 'Cubos de frango macios cozidos num creme alaranjado aromático feito com cenoura e tomate batidos.',
    timeMinutes: 28,
    difficulty: 'Média',
    servings: 3,
    ownedIngredients: [
      'Peito de frango (400g em cubos)',
      'Cenoura picada (2 unidades)',
      'Tomate (2 unidades)',
      'Arroz (para acompanhar)',
    ],
    extraIngredients: [
      'Curry ou páprica (1 colher)',
      'Creme de leite ou leite de coco (meia xícara)',
      'Alho e cebola picados',
    ],
    instructions: [
      'Doure o frango na panela com uma pitada de tempero e reserve.',
      'Na mesma panela, refogue o tomate e a cenoura picados até dourarem. Bata no liquidificador com meio copo de água até virar um creme.',
      'Devolva o creme na panela junto com o frango e misture o creme de leite.',
      'Cozinhe por mais 5 minutos em fogo baixo até tudo encorpar e sirva por cima do arroz.',
    ],
    chefTips: 'O arroz absorve todo esse caldinho aromático e fica irresistível.',
  },
  {
    id: 'rec-dif-4',
    title: 'Rolinhos de Frango Recheados com Cenoura e Queijo',
    category: 'diferentona',
    categoryName: 'Diferentonas',
    categoryEmoji: '🤪',
    categoryTagline: 'Visual bonito e queijo derretido',
    description: 'Filés de frango abertos, enroladinhos com tirinhas de cenoura crocante e queijo, dourados na frigideira com molho de tomate.',
    timeMinutes: 30,
    difficulty: 'Média',
    servings: 2,
    ownedIngredients: [
      'Peito de frango (2 filés finos e largos)',
      'Cenoura em tirinhas (1 unidade)',
      'Tomate (2 unidades picadas para o molho)',
    ],
    extraIngredients: [
      'Fatias de queijo mussarela ou queijo prato (2 fatias)',
      'Palitos de dente para prender',
    ],
    instructions: [
      'Abra os filés de frango na tábua e tempere com sal e pimenta.',
      'Coloque uma fatia de queijo e os palitinhos de cenoura no meio do filé e enrole como um rocambole. Prenda com palito de dente.',
      'Doure os rolinhos de todos os lados na frigideira com um fio de azeite.',
      'Junte os tomates picadinhos, tampe a frigideira e cozinhe por 10 minutos em fogo baixo até o queijo derreter e o molho apurar.',
    ],
    chefTips: 'Lembre-se de retirar os palitos de dente antes de servir.',
  },

  // 👨‍🍳 Elaboradas (4 receitas)
  {
    id: 'rec-10',
    title: 'Rolinho Caprichado de Frango com Purê de Cenoura Cremoso',
    category: 'elaborada',
    categoryName: 'Elaboradas',
    categoryEmoji: '👨‍🍳',
    categoryTagline: 'Receita caprichada para o fim de semana',
    description: 'Filé de frango enroladinho bem dourado na manteiga com ervas, servido sobre uma caminha de purê de cenoura lisinho e caseiro.',
    timeMinutes: 45,
    difficulty: 'Média',
    servings: 2,
    ownedIngredients: [
      'Peito de frango (2 filés abertos)',
      'Cenoura (3 unidades para o purê)',
      'Tomate picadinho (1 unidade)',
    ],
    extraIngredients: [
      'Manteiga (2 colheres de sopa)',
      'Alho (2 dentes)',
      'Ervas a gosto (alecrim ou tomilho)',
    ],
    instructions: [
      'Cozinhe as cenouras na água até ficarem bem molinhas. Amasse ou bata no liquidificador com 1 colher de manteiga e sal até virar um purê macio.',
      'Tempere o frango, coloque o tomate no meio, enrole e amarre ou prenda com palito.',
      'Aqueça a frigideira com a outra colher de manteiga e doure o rolinho de frango lentamente, regando com a manteiga derretida da panela.',
      'Fatie o frango e monte o prato com o purê de cenoura por baixo e o frango por cima.',
    ],
    chefTips: 'Regar o frango com a manteiga da frigideira deixa a carne super macia e dourada por igual.',
  },
  {
    id: 'rec-11',
    title: 'Arroz Caldoso de Frango Desfiado com Tomate Assado',
    category: 'elaborada',
    categoryName: 'Elaboradas',
    categoryEmoji: '👨‍🍳',
    categoryTagline: 'Panela cheia com sabor profundo',
    description: 'Aquele arroz bem molhadinho cozido no caldinho caseiro do frango com tomates assados no forno até ficarem docinhos.',
    timeMinutes: 40,
    difficulty: 'Média',
    servings: 3,
    ownedIngredients: [
      'Peito de frango (400g desfiado ou em pedaços)',
      'Arroz cru (1 xícara)',
      'Tomate maduro (3 unidades cortadas ao meio)',
      'Cenoura (1 unidade em cubinhos)',
    ],
    extraIngredients: [
      'Páprica ou colorau (1 colher de chá)',
      'Queijo ralado para finalizar',
    ],
    instructions: [
      'Coloque os tomates cortados na assadeira com um fio de azeite e sal e leve ao forno até murcharem e dourarem.',
      'Na panela, doure o frango com o azeite e o alho. Junte a cenoura em cubinhos e o arroz cru.',
      'Vá adicionando água quente aos poucos enquanto cozinha, mexendo para o arroz soltar amido e ficar cremoso.',
      'Quando o arroz estiver cozido e com caldo, misture os tomates assados e finalize com queijo ralado.',
    ],
    chefTips: 'Não deixe o arroz secar totalmente: o gostoso deste prato é ficar com um caldinho bem suculento.',
  },
  {
    id: 'rec-12',
    title: 'Medalhões de Frango Dourados com Molho Cremoso Caseiro',
    category: 'elaborada',
    categoryName: 'Elaboradas',
    categoryEmoji: '👨‍🍳',
    categoryTagline: 'Molho aveludado e cenouras na manteiga',
    description: 'Pedaços altos de frango dourados por fora e macios por dentro, cobertos com molho caseiro de tomate e cenouras salteadas na manteiga.',
    timeMinutes: 40,
    difficulty: 'Média',
    servings: 2,
    ownedIngredients: [
      'Peito de frango (2 filés altos e limpos)',
      'Tomate (3 unidades batidas)',
      'Cenoura (2 unidades fatiadas em rodelas)',
      'Arroz (para acompanhar)',
    ],
    extraIngredients: [
      'Manteiga (2 colheres de sopa)',
      'Farinha de trigo (1 colher de sopa rasa para engrossar o molho)',
      'Leite ou creme de leite (meio copo)',
    ],
    instructions: [
      'Na frigideira, doure as rodelas de cenoura com um pingo de manteiga até ficarem macias e douradinhas. Reserve.',
      'Doure os medalhões de frango até cozinharem por dentro e dourarem por fora. Coloque num prato aquecido.',
      'Na mesma frigideira, derreta a manteiga com a farinha e adicione o suco de tomate batido e o leite, mexendo até virar um molho cremoso.',
      'Fatie o frango, cubra com o molho quentinho e sirva com as cenouras na manteiga e arroz.',
    ],
    chefTips: 'Mexa o molho sem parar para ficar bem lisinho e brilhante.',
  },
  {
    id: 'rec-elab-4',
    title: 'Frango Assado com Legumes Caramelizados e Molho Rústico',
    category: 'elaborada',
    categoryName: 'Elaboradas',
    categoryEmoji: '👨‍🍳',
    categoryTagline: 'Assado dourado de domingo',
    description: 'Peito de frango temperado e assado lentamente no forno com rodelas de cenoura e tomates caramelizados com azeite e ervas.',
    timeMinutes: 45,
    difficulty: 'Fácil',
    servings: 3,
    ownedIngredients: [
      'Peito de frango (500g em filés grossos)',
      'Cenoura (2 unidades em rodelas grossas)',
      'Tomate (3 unidades em quatro partes)',
      'Arroz (para acompanhar)',
    ],
    extraIngredients: [
      'Azeite (3 colheres de sopa)',
      'Alho (4 dentes)',
      'Orégano ou alecrim',
    ],
    instructions: [
      'Num refratário, coloque os filés de frango no centro e espalhe a cenoura e os tomates ao redor.',
      'Regue tudo com bastante azeite, alho amassado, sal e as ervas.',
      'Leve ao forno pré-aquecido a 200°C por cerca de 35 a 40 minutos até o frango dourar e os legumes caramelizarem.',
      'Aproveite o caldinho saboroso que se forma no fundo da assadeira para regar o arroz na hora de servir.',
    ],
    chefTips: 'Os tomates assados soltam um caldinho doce natural que deixa o frango extremamente suculento.',
  },
];

export const INITIAL_MOCK_RECIPES: Recipe[] = RAW_MOCK_RECIPES.map((item) => ({
  id: item.id,
  name: item.title,
  title: item.title,
  category: item.category as any,
  categoryName: item.categoryName,
  categoryEmoji: item.categoryEmoji,
  categoryTagline: item.categoryTagline,
  description: item.description,
  difficulty: item.difficulty,
  difficultyRaw: item.difficulty.toLowerCase().includes('muito')
    ? 'facil'
    : item.difficulty.toLowerCase().includes('fácil')
    ? 'facil'
    : item.difficulty.toLowerCase().includes('média')
    ? 'media'
    : 'dificil',
  preparation_time_minutes: item.timeMinutes,
  timeMinutes: item.timeMinutes,
  servings: item.servings,
  available_ingredients: item.ownedIngredients.map((raw) => {
    const match = raw.match(/^(.*?)\s*\((.*?)\)$/);
    return match ? { name: match[1], quantity: match[2] } : { name: raw, quantity: '1 porção' };
  }),
  additional_ingredients: item.extraIngredients.map((raw) => {
    const match = raw.match(/^(.*?)\s*\((.*?)\)$/);
    return match ? { name: match[1], quantity: match[2] } : { name: raw, quantity: 'a gosto' };
  }),
  basic_pantry_ingredients: [
    { name: 'Sal e pimenta-do-reino', quantity: 'a gosto' },
    { name: 'Azeite de oliva ou óleo', quantity: '1 a 2 colheres de sopa' },
  ],
  steps: item.instructions,
  instructions: item.instructions,
  ownedIngredients: item.ownedIngredients,
  extraIngredients: item.extraIngredients,
  pantryIngredients: ['Sal e pimenta-do-reino (a gosto)', 'Azeite de oliva (1 a 2 colheres)'],
  chefTips: item.chefTips,
}));

export const INITIAL_INGREDIENTS_INPUT = 'Peito de frango, cenoura, arroz, tomate';

export const SUGGESTED_INGREDIENTS = [
  'Peito de frango',
  'Cenoura',
  'Arroz',
  'Tomate',
  'Ovos',
  'Batata',
  'Queijo',
  'Cebola',
  'Macarrão',
  'Carne moída',
  'Alho',
  'Abobrinha',
];

export const INITIAL_WEEKLY_PLAN_MOCK: Record<string, Recipe[]> = {
  segunda: [INITIAL_MOCK_RECIPES[0]], // Frango Dourado com Arroz Salteado
  terca: [INITIAL_MOCK_RECIPES[3]], // Frango Ensopadinho da Vovó
  quarta: [INITIAL_MOCK_RECIPES[1]], // Tomatada Express com Ovos
  quinta: [INITIAL_MOCK_RECIPES[6]], // Frango Laqueado no Glacê de Cenoura
  sexta: [INITIAL_MOCK_RECIPES[7]], // Arancini Caipira Recheado
  sabado: [INITIAL_MOCK_RECIPES[9]], // Ballotine de Frango Recheada
  domingo: [INITIAL_MOCK_RECIPES[10]], // Arroz Caldoso de Frango Defumado
};

export const INITIAL_SHOPPING_MOCK: {
  owned: { name: string; amount: string }[];
  toBuy: { name: string; amount: string; category: string }[];
} = {
  owned: [
    { name: 'Peito de frango', amount: '1 kg no congelador' },
    { name: 'Arroz branco', amount: '2 kg na despensa' },
    { name: 'Cenoura', amount: '4 unidades na gaveta' },
    { name: 'Tomate maduro', amount: '6 unidades na fruteira' },
    { name: 'Alho', amount: '1 cabeça' },
    { name: 'Azeite de oliva', amount: '1 garrafa' },
  ],
  toBuy: [
    { name: 'Ovos caipiras', amount: '1 dúzia', category: 'Hortifrúti / Frios' },
    { name: 'Manteiga de boa qualidade', amount: '200g', category: 'Laticínios' },
    { name: 'Cheiro-verde fresco (salsinha e cebolinha)', amount: '1 maço', category: 'Hortifrúti' },
    { name: 'Queijo parmesão ou curado', amount: '150g', category: 'Laticínios' },
    { name: 'Laranja pera', amount: '4 unidades', category: 'Hortifrúti' },
    { name: 'Páprica defumada', amount: '1 frasco pequeno', category: 'Temperos' },
    { name: 'Farinha de rosca / Panko', amount: '1 pacote', category: 'Mercearia' },
  ],
};
