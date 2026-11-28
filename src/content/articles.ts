import type { Lang } from "@/i18n";

/*
 * Articles (SEO + GEO). Facts only from the old site (artists' bios, product
 * texts) and the client's decisions; general iconography is common knowledge.
 * Style rule: written like a person, no long dashes (— –) and no stock AI
 * phrases. articles.test.ts enforces the dashes and the BG/EN pairing.
 */

export interface ArticleCopy {
  slug: string;
  title: string;
  /** meta description, ≤ 160 characters */
  description: string;
  lead: string;
  html: string;
}

export interface Article {
  /** YYYY-MM-DD */
  publishedAt: string;
  updatedAt?: string;
  bg: ArticleCopy;
  en: ArticleCopy;
}

export const ARTICLES: Article[] = [
  {
    publishedAt: "2026-11-28",
    bg: {
      slug: "kak-se-izpisva-ikona",
      title: "Как се изписва икона: от голата дъска до златото",
      description:
        "Как се прави ръчно рисувана икона стъпка по стъпка: дърво, левкас, позлата с 23-каратово злато и яйчна темпера. Разказва ателие Ликина.",
      lead: "Когато някой види икона отблизо за първи път, обикновено пита едно и също: „Колко време се рисува това?“. Отговорът започва много преди първия щрих с боя.",
      html: `<p>В ателието ни иконите изписва Гергана Никифорова. Иконописта е основната ѝ работа от около двайсет години. Изписвала е иконостаси на храмове в Монтана, Враца и Ново Делчево, стенописи в Сандански и Попина лъка и много домашни икони. Ето пътя, по който минава всяка икона в <a href="/ikoni">магазина</a>.</p>
<h2>Дървото</h2>
<p>Иконата започва от дъска. Дървото трябва да е добре изсушено, защото то „диша“ цял живот: свива се на сухо и набъбва на влажно. Ако дъската не е готова, след година-две по лицето на иконата тръгват пукнатини. Тогава никое злато не помага.</p>
<p>Често върху дъската се залепва тънко платно. То поема част от движението на дървото и държи следващия слой по-здраво.</p>
<h2>Левкасът</h2>
<p>Левкасът е бялата основа, върху която се рисува. Прави се от креда и туткал (лепило от животински произход) и се нанася топъл, на много тънки слоеве. Всеки слой изсъхва, преди да легне следващият. Накрая повърхността се шлайфа, докато под пръстите не остане нито една грапавина.</p>
<p>Тази част не се вижда, но от нея зависи всичко. Слаб левкас означава напукана боя след години.</p>
<h2>Рисунката</h2>
<p>Образът се пренася върху левкаса, а контурите се врязват леко с игла. Така рисунката остава видима и след като отгоре легне златото.</p>
<p>Иконописецът следва канон: как стои светията, какво държи, в какви цветове са дрехите му. Канонът е езикът, по който човек разпознава образа от пръв поглед. Свети Николай обикновено е в епископски одежди и държи Евангелие. Богородица Оранта винаги е с вдигнати в молитва ръце.</p>
<h2>Позлатата</h2>
<p>Златото е истинско, 23-каратово, на листове толкова тънки, че ги вдига въздухът от отворена врата. Не се хващат с пръсти, а с плоска четка от катерича козина.</p>
<p>Има два основни начина. При първия златото ляга върху полимент, фина глина, намокрена с вода, и после се полира с ахат до огледален блясък. При втория лепилото е на маслена основа и златото остава по-матово и меко. Гергана е минала специализирани курсове по позлата върху различни основи: класически туткален грунд, хартия, метал.</p>
<h2>Яйчната темпера</h2>
<p>При яйчната темпера художникът сам смесва боята. Прахови пигменти, част от тях естествени минерали и земи, се свързват с яйчен жълтък, разреден с вода и малко оцет или бяло вино. Така се е рисувало преди векове и така се рисува и днес.</p>
<p>Рисува се от тъмно към светло. Първо се полагат основните тонове на дрехите, фона и архитектурата (т.нар. долично писмо). После светлините се изграждат с тънки слоеве. Лицата и ръцете (личното писмо) идват последни, защото са най-трудни.</p>
<p>Температа съхне бързо и не се размазва като маслената боя. Обемът се гради търпеливо, слой по слой.</p>
<h2>Надписите и лакът</h2>
<p>Икона без надпис не е завършена. Името на светията се изписва върху фона, обикновено със съкращения: ІС ХС за Иисус Христос, МР ѲѴ за Майка Божия.</p>
<p>Накрая иконата се покрива с лак. Той пази боята от прах, влага и пръсти и прави цветовете по-дълбоки.</p>
<h2>Колко време отнема?</h2>
<p>Зависи от размера и от броя на фигурите. Само левкасът иска няколко дни, а всеки слой темпера трябва да изсъхне, преди да се сложи следващият. Иконата не може да се „ускори“, без това да се види.</p>
<p>Ако искате да видите процеса отблизо, ателието ни е в София, в Лозенец, и приемаме гости по уговорка. Готовите икони са в <a href="/ikoni">магазина</a>. Ако търсите конкретен светия, можем да изпишем <a href="/ikona-po-porachka">икона по поръчка</a>.</p>`,
    },
    en: {
      slug: "how-an-icon-is-painted",
      title: "How an icon is painted: from a bare board to gold",
      description:
        "How a hand-painted Orthodox icon is made, step by step: wood, gesso, 23-carat gold leaf and egg tempera. Told by the Likina atelier in Sofia.",
      lead: "People who see an icon up close for the first time usually ask the same thing: “How long does this take?” The answer starts long before the first brushstroke.",
      html: `<p>At our atelier the icons are painted by Gergana Nikiforova. Icon painting has been her main work for about twenty years. She has painted iconostases for churches in Montana, Vratsa and Novo Delchevo, wall paintings in Sandanski and Popina Laka, and many icons for people's homes. This is the road every icon in our <a href="/en/icons">shop</a> takes.</p>
<h2>The wood</h2>
<p>An icon starts as a wooden board. The wood has to be properly dried, because it keeps moving all its life: it shrinks when the air is dry and swells when it is damp. If the board is not ready, cracks appear on the face of the icon within a year or two, and no amount of gold will save it.</p>
<p>A thin cloth is often glued onto the board first. It takes some of the movement of the wood and holds the next layer more firmly.</p>
<h2>The gesso</h2>
<p>The gesso (levkas in Bulgarian) is the white ground the image is painted on. It is made of chalk and animal glue and applied warm, in many very thin layers. Each layer dries before the next one goes on. Then the surface is sanded until you cannot feel a single bump under your fingers.</p>
<p>Nobody sees this part, yet everything depends on it. A weak ground means cracked paint years later.</p>
<h2>The drawing</h2>
<p>The image is transferred onto the gesso and the outlines are lightly incised with a needle. That way the drawing still shows after the gold is laid over it.</p>
<p>The painter follows a canon: how the saint stands, what he holds, the colours of the robes. The canon is the language that lets people recognise an image at a glance. Saint Nicholas is usually shown in a bishop's vestments holding the Gospel. The Virgin Orans always has her hands raised in prayer.</p>
<h2>The gold</h2>
<p>The gold is real, 23 carat, in leaves so thin that the draught from an open door lifts them. They are never touched by hand but picked up with a flat squirrel-hair brush.</p>
<p>There are two main methods. In the first, the gold is laid on bole, a fine clay wetted with water, and then burnished with an agate stone to a mirror shine. In the second, the size is oil-based and the gold stays softer and more matte. Gergana has taken specialist courses in gilding on different grounds: traditional glue gesso, paper and metal.</p>
<h2>Egg tempera</h2>
<p>With egg tempera the painter mixes the paint herself. Powdered pigments, some of them natural minerals and earths, are bound with egg yolk thinned with water and a little vinegar or white wine. Icons were painted this way centuries ago and they still are.</p>
<p>The work goes from dark to light. First come the base tones of the robes, the background and the architecture. Then the lights are built up in thin layers. Faces and hands come last, because they are the hardest.</p>
<p>Tempera dries fast and cannot be blended like oil paint. Volume is built patiently, layer after layer.</p>
<h2>Inscriptions and varnish</h2>
<p>An icon is not finished without its inscription. The saint's name is written on the background, usually abbreviated: IC XC for Jesus Christ, MP ΘY for the Mother of God.</p>
<p>Finally the icon is varnished. The varnish protects the paint from dust, moisture and fingers, and deepens the colours.</p>
<h2>So how long does it take?</h2>
<p>It depends on the size and on how many figures there are. The gesso alone takes several days, and every layer of tempera has to dry before the next. You cannot hurry an icon without it showing.</p>
<p>If you would like to see the process, our atelier is in Lozenets, Sofia, and we welcome visitors by appointment. The finished icons are in the <a href="/en/icons">shop</a>, and if you are looking for a particular saint, we can paint a <a href="/en/custom-icon">custom icon</a>.</p>`,
    },
  },
  {
    publishedAt: "2026-11-28",
    bg: {
      slug: "ikona-za-podarak",
      title: "Каква икона да подарите за кръщене, сватба, имен ден или нов дом",
      description:
        "Как да изберете икона за подарък: кой светия за кръщене и имен ден, какви икони се дават на сватба и за нов дом, какъв размер да е.",
      lead: "Икона се подарява рядко и обикновено за повод, който се помни цял живот. Затова и въпросът „коя да е“ е по-труден, отколкото изглежда. Ето как мислим ние, когато ни питат.",
      html: `<h2>За кръщене</h2>
<p>Най-прекият избор е икона на светията, чието име получава детето. Ако детето е Николай, свети Николай. Ако е Мария, Богородица. Когато името няма свой светия, хората често избират Ангел Хранител или Богородица с Младенеца.</p>
<p>Често иконата е подарък от кръстника или кръстницата. Тя остава при детето години наред, затова си струва да е изписана на ръка и с материали, които издържат.</p>
<h2>За сватба</h2>
<p>На сватба често се подаряват две икони, на Христос и на Богородица. Те стоят заедно в новия дом като благословия за семейството. Ако не искате двойка, една икона на Богородица е напълно достатъчна.</p>
<h2>За имен ден</h2>
<p>Тук изборът е лесен: светията, чийто празник е. Няколко примера:</p>
<ul>
<li>Ивановден, 7 януари: свети Йоан Кръстител</li>
<li>Гергьовден, 6 май: свети Георги</li>
<li>Димитровден, 26 октомври: свети Димитър</li>
<li>Никулден, 6 декември: свети Николай Чудотворец</li>
</ul>
<p>Ако не сте сигурни кога празнува човекът, попитайте някой от семейството. Някои имена се празнуват на повече от една дата.</p>
<h2>За нов дом</h2>
<p>За дома най-често се избира Богородица или Христос. Друг хубав вариант е светията, на когото семейството прави празник. Ако домакините имат свой светия, ще оценят, че сте се сетили.</p>
<p>По традиция иконите в дома стоят на източната стена или в ъгъл, на спокойно място, откъдето не се местят често.</p>
<h2>Какъв размер?</h2>
<p>Малките икони, около 15 на 20 см, се побират навсякъде: на рафт, на нощното шкафче, в детската стая. По-големите искат своя стена. Ако подаръкът е за човек, чийто дом не познавате, по-малкият формат е по-сигурният избор.</p>
<h2>Оригинал</h2>
<p>Всички икони в магазина ни са оригинали, изписани на ръка с яйчна темпера и 23-каратово злато. Всяка е в един екземпляр. Когато я продадем, следващата ще е различна, дори да е на същия светия.</p>
<h2>Ако светията го няма</h2>
<p>Случва се: търсите света Петка или свети Харалампий, а в магазина ги няма. Тогава можем да изпишем <a href="/ikona-po-porachka">икона по поръчка</a>. Кажете ни повода и датата и ще Ви отговорим честно дали смогваме. Как протича всичко, сме описали в <a href="/statii/ikona-po-porachka-kak-protiicha">отделна статия</a>.</p>
<p>Готовите икони са в раздел <a href="/ikoni">Икони</a>. Доставката в България е безплатна.</p>`,
    },
    en: {
      slug: "choosing-an-icon-as-a-gift",
      title: "Which icon to give for a christening, wedding, name day or new home",
      description:
        "How to choose an Orthodox icon as a gift: which saint for a christening or name day, which icons for a wedding or a new home, and what size.",
      lead: "An icon is not an everyday present. It is usually given for an occasion people remember all their lives, which makes the question “which one?” harder than it looks. This is how we think about it when people ask us.",
      html: `<h2>For a christening</h2>
<p>The most direct choice is an icon of the saint whose name the child is given. A child named Nicholas gets Saint Nicholas, a Maria gets the Mother of God. When the name has no saint of its own, people often choose the Guardian Angel or the Virgin and Child.</p>
<p>In Bulgaria the icon is often a gift from the godparent. It stays with the child for many years, so it is worth having one painted by hand, with materials that last.</p>
<h2>For a wedding</h2>
<p>A pair of icons, Christ and the Mother of God, is a common wedding gift. They hang together in the new home as a blessing for the family. If a pair is too much, a single icon of the Mother of God is enough.</p>
<h2>For a name day</h2>
<p>Name days are a big tradition in Bulgaria, and here the choice is easy: the saint whose feast it is. A few examples:</p>
<ul>
<li>Ivanovden, 7 January: Saint John the Baptist</li>
<li>Gergyovden, 6 May: Saint George</li>
<li>Dimitrovden, 26 October: Saint Demetrius</li>
<li>Nikulden, 6 December: Saint Nicholas the Wonderworker</li>
</ul>
<p>If you are not sure when someone celebrates, ask the family. Some names are celebrated on more than one date.</p>
<h2>For a new home</h2>
<p>For a home people usually choose the Mother of God or Christ. Another good option is the saint the family celebrates as its patron. If the hosts have one, they will appreciate that you remembered.</p>
<p>Traditionally icons in an Orthodox home hang on the east wall or in a corner, in a quiet place where they are not moved around.</p>
<h2>What size?</h2>
<p>Small icons, about 15 by 20 cm, fit anywhere: a shelf, a bedside table, a child's room. Larger ones need a wall of their own. If you do not know the recipient's home, the smaller size is the safer choice.</p>
<h2>Original</h2>
<p>Every icon in our shop is an original, painted by hand in egg tempera with 23-carat gold. Each one exists only once. When it is sold, the next one will be different, even if it shows the same saint.</p>
<h2>If the saint is not in the shop</h2>
<p>It happens: you are looking for Saint Paraskeva or Saint Charalambos and they are not there. We can paint a <a href="/en/custom-icon">custom icon</a>. Tell us the occasion and the date and we will tell you honestly whether we can make it in time. The whole process is described in <a href="/en/articles/commissioning-an-icon">a separate article</a>.</p>
<p>The finished icons are in the <a href="/en/icons">Icons</a> section. Delivery within Bulgaria is free.</p>`,
    },
  },
  {
    publishedAt: "2026-11-28",
    bg: {
      slug: "grizha-za-ikona",
      title: "Как да се грижите за ръчно рисувана икона",
      description:
        "Къде да окачите икона, как да я почиствате, на какво разстояние да стоят свещите и кога да потърсите реставратор. Практични съвети от ателие Ликина.",
      lead: "Добре изписаната икона може да изкара векове. Дървото, левкасът и златото обаче имат своите слабости, а повечето повреди идват от няколко прости грешки.",
      html: `<p>Гергана Никифорова е завършила „Консервация и реставрация“ в Националната художествена академия и от 2012 г. е вписана в публичния регистър по Закона за културното наследство, в сферата „Консервация и реставрация на културни ценности“. Затова гледаме на въпроса как се пази една икона и като художници, и като реставратори.</p>
<h2>Пазете я от резки промени</h2>
<p>На иконата най-много вреди резката смяна на температура и влажност. Дървото се движи, а левкасът и боята отгоре не могат да го последват. Така се появяват пукнатини и мехури. Затова не окачвайте иконата:</p>
<ul>
<li>над радиатор, камина или печка;</li>
<li>точно срещу климатик;</li>
<li>в банята или до котлона в кухнята;</li>
<li>на студена външна стена, която през зимата се овлажнява.</li>
</ul>
<p>Пряко слънце също не ѝ е от полза. То нагрява дъската и с годините състарява лака.</p>
<h2>Свещи и кандило</h2>
<p>Свещта пред иконата е част от живота ѝ, но пламъкът трябва да е на разстояние. Горещият въздух суши дървото, а саждите полепват по лака и го потъмняват. Не слагайте свещи и кандило плътно под долния ръб на иконата.</p>
<h2>Как се почиства</h2>
<p>Само на сухо. Мека четка или суха памучна кърпа, леко, без натиск. Това е всичко.</p>
<p>Не използвайте вода, препарат за стъкло, спирт, олио за мебели или мокри кърпички. Водата може да навреди на позлатата и на левкаса, а химията разяжда лака. Ако иконата е потъмняла от сажди, оставете почистването на реставратор.</p>
<h2>Как да я окачите и пренесете</h2>
<p>Използвайте здрава кука и проверете окачването на гърба. Иконата не бива да се клати и да се удря в стената.</p>
<p>Когато я пренасяте, хващайте я за ръбовете, а не за лицето. Увийте я първо в мека хартия и чак после в найлон с мехурчета. Найлонът директно върху лака може да остави отпечатък.</p>
<h2>Кога да потърсите реставратор</h2>
<p>Ако забележите някое от тези неща, не се опитвайте да го оправите сами:</p>
<ul>
<li>пукнатина по дъската или по боята;</li>
<li>мехур или място, където боята се надига;</li>
<li>люспи, които падат;</li>
<li>тъмно петно, което се разраства.</li>
</ul>
<p>Колкото по-рано се намеси специалист, толкова по-малко се губи от оригинала. Ако имате въпрос за икона, купена от нас, <a href="/kontakti">пишете ни</a>.</p>
<p>Ако тепърва избирате, вижте <a href="/ikoni">иконите в магазина</a> и как се правят те в статията <a href="/statii/kak-se-izpisva-ikona">„Как се изписва икона“</a>.</p>`,
    },
    en: {
      slug: "caring-for-a-hand-painted-icon",
      title: "How to care for a hand-painted icon",
      description:
        "Where to hang an icon, how to clean it, how far away candles should be and when to call a conservator. Practical advice from the Likina atelier.",
      lead: "A well-made icon can last for centuries. Wood, gesso and gold all have their weak spots, though, and most damage comes from a handful of simple mistakes.",
      html: `<p>Gergana Nikiforova studied Conservation and Restoration at the National Academy of Arts in Sofia, and since 2012 she has been listed in Bulgaria's public register of conservators of cultural property. So when people ask how to look after an icon, we answer as painters and as conservators.</p>
<h2>Avoid sudden changes</h2>
<p>What harms an icon most is a sudden change in temperature or humidity. The wood moves, and the gesso and paint on top cannot follow. That is how cracks and blisters start. So do not hang an icon:</p>
<ul>
<li>above a radiator, fireplace or stove;</li>
<li>directly in front of an air conditioner;</li>
<li>in the bathroom or next to the kitchen hob;</li>
<li>on a cold outside wall that gets damp in winter.</li>
</ul>
<p>Direct sunlight does not help either. It heats the board and ages the varnish over the years.</p>
<h2>Candles and oil lamps</h2>
<p>A candle in front of an icon is part of its life, but the flame should be kept at a distance. Hot air dries the wood, and soot settles on the varnish and darkens it. Do not put candles or an oil lamp right below the bottom edge of the icon.</p>
<h2>Cleaning</h2>
<p>Dry only. A soft brush or a dry cotton cloth, gently, without pressure. That is all.</p>
<p>No water, glass cleaner, alcohol, furniture polish or wet wipes. Water can damage the gilding and the gesso, and chemicals eat into the varnish. If the icon has darkened with soot, leave the cleaning to a conservator.</p>
<h2>Hanging and moving it</h2>
<p>Use a strong hook and check the hanger on the back. The icon should not swing or knock against the wall.</p>
<p>When you move it, hold it by the edges, not the face. Wrap it in soft paper first and only then in bubble wrap. Plastic straight on the varnish can leave a mark.</p>
<h2>When to call a conservator</h2>
<p>If you notice any of these, do not try to fix it yourself:</p>
<ul>
<li>a crack in the board or in the paint;</li>
<li>a blister, or a spot where the paint is lifting;</li>
<li>flakes coming off;</li>
<li>a dark stain that keeps growing.</li>
</ul>
<p>The earlier a specialist steps in, the less of the original is lost. If you have a question about an icon you bought from us, <a href="/en/contact">get in touch</a>.</p>
<p>Still choosing? See the <a href="/en/icons">icons in our shop</a> and read <a href="/en/articles/how-an-icon-is-painted">how an icon is painted</a>.</p>`,
    },
  },
  {
    publishedAt: "2026-11-28",
    bg: {
      slug: "original-ili-art-print",
      title: "Оригинал или арт принт: каква е разликата и кое да изберете",
      description:
        "Разликата между оригинална картина и авторски арт принт Giclée, за какво е подходящ всеки от двата и как да решите кое да купите.",
      lead: "В магазина имаме и двете: оригинални картини в един екземпляр и авторски арт принтове. Понякога хората се колебаят дали принтът е „истинско изкуство“. Ето как стоят нещата.",
      html: `<h2>Какво е оригиналът</h2>
<p>Оригиналът е самата картина, рисувана на ръка. При Гергана Никифорова това е най-често яйчна темпера, старата техника на иконописта, която от 2019 г. използва и в своите пейзажи, цветя, птици и натюрморти, често с истинско злато. Румен Божинов рисува повече от 40 години. В абстрактните му картини има маслени и акрилни бои, релефни структури, понякога монотипия.</p>
<p>Оригиналът има релеф. Мазките, слоевете, златото, което улавя светлината различно сутрин и вечер. И го има само веднъж. Когато се продаде, изчезва от магазина.</p>
<h2>Какво е арт принтът</h2>
<p>Арт принтът е репродукция на оригинала, отпечатана по технология Giclée. Това е художествен печат с пигментни мастила, устойчиви на избледняване, върху хартия с архивно качество. Предава цветовете, фините детайли и тоновете на картината много точно.</p>
<p>Нашите принтове са официални авторски репродукции, направени под грижата и с одобрението на художничката. При някои от тях има и 23-каратово злато. Дали го има, пише в описанието на конкретния принт.</p>
<p>Принтът не е оригинал и не се представя за такъв. Той е начин да имате любим образ на по-ниска цена или когато оригиналът вече е продаден.</p>
<h2>Как да решите</h2>
<ul>
<li><strong>Бюджет.</strong> Ако харесвате картина, но оригиналът е извън бюджета Ви, принтът е честен компромис. В магазина принтовете струват видимо по-малко от оригиналите.</li>
<li><strong>Продаден оригинал.</strong> Много от оригиналите вече имат нов дом. Ако картината, която търсите, е продадена, проверете дали няма принт на същия образ.</li>
<li><strong>Подарък.</strong> За голям повод (сватба, юбилей, нов дом) оригиналът носи повече тежест. За по-малък жест принтът е напълно достатъчен.</li>
<li><strong>Колекция.</strong> Ако събирате изкуство, търсете оригинали.</li>
<li><strong>Светлина.</strong> Нито едното, нито другото обича пряко слънце. Златото обаче иска светлина отстрани, за да заблести.</li>
</ul>
<h2>А иконите?</h2>
<p>Всички икони в магазина са оригинали, изписани на ръка. Ако търсите конкретен светия, можем да изпишем <a href="/ikona-po-porachka">икона по поръчка</a>.</p>
<p>Разгледайте <a href="/kartini-sas-zlato">картините със злато</a>, <a href="/abstraktni-kartini">абстрактните картини</a> и <a href="/art-printove">арт принтовете</a>.</p>`,
    },
    en: {
      slug: "original-or-art-print",
      title: "Original or art print: what is the difference and which to choose",
      description:
        "The difference between an original painting and a Giclée art print, what each is good for, and how to decide which one to buy.",
      lead: "Our shop has both: one-of-a-kind original paintings and authorised art prints. People sometimes wonder whether a print counts as “real art”. Here is how it works.",
      html: `<h2>What an original is</h2>
<p>The original is the painting itself, made by hand. Gergana Nikiforova mostly works in egg tempera, the old technique of icon painting, which since 2019 she has also used for her landscapes, flowers, birds and still lifes, often with real gold. Rumen Bozhinov has been painting for more than 40 years. His abstract paintings use oil and acrylic, relief textures and sometimes monotype.</p>
<p>An original has texture: the brushstrokes, the layers, the gold that catches the light differently in the morning and in the evening. And it exists only once. When it is sold, it is gone from the shop.</p>
<h2>What an art print is</h2>
<p>An art print is a reproduction of the original made with Giclée printing. That is fine-art printing with fade-resistant pigment inks on archival-quality paper. It renders the colours, the fine detail and the tones of the painting very accurately.</p>
<p>Our prints are official reproductions, made under the artist's supervision and with her approval. Some of them also have 23-carat gold. The description of each print says whether it does.</p>
<p>A print is not an original and does not pretend to be one. It is a way to own an image you love for less money, or once the original has been sold.</p>
<h2>How to decide</h2>
<ul>
<li><strong>Budget.</strong> If you love a painting but the original is beyond your budget, a print is an honest compromise. In our shop prints cost noticeably less than originals.</li>
<li><strong>Sold original.</strong> Many originals have already found a home. If the painting you want is sold, check whether there is a print of it.</li>
<li><strong>A gift.</strong> For a big occasion (a wedding, an anniversary, a new home) an original carries more weight. For a smaller gesture a print is plenty.</li>
<li><strong>Collecting.</strong> If you collect art, look for originals.</li>
<li><strong>Light.</strong> Neither likes direct sunlight. Gold, though, needs light from the side to shine.</li>
</ul>
<h2>And the icons?</h2>
<p>Every icon in our shop is an original, painted by hand. If you are looking for a particular saint, we can paint a <a href="/en/custom-icon">custom icon</a>.</p>
<p>Browse the <a href="/en/gold-paintings">paintings with gold</a>, the <a href="/en/abstract-paintings">abstract paintings</a> and the <a href="/en/art-prints">art prints</a>.</p>`,
    },
  },
  {
    publishedAt: "2026-11-28",
    bg: {
      slug: "ikona-po-porachka-kak-protiicha",
      title: "Икона по поръчка: как протича и какво да решите предварително",
      description:
        "Как се поръчва ръчно рисувана икона: избор на светия и образ, размер, срок и цена. Какво да знаете, преди да ни пишете.",
      lead: "Понякога светията, когото търсите, го няма в нито един магазин. Или искате икона с точно определен размер, за точно определено място у дома. Тогава иконата се поръчва. Ето как става това при нас.",
      html: `<h2>Кой образ</h2>
<p>Започнете с най-важното: кой светия или кой празник искате. Ако е Богородица, помислете и за типа образ. Най-често срещаните са:</p>
<ul>
<li><strong>Одигитрия</strong> („Пътеводителка“): Богородица държи Младенеца и сочи към него с ръка.</li>
<li><strong>Елеуса</strong> („Умиление“): Младенецът е допрял буза до лицето на майка си.</li>
<li><strong>Оранта</strong>: Богородица е с вдигнати в молитва ръце, а пред гърдите ѝ е Христос Емануил.</li>
</ul>
<p>Ако имате снимка на икона, която харесвате, изпратете я. Така по-лесно ще разберем какво търсите. Ако не сте сигурни, кажете ни повода и за кого е иконата и ще го обсъдим заедно.</p>
<h2>Размер и място</h2>
<p>Помислете къде ще стои иконата: на стена, на рафт, в детската стая, в офиса. Измерете мястото. Размерът влияе и на цената, и на срока, защото по-голямата дъска иска повече левкас, повече злато и повече часове работа.</p>
<h2>Срок</h2>
<p>Ако иконата е за конкретна дата (кръщене, сватба, имен ден), кажете ни я още в първото съобщение. Яйчната темпера не търпи бързане: всеки слой трябва да изсъхне, преди да легне следващият. Затова пишете отрано. Ще Ви кажем честно дали смогваме.</p>
<h2>Как продължава</h2>
<p>Изпращате ни запитване през <a href="/ikona-po-porachka">формата за икона по поръчка</a> или по телефона. Свързваме се с Вас, уточняваме детайлите и Ви предлагаме цена и срок. Когато се разберем, започваме работа и Ви държим в течение, докато иконата стане готова.</p>
<h2>Цена</h2>
<p>Цената е по договаряне и зависи от размера и от сложността на образа. Една фигура на златен фон е едно. Сцена с много фигури и архитектура е съвсем друго. Затова не даваме цена, преди да знаем какво точно искате.</p>
<h2>Едно важно уточнение</h2>
<p>Иконата по поръчка се изписва специално за Вас и затова не подлежи на връщане по правото на отказ. Творбите от магазина можете да върнете в 14-дневен срок, иконите по поръчка не.</p>
<h2>Кой ще я изпише</h2>
<p>Иконите по поръчка изписва зограф Гергана Никифорова. През последните двайсет години иконописта е основната ѝ работа. Изписвала е иконостаси на храмове в Монтана, Враца и Ново Делчево и много домашни икони за хора в България и по света.</p>
<p>Ако искате да видите как изглеждат готовите ѝ икони, разгледайте <a href="/ikoni">иконите в магазина</a>. А ако се чудите какъв образ да изберете за подарък, прочетете <a href="/statii/ikona-za-podarak">тази статия</a>.</p>`,
    },
    en: {
      slug: "commissioning-an-icon",
      title: "Commissioning an icon: how it works and what to decide first",
      description:
        "How to commission a hand-painted Orthodox icon: choosing the saint and the image, size, timing and price. What to know before you write to us.",
      lead: "Sometimes the saint you are looking for is not in any shop. Or you want an icon of an exact size for an exact place at home. That is when an icon is commissioned. This is how it works with us.",
      html: `<h2>Which image</h2>
<p>Start with the most important thing: which saint or which feast you want. If it is the Mother of God, think about the type of image too. The most common ones are:</p>
<ul>
<li><strong>Hodegetria</strong> (“She who shows the way”): she holds the Child and points to him with her hand.</li>
<li><strong>Eleusa</strong> (“Tenderness”): the Child presses his cheek to his mother's face.</li>
<li><strong>Orans</strong>: she raises her hands in prayer, with Christ Emmanuel in front of her chest.</li>
</ul>
<p>If you have a photo of an icon you like, send it. It makes it easier for us to understand what you are after. If you are not sure, tell us the occasion and who the icon is for, and we will talk it through.</p>
<h2>Size and place</h2>
<p>Think about where the icon will go: on a wall, a shelf, in a child's room, an office. Measure the space. Size affects both the price and the timing, because a bigger board needs more gesso, more gold and more hours of work.</p>
<h2>Timing</h2>
<p>If the icon is for a particular date (a christening, a wedding, a name day), tell us in your first message. Egg tempera cannot be rushed: every layer has to dry before the next goes on. So write early, and we will tell you honestly whether we can make it.</p>
<h2>What happens next</h2>
<p>You send us an enquiry through the <a href="/en/custom-icon">custom icon form</a> or by phone. We get in touch, go through the details and offer you a price and timing. Once we agree, we start painting and keep you updated until the icon is ready.</p>
<h2>Price</h2>
<p>The price is by agreement and depends on the size and complexity of the image. A single figure on a gold background is one thing. A scene with many figures and architecture is quite another. That is why we do not quote a price before we know exactly what you want.</p>
<h2>One important point</h2>
<p>A commissioned icon is painted especially for you, so it cannot be returned under the right of withdrawal. Works from the shop can be returned within 14 days; commissioned icons cannot.</p>
<h2>Who paints it</h2>
<p>Commissioned icons are painted by icon painter Gergana Nikiforova. Icon painting has been her main work for the last twenty years. She has painted iconostases for churches in Montana, Vratsa and Novo Delchevo, and many icons for homes in Bulgaria and around the world.</p>
<p>To see what her finished icons look like, browse the <a href="/en/icons">icons in our shop</a>. If you are wondering which image to choose as a gift, read <a href="/en/articles/choosing-an-icon-as-a-gift">this article</a>.</p>`,
    },
  },
];

export function findArticle(lang: Lang, slug: string): Article | undefined {
  return ARTICLES.find((a) => a[lang].slug === slug);
}

/** Newest first. */
export function listArticles(): Article[] {
  return [...ARTICLES].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

/** ~200 words a minute, at least 1. */
export function readingMinutes(html: string): number {
  const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
