// Ortak örnek cümleler: anahtar, kelimenin Türkçe karşılığıdır (Türkçe modülünde kelimenin kendisi).
// Satır: anahtar|Türkçe|İngilizce|Almanca|İspanyolca|Fransızca|Portekizce|Kürtçe|Rusça|Çince
// Türkçe modülünde cümle Türkçe, çevirisi İngilizcedir. Kelimenin kendi örneği varsa o kullanılır.
const ORDER = ["tr", "en", "de", "es", "fr", "pt", "ku", "ru", "zh"];
const ROWS = `
iş|İşim çok güzel.|My job is very nice.|Meine Arbeit ist sehr schön.|Mi trabajo es muy bonito.|Mon travail est très agréable.|O meu trabalho é muito bom.|Karê min pir xweş e.|Моя работа очень хорошая.|我的工作很好。
gün|Bugün güzel bir gün.|Today is a nice day.|Heute ist ein schöner Tag.|Hoy es un día bonito.|Aujourd'hui est une belle journée.|Hoje é um dia bonito.|Îro rojeke xweş e.|Сегодня хороший день.|今天是美好的一天。
gece|Gece çok sessiz.|The night is very quiet.|Die Nacht ist sehr ruhig.|La noche es muy tranquila.|La nuit est très calme.|A noite está muito calma.|Şev pir bêdeng e.|Ночь очень тихая.|夜晚很安静。
içmek|Su içmek istiyorum.|I want to drink water.|Ich möchte Wasser trinken.|Quiero beber agua.|Je veux boire de l'eau.|Quero beber água.|Ez dixwazim av vexwim.|Я хочу пить воду.|我想喝水。
gitmek|Okula gitmek istiyorum.|I want to go to school.|Ich möchte zur Schule gehen.|Quiero ir a la escuela.|Je veux aller à l'école.|Quero ir à escola.|Ez dixwazim biçim dibistanê.|Я хочу пойти в школу.|我想去学校。
gelmek|Yarın gelmek istiyorum.|I want to come tomorrow.|Ich möchte morgen kommen.|Quiero venir mañana.|Je veux venir demain.|Quero vir amanhã.|Ez dixwazim sibê bêm.|Я хочу прийти завтра.|我想明天来。
konuşmak|Seninle konuşmak istiyorum.|I want to talk with you.|Ich möchte mit dir sprechen.|Quiero hablar contigo.|Je veux parler avec toi.|Quero falar contigo.|Ez dixwazim bi te re biaxivim.|Я хочу поговорить с тобой.|我想和你说话。
öğrenmek|Yeni bir dil öğrenmek güzel.|Learning a new language is nice.|Eine neue Sprache zu lernen ist schön.|Aprender un idioma nuevo es bonito.|Apprendre une nouvelle langue est agréable.|Aprender uma língua nova é bom.|Hînbûna zimanekî nû xweş e.|Учить новый язык приятно.|学一门新语言很好。
güzel|Bahçe çok güzel.|The garden is very beautiful.|Der Garten ist sehr schön.|El jardín es muy bonito.|Le jardin est très beau.|O jardim é muito bonito.|Baxçe pir xweşik e.|Сад очень красивый.|花园很漂亮。
büyük|Bu ev büyük.|This house is big.|Dieses Haus ist groß.|Esta casa es grande.|Cette maison est grande.|Esta casa é grande.|Ev mal mezin e.|Этот дом большой.|这个房子很大。
küçük|Kedi çok küçük.|The cat is very small.|Die Katze ist sehr klein.|El gato es muy pequeño.|Le chat est très petit.|O gato é muito pequeno.|Pisîk pir biçûk e.|Кошка очень маленькая.|猫很小。
yarın|Yarın görüşürüz.|See you tomorrow.|Bis morgen.|Hasta mañana.|À demain.|Até amanhã.|Heta sibê.|До завтра.|明天见。
lütfen|Bir çay, lütfen.|A tea, please.|Einen Tee, bitte.|Un té, por favor.|Un thé, s'il vous plaît.|Um chá, por favor.|Çayek, ji kerema xwe.|Чай, пожалуйста.|请给我一杯茶。
sokak|Bu sokak sessiz.|This street is quiet.|Diese Straße ist ruhig.|Esta calle es tranquila.|Cette rue est calme.|Esta rua é calma.|Ev kolan bêdeng e.|Эта улица тихая.|这条街很安静。
pencere|Pencere açık.|The window is open.|Das Fenster ist offen.|La ventana está abierta.|La fenêtre est ouverte.|A janela está aberta.|Pencere vekirî ye.|Окно открыто.|窗户开着。
adam|Adam gazete okuyor.|The man is reading a newspaper.|Der Mann liest eine Zeitung.|El hombre lee un periódico.|L'homme lit un journal.|O homem lê um jornal.|Mêrik rojnameyê dixwîne.|Мужчина читает газету.|那个男人在看报纸。
kadın|Kadın şarkı söylüyor.|The woman is singing.|Die Frau singt.|La mujer canta.|La femme chante.|A mulher canta.|Jinik stranekê dibêje.|Женщина поёт.|那个女人在唱歌。
anne|Annem evde.|My mother is at home.|Meine Mutter ist zu Hause.|Mi madre está en casa.|Ma mère est à la maison.|A minha mãe está em casa.|Diya min li malê ye.|Моя мама дома.|我妈妈在家。
baba|Babam çalışıyor.|My father is working.|Mein Vater arbeitet.|Mi padre trabaja.|Mon père travaille.|O meu pai está a trabalhar.|Bavê min dixebite.|Мой папа работает.|我爸爸在工作。
balık|Balık denizde yüzer.|Fish swim in the sea.|Der Fisch schwimmt im Meer.|El pez nada en el mar.|Le poisson nage dans la mer.|O peixe nada no mar.|Masî di deryayê de avjeniyê dike.|Рыба плавает в море.|鱼在海里游。
süt|Çocuk süt içiyor.|The child is drinking milk.|Das Kind trinkt Milch.|El niño bebe leche.|L'enfant boit du lait.|A criança bebe leite.|Zarok şîr vedixwe.|Ребёнок пьёт молоко.|孩子在喝牛奶。
çay|Çay çok sıcak.|The tea is very hot.|Der Tee ist sehr heiß.|El té está muy caliente.|Le thé est très chaud.|O chá está muito quente.|Çay pir germ e.|Чай очень горячий.|茶很烫。
kahve|Sabahları kahve içerim.|I drink coffee in the mornings.|Morgens trinke ich Kaffee.|Por las mañanas bebo café.|Le matin, je bois du café.|De manhã bebo café.|Sibehan ez qehwe vedixwim.|По утрам я пью кофе.|我早上喝咖啡。
şeker|Çaya şeker koyma.|Don't put sugar in the tea.|Tu keinen Zucker in den Tee.|No pongas azúcar en el té.|Ne mets pas de sucre dans le thé.|Não ponhas açúcar no chá.|Şekir neke çayê.|Не клади сахар в чай.|别在茶里放糖。
tuz|Çorbada tuz az.|There is little salt in the soup.|In der Suppe ist wenig Salz.|Hay poca sal en la sopa.|Il y a peu de sel dans la soupe.|Há pouco sal na sopa.|Xwêya şorbeyê hindik e.|В супе мало соли.|汤里盐很少。
et|Ben et yemiyorum.|I don't eat meat.|Ich esse kein Fleisch.|No como carne.|Je ne mange pas de viande.|Não como carne.|Ez goşt naxwim.|Я не ем мясо.|我不吃肉。
meyve|Her gün meyve yerim.|I eat fruit every day.|Ich esse jeden Tag Obst.|Como fruta todos los días.|Je mange des fruits tous les jours.|Como fruta todos os dias.|Ez her roj fêkî dixwim.|Я каждый день ем фрукты.|我每天吃水果。
masa|Kitap masanın üstünde.|The book is on the table.|Das Buch liegt auf dem Tisch.|El libro está sobre la mesa.|Le livre est sur la table.|O livro está em cima da mesa.|Pirtûk li ser maseyê ye.|Книга на столе.|书在桌子上。
sandalye|Bu sandalye yeni.|This chair is new.|Dieser Stuhl ist neu.|Esta silla es nueva.|Cette chaise est neuve.|Esta cadeira é nova.|Ev kursî nû ye.|Этот стул новый.|这把椅子是新的。
kapı|Kapıyı kapat, lütfen.|Close the door, please.|Mach bitte die Tür zu.|Cierra la puerta, por favor.|Ferme la porte, s'il te plaît.|Fecha a porta, por favor.|Derî bigire, ji kerema xwe.|Закрой дверь, пожалуйста.|请关门。
oda|Odam temiz.|My room is clean.|Mein Zimmer ist sauber.|Mi habitación está limpia.|Ma chambre est propre.|O meu quarto está limpo.|Odeya min paqij e.|Моя комната чистая.|我的房间很干净。
yatak|Yatak çok rahat.|The bed is very comfortable.|Das Bett ist sehr bequem.|La cama es muy cómoda.|Le lit est très confortable.|A cama é muito confortável.|Nivîn pir rihet e.|Кровать очень удобная.|床很舒服。
araba|Arabamız kırmızı.|Our car is red.|Unser Auto ist rot.|Nuestro coche es rojo.|Notre voiture est rouge.|O nosso carro é vermelho.|Erebeya me sor e.|Наша машина красная.|我们的汽车是红色的。
yol|Bu yol çok uzun.|This road is very long.|Dieser Weg ist sehr lang.|Este camino es muy largo.|Ce chemin est très long.|Este caminho é muito longo.|Ev rê pir dirêj e.|Эта дорога очень длинная.|这条路很长。
deniz|Yazın denize gideriz.|We go to the sea in summer.|Im Sommer fahren wir ans Meer.|En verano vamos al mar.|En été, nous allons à la mer.|No verão vamos ao mar.|Havînê em diçin deryayê.|Летом мы ездим на море.|夏天我们去海边。
dağ|Dağ çok yüksek.|The mountain is very high.|Der Berg ist sehr hoch.|La montaña es muy alta.|La montagne est très haute.|A montanha é muito alta.|Çiya pir bilind e.|Гора очень высокая.|山很高。
ağaç|Ağacın altında oturuyoruz.|We are sitting under the tree.|Wir sitzen unter dem Baum.|Estamos sentados bajo el árbol.|Nous sommes assis sous l'arbre.|Estamos sentados debaixo da árvore.|Em li bin darê rûniştine.|Мы сидим под деревом.|我们坐在树下。
çiçek|Bu çiçek güzel kokuyor.|This flower smells nice.|Diese Blume riecht gut.|Esta flor huele bien.|Cette fleur sent bon.|Esta flor cheira bem.|Bêhna vê kulîlkê xweş e.|Этот цветок приятно пахнет.|这朵花很香。
güneş|Güneş parlıyor.|The sun is shining.|Die Sonne scheint.|El sol brilla.|Le soleil brille.|O sol brilha.|Tav dibiriqe.|Светит солнце.|太阳在照耀。
yağmur|Yağmur yağıyor.|It is raining.|Es fällt Regen.|Cae la lluvia.|La pluie tombe.|A chuva está a cair.|Baran dibare.|Идёт дождь.|下雨了。
kar|Dağda kar var.|There is snow on the mountain.|Auf dem Berg liegt Schnee.|Hay nieve en la montaña.|Il y a de la neige sur la montagne.|Há neve na montanha.|Li çiyê berf heye.|На горе лежит снег.|山上有雪。
para|Yanımda para yok.|I have no money with me.|Ich habe kein Geld dabei.|No llevo dinero.|Je n'ai pas d'argent sur moi.|Não tenho dinheiro comigo.|Pereyê min tune.|У меня нет с собой денег.|我身上没有钱。
yıl|Yeni yıl kutlu olsun.|Happy new year.|Ein gutes neues Jahr.|Feliz año nuevo.|Bonne année.|Feliz ano novo.|Sala nû pîroz be.|С Новым годом.|新年快乐。
hafta|Bu hafta çok meşgulüm.|I am very busy this week.|Diese Woche bin ich sehr beschäftigt.|Esta semana estoy muy ocupado.|Cette semaine, je suis très occupé.|Esta semana estou muito ocupado.|Vê hefteyê ez pir mijûl im.|На этой неделе я очень занят.|这个星期我很忙。
sabah|Sabah erken kalkarım.|I get up early in the morning.|Am Morgen stehe ich früh auf.|Por la mañana me levanto temprano.|Le matin, je me lève tôt.|De manhã levanto-me cedo.|Sibehê ez zû radibim.|Утром я встаю рано.|我早上起得很早。
isim|İsminiz ne?|What is your name?|Wie ist Ihr Name?|¿Cuál es su nombre?|Quel est votre nom ?|Qual é o seu nome?|Navê te çi ye?|Как ваше имя?|你叫什么名字？
dil|İki dil biliyorum.|I know two languages.|Ich kann zwei Sprachen.|Sé dos idiomas.|Je connais deux langues.|Sei duas línguas.|Ez du zimanan dizanim.|Я знаю два языка.|我会两种语言。
ülke|Bu ülke çok güzel.|This country is very beautiful.|Dieses Land ist sehr schön.|Este país es muy bonito.|Ce pays est très beau.|Este país é muito bonito.|Ev welat pir xweşik e.|Эта страна очень красивая.|这个国家很美。
dünya|Dünya çok büyük.|The world is very big.|Die Welt ist sehr groß.|El mundo es muy grande.|Le monde est très grand.|O mundo é muito grande.|Dinya pir mezin e.|Мир очень большой.|世界很大。
köpek|Köpek bahçede koşuyor.|The dog is running in the garden.|Der Hund läuft im Garten.|El perro corre en el jardín.|Le chien court dans le jardin.|O cão corre no jardim.|Kûçik di baxçe de dibeze.|Собака бегает в саду.|狗在花园里跑。
kedi|Kedi uyuyor.|The cat is sleeping.|Die Katze schläft.|El gato duerme.|Le chat dort.|O gato dorme.|Pisîk radizê.|Кошка спит.|猫在睡觉。
okumak|Kitap okumak güzel.|Reading books is nice.|Bücher zu lesen ist schön.|Leer libros es agradable.|Lire des livres est agréable.|Ler livros é bom.|Xwendina pirtûkan xweş e.|Читать книги приятно.|看书很好。
uyumak|Erken uyumak istiyorum.|I want to sleep early.|Ich möchte früh schlafen.|Quiero dormir temprano.|Je veux dormir tôt.|Quero dormir cedo.|Ez dixwazim zû razêm.|Я хочу рано лечь спать.|我想早点睡觉。
yeni|Yeni bir telefon aldım.|I bought a new phone.|Ich habe ein neues Telefon gekauft.|He comprado un teléfono nuevo.|J'ai acheté un nouveau téléphone.|Comprei um telefone novo.|Min telefoneke nû kirî.|Я купил новый телефон.|我买了一部新手机。
sıcak|Hava çok sıcak.|It is very hot.|Es ist sehr heiß.|Hace mucho calor.|Il fait très chaud.|Está muito calor.|Hewa pir germ e.|Очень жарко.|天气很热。
soğuk|Su çok soğuk.|The water is very cold.|Das Wasser ist sehr kalt.|El agua está muy fría.|L'eau est très froide.|A água está muito fria.|Av pir sar e.|Вода очень холодная.|水很冷。
kolay|Bu soru kolay.|This question is easy.|Diese Frage ist leicht.|Esta pregunta es fácil.|Cette question est facile.|Esta pergunta é fácil.|Ev pirs hêsan e.|Этот вопрос лёгкий.|这个问题很容易。
zor|Sınav zor değildi.|The exam was not difficult.|Die Prüfung war nicht schwer.|El examen no fue difícil.|L'examen n'était pas difficile.|O exame não foi difícil.|Îmtîhan ne zehmet bû.|Экзамен был нетрудный.|考试不难。
doktor|Doktora gitmem gerekiyor.|I need to go to the doctor.|Ich muss zum Arzt gehen.|Tengo que ir al médico.|Je dois aller chez le médecin.|Tenho de ir ao médico.|Divê ez biçim cem doktor.|Мне нужно к врачу.|我需要去看医生。
elma|Bu elma tatlı.|This apple is sweet.|Dieser Apfel ist süß.|Esta manzana es dulce.|Cette pomme est sucrée.|Esta maçã é doce.|Ev sêv şîrîn e.|Это яблоко сладкое.|这个苹果很甜。
peynir|Kahvaltıda peynir yeriz.|We eat cheese at breakfast.|Zum Frühstück essen wir Käse.|En el desayuno comemos queso.|Au petit-déjeuner, nous mangeons du fromage.|Ao pequeno-almoço comemos queijo.|Di taştêyê de em penîr dixwin.|На завтрак мы едим сыр.|我们早饭吃奶酪。
çorba|Çorba çok lezzetli.|The soup is delicious.|Die Suppe ist sehr lecker.|La sopa está muy rica.|La soupe est délicieuse.|A sopa está muito boa.|Şorbe pir xweş e.|Суп очень вкусный.|汤很好喝。
anahtar|Anahtarımı bulamıyorum.|I can't find my key.|Ich finde meinen Schlüssel nicht.|No encuentro mi llave.|Je ne trouve pas ma clé.|Não encontro a minha chave.|Ez mifteya xwe nabînim.|Я не могу найти свой ключ.|我找不到我的钥匙。
telefon|Telefonum çantada.|My phone is in the bag.|Mein Telefon ist in der Tasche.|Mi teléfono está en el bolso.|Mon téléphone est dans le sac.|O meu telefone está na mala.|Telefona min di çenteyê de ye.|Мой телефон в сумке.|我的手机在包里。
ayakkabı|Ayakkabılarım yeni.|My shoes are new.|Meine Schuhe sind neu.|Mis zapatos son nuevos.|Mes chaussures sont neuves.|Os meus sapatos são novos.|Pêlavên min nû ne.|Мои туфли новые.|我的鞋是新的。
hastane|Hastane yakında.|The hospital is nearby.|Das Krankenhaus ist in der Nähe.|El hospital está cerca.|L'hôpital est tout près.|O hospital fica perto.|Nexweşxane nêzîk e.|Больница рядом.|医院在附近。
otel|Otelimiz merkezde.|Our hotel is in the centre.|Unser Hotel ist im Zentrum.|Nuestro hotel está en el centro.|Notre hôtel est au centre.|O nosso hotel fica no centro.|Otêla me li navendê ye.|Наша гостиница в центре.|我们的酒店在市中心。
tren|Tren saat beşte kalkıyor.|The train leaves at five.|Der Zug fährt um fünf ab.|El tren sale a las cinco.|Le train part à cinq heures.|O comboio parte às cinco.|Trên saet pêncan radibe.|Поезд отправляется в пять.|火车五点开。
bilet|İki bilet, lütfen.|Two tickets, please.|Zwei Karten, bitte.|Dos billetes, por favor.|Deux billets, s'il vous plaît.|Dois bilhetes, por favor.|Du bilêt, ji kerema xwe.|Два билета, пожалуйста.|请给我两张票。
yıldız|Gökte çok yıldız var.|There are many stars in the sky.|Am Himmel sind viele Sterne.|Hay muchas estrellas en el cielo.|Il y a beaucoup d'étoiles dans le ciel.|Há muitas estrelas no céu.|Li esmên gelek stêrk hene.|На небе много звёзд.|天上有很多星星。
orman|Ormanda yürüyoruz.|We are walking in the forest.|Wir gehen im Wald spazieren.|Caminamos por el bosque.|Nous marchons dans la forêt.|Caminhamos na floresta.|Em di daristanê de dimeşin.|Мы гуляем по лесу.|我们在森林里散步。
kuş|Kuş ağaçta ötüyor.|The bird is singing in the tree.|Der Vogel singt im Baum.|El pájaro canta en el árbol.|L'oiseau chante dans l'arbre.|O pássaro canta na árvore.|Çûk li ser darê dixwîne.|Птица поёт на дереве.|鸟在树上唱歌。
dün|Dün evdeydim.|I was at home yesterday.|Gestern war ich zu Hause.|Ayer estuve en casa.|Hier, j'étais à la maison.|Ontem estive em casa.|Duh ez li malê bûm.|Вчера я был дома.|昨天我在家。
şimdi|Şimdi ders çalışıyorum.|I am studying now.|Ich lerne jetzt.|Ahora estoy estudiando.|Maintenant, j'étudie.|Agora estou a estudar.|Niha ez dersê dixebitim.|Сейчас я занимаюсь.|我现在在学习。
erken|Bugün erken geldim.|I came early today.|Heute bin ich früh gekommen.|Hoy he llegado temprano.|Aujourd'hui, je suis venu tôt.|Hoje cheguei cedo.|Îro ez zû hatim.|Сегодня я пришёл рано.|今天我来得很早。
geç|Vakit geç oldu.|It has got late.|Es ist spät geworden.|Se ha hecho tarde.|Il se fait tard.|Já ficou tarde.|Dereng bû.|Уже стало поздно.|时间不早了。
`;

export const EXAMPLES = Object.fromEntries(ROWS.trim().split("\n").map((line) => {
  const [key, ...parts] = line.split("|");
  return [key, Object.fromEntries(ORDER.map((c, i) => [c, parts[i]]))];
}));
