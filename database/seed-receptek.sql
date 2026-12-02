-- =====================================================================
-- ReceptTár – bemutató receptek (45 db) és receptképek
-- A seed.sql UTÁN fut (npm run db:reset). Az automatikus tesztek NEM töltik be,
-- ezért a tesztek a seed.sql 8 receptjével, kiszámítható adatokon dolgoznak.
-- A képek a frontend/assets/recipes/ mappában vannak, forrásuk és licencük:
-- docs/kepforrasok.md
-- =====================================================================

USE recipehub;
SET NAMES utf8mb4;

-- A seed.sql 8 receptjének képe
UPDATE recipes SET image_url = '/assets/recipes/gulyasleves.jpg' WHERE id = 1;
UPDATE recipes SET image_url = '/assets/recipes/paprikas-csirke.jpg' WHERE id = 2;
UPDATE recipes SET image_url = '/assets/recipes/lecso.jpg' WHERE id = 3;
UPDATE recipes SET image_url = '/assets/recipes/palacsinta.jpg' WHERE id = 4;
UPDATE recipes SET image_url = '/assets/recipes/spagetti-bolognese.jpg' WHERE id = 5;
UPDATE recipes SET image_url = '/assets/recipes/gorog-salata.jpg' WHERE id = 6;
UPDATE recipes SET image_url = '/assets/recipes/zoldborsofozelek.jpg' WHERE id = 7;
UPDATE recipes SET image_url = '/assets/recipes/banankenyer.jpg' WHERE id = 8;

-- Új alapanyagok
INSERT INTO ingredients (id, name) VALUES
  (35, 'ponty'), (36, 'tarkabab'), (37, 'füstölt csülök'), (38, 'babérlevél'),
  (39, 'tyúk'), (40, 'zeller'), (41, 'cérnametélt'), (42, 'petrezselyem'),
  (43, 'meggy'), (44, 'fahéj'), (45, 'paradicsomlé'), (46, 'betűtészta'),
  (47, 'lencse'), (48, 'ecet'), (49, 'darált sertéshús'), (50, 'rizs'),
  (51, 'savanyú káposzta'), (52, 'füstölt hús'), (53, 'sertészsír'), (54, 'borjúszelet'),
  (55, 'zsemlemorzsa'), (56, 'tölteni való paprika'), (57, 'trappista sajt'), (58, 'vörösbab konzerv'),
  (59, 'kukorica konzerv'), (60, 'hámozott paradicsom konzerv'), (61, 'chili'), (62, 'arborio rizs'),
  (63, 'zöldségalaplé'), (64, 'egész csirke'), (65, 'rozmaring'), (66, 'főzőtök'),
  (67, 'kapor'), (68, 'virsli'), (69, 'spenót'), (70, 'mustár'),
  (71, 'sárgaborsó'), (72, 'széles metélt'), (73, 'tehéntúró'), (74, 'füstölt szalonna'),
  (75, 'fejes káposzta'), (76, 'kockatészta'), (77, 'guanciale'), (78, 'tojássárgája'),
  (79, 'pecorino romano'), (80, 'lasagne tésztalap'), (81, 'mozzarella'), (82, 'penne'),
  (83, 'bazsalikom'), (84, 'fenyőmag'), (85, 'metélt'), (86, 'darált mák'),
  (87, 'porcukor'), (88, 'vaníliás cukor'), (89, 'római saláta'), (90, 'csirkemell'),
  (91, 'kenyér'), (92, 'majonéz'), (93, 'csemegeuborka'), (94, 'lilahagyma'),
  (95, 'bulgur'), (96, 'menta'), (97, 'újhagyma'), (98, 'kakaópor'),
  (99, 'dió'), (100, 'tejszín'), (101, 'étcsokoládé'), (102, 'réteslap'),
  (103, 'alma'), (104, 'gesztenyemassza'), (105, 'rum'), (106, 'élesztő'),
  (107, 'babapiskóta'), (108, 'mascarpone'), (109, 'kávé');

-- Receptek
INSERT INTO recipes (id, user_id, category_id, title, description, instructions, prep_time_minutes, cook_time_minutes, servings, difficulty, image_url, created_at) VALUES
  (9, 2, 1, 'Szegedi halászlé',
   'Paprikás, csípős halászlé pontyból, ahogy a Tisza-parton főzik.',
   'A hal fejét, farkát és a hagymát kevés vízben puhára főzzük, majd átpasszírozzuk.
A levet felforraljuk, belekeverjük a pirospaprikát.
Beletesszük a szeletekre vágott halat és a felkarikázott paprikát.
Rázogatva, keverés nélkül 15 percig főzzük, sóval ízesítjük.',
   20, 60, 6, 'medium', '/assets/recipes/halaszle.jpg', '2026-09-02 19:00:00'),
  (10, 4, 1, 'Jókai bableves',
   'Füstölt csülkös, kolbászos bableves tejföllel – egy tál meleg étel.',
   'Az előző este beáztatott babot a füstölt csülökkel feltesszük főni.
Hozzáadjuk a kockázott sárgarépát, fehérrépát és a babérlevelet.
Rántást készítünk, pirospaprikával meghintjük, és besűrítjük vele a levest.
Beletesszük a felkarikázott kolbászt, és tejföllel tálaljuk.',
   20, 120, 6, 'medium', '/assets/recipes/jokai-bableves.jpg', '2026-09-03 19:00:00'),
  (11, 2, 1, 'Vasárnapi húsleves',
   'Tiszta, aranyszínű tyúkhúsleves sok zöldséggel és cérnametélttel.',
   'A húst hideg vízben feltesszük, a habját leszedjük.
Hozzáadjuk a zöldségeket, a hagymát, a fokhagymát és a fűszereket.
Gyöngyöző forrásban 3 órán át főzzük.
Leszűrjük, és a külön kifőzött cérnametélttel tálaljuk.',
   20, 180, 8, 'easy', '/assets/recipes/husleves.jpg', '2026-09-05 12:00:00'),
  (12, 4, 1, 'Krémes gombaleves',
   'Tejfölös, petrezselymes gombaleves 30 perc alatt.',
   'A hagymát vajon megpároljuk, hozzáadjuk a felszeletelt gombát.
Ha a gomba levét elfőtte, megszórjuk liszttel, felöntjük vízzel.
Sóval, borssal ízesítjük, 10 percig főzzük.
Tejföllel behabarjuk, apróra vágott petrezselyemmel tálaljuk.',
   10, 25, 4, 'easy', '/assets/recipes/gombaleves.jpg', '2026-09-07 13:00:00'),
  (13, 4, 1, 'Hideg meggyleves',
   'Nyári, hűsítő gyümölcsleves fahéjjal és tejszínnel.',
   'A magozott meggyet cukorral, fahéjjal és szegfűszeggel kevés vízben felforraljuk.
A tejfölt a liszttel és kevés levessel simára keverjük.
Behabarjuk a levest, és még egyszer felforraljuk.
Kihűtjük, és hidegen tálaljuk.',
   10, 15, 4, 'easy', '/assets/recipes/meggyleves.jpg', '2026-09-09 14:00:00'),
  (14, 3, 1, 'Paradicsomleves betűtésztával',
   'A gyerekek kedvence: édeskés paradicsomleves.',
   'A vajon világos rántást készítünk.
Felöntjük a paradicsomlével és vízzel, csomómentesre keverjük.
Cukorral, sóval ízesítjük, beletesszük a betűtésztát.
Addig főzzük, míg a tészta megpuhul.',
   5, 20, 4, 'easy', '/assets/recipes/paradicsomleves.jpg', '2026-09-11 09:00:00'),
  (15, 3, 1, 'Lencseleves',
   'Tartalmas lencseleves füstölt kolbásszal, újévre is.',
   'A lencsét megmossuk, és a babérlevéllel feltesszük főni.
Hozzáadjuk a kockára vágott sárgarépát.
Rántással besűrítjük, ecettel, cukorral savanykásra ízesítjük.
Végül beletesszük a kolbászt.',
   10, 45, 6, 'easy', '/assets/recipes/lencseleves.jpg', '2026-09-13 14:00:00'),
  (16, 2, 1, 'Paprikás krumplileves',
   'Olcsó, gyors és laktató hétköznapi leves.',
   'A hagymát olajon megpároljuk, megszórjuk pirospaprikával.
Hozzáadjuk a kockára vágott krumplit és répát, felöntjük vízzel.
Sóval, köménnyel fűszerezzük, és puhára főzzük.
Tejföllel behabarjuk.',
   15, 30, 4, 'easy', '/assets/recipes/krumplileves.jpg', '2026-09-15 10:00:00'),
  (17, 2, 2, 'Töltött káposzta',
   'Savanyú káposztás, füstölt húsos ünnepi étel.',
   'A darált húst összekeverjük a rizzsel, a hagymával és a fűszerekkel.
A savanyított káposztaleveleket megtöltjük, és feltekerjük.
Egy fazékba savanyú káposztát, füstölt húst, majd a töltelékeket rétegezzük.
Felöntjük vízzel, és 2 órán át lassan főzzük.
Tejföllel tálaljuk.',
   40, 120, 8, 'hard', '/assets/recipes/toltott-kaposzta.jpg', '2026-09-17 17:00:00'),
  (18, 4, 2, 'Rakott krumpli',
   'Rétegezett krumpli tojással, kolbásszal és sok tejföllel.',
   'A krumplit héjában, a tojásokat keményre főzzük.
Meghámozzuk és felkarikázzuk.
Kivajazott tálba rétegezzük a krumplit, tojást és kolbászt, közé tejfölt teszünk.
180 °C-on 40 percig sütjük.',
   30, 40, 6, 'easy', '/assets/recipes/rakott-krumpli.jpg', '2026-09-19 19:00:00'),
  (19, 2, 2, 'Marhapörkölt nokedlivel',
   'Hosszan főtt, sűrű szaftú pörkölt.',
   'A hagymát zsíron üvegesre pároljuk.
Hozzáadjuk a húst, és fehéredésig pirítjuk.
Pirospaprikát, paradicsomot, paprikát adunk hozzá, kevés vízzel felöntjük.
Fedő alatt 2 órán át pároljuk, a vizet pótolva.
Galuskával tálaljuk.',
   20, 150, 6, 'medium', '/assets/recipes/marhaporkolt.jpg', '2026-09-21 12:00:00'),
  (20, 3, 2, 'Bécsi szelet',
   'Ropogós, vékonyra klopfolt borjúszelet citrommal.',
   'A húst vékonyra klopfoljuk, sózzuk.
Lisztbe, felvert tojásba, majd zsemlemorzsába forgatjuk.
Bő, forró olajban mindkét oldalát aranybarnára sütjük.
Citromkarikával és burgonyasalátával tálaljuk.',
   20, 15, 4, 'medium', '/assets/recipes/becsi-szelet.jpg', '2026-09-23 10:00:00'),
  (21, 4, 2, 'Töltött paprika paradicsomszósszal',
   'Nyári klasszikus: húsos-rizses töltelék édes paradicsomszószban.',
   'A paprikák csumáját kivágjuk.
A húst a rizzsel, tojással, sóval, borssal összedolgozzuk, és megtöltjük vele a paprikákat.
A paradicsomlevet cukorral, sóval ízesítjük, beletesszük a paprikákat.
1 órán át főzzük, végül rántással besűrítjük.',
   30, 60, 6, 'medium', '/assets/recipes/toltott-paprika.jpg', '2026-09-25 19:00:00'),
  (22, 3, 2, 'Rántott sajt',
   'Kívül ropogós, belül olvadó trappista, tartármártással.',
   'A sajtot 1 cm vastag szeletekre vágjuk.
Lisztbe, tojásba, zsemlemorzsába forgatjuk – a tojásba és morzsába kétszer.
Forró olajban gyorsan aranybarnára sütjük.
Rizzsel vagy hasábburgonyával és tartármártással tálaljuk.',
   15, 10, 4, 'easy', '/assets/recipes/rantott-sajt.jpg', '2026-09-27 15:00:00'),
  (23, 3, 2, 'Chili con carne',
   'Csípős, babos-húsos tex-mex egytálétel.',
   'A hagymát és fokhagymát olajon megpirítjuk.
Hozzáadjuk a darált húst, és morzsásra sütjük.
Beletesszük a paradicsomot, a chilit, a köményt és a kaliforniai paprikát.
30 percig főzzük, majd hozzáadjuk a vörösbabot és a kukoricát.
Tejföllel, rizzsel vagy tortillával tálaljuk.',
   15, 45, 6, 'easy', '/assets/recipes/chili-con-carne.jpg', '2026-09-29 11:00:00'),
  (24, 4, 2, 'Gombás rizottó',
   'Krémes olasz rizottó csiperkével és parmezánnal.',
   'A hagymát vajon megpároljuk, hozzáadjuk a rizst, és üvegesre pirítjuk.
Folyamatos keverés mellett merőkanalanként adjuk hozzá a forró alaplevet.
Közben a gombát külön megpirítjuk, majd a rizshez keverjük.
A végén vajat és reszelt parmezánt keverünk bele.',
   10, 30, 4, 'medium', '/assets/recipes/gombas-rizotto.jpg', '2026-10-01 18:00:00'),
  (25, 2, 2, 'Hortobágyi húsos palacsinta',
   'Pörkölttel töltött palacsinta tejfölös paprikás mártással.',
   'A csirkepörköltet elkészítjük, a húst apróra vágjuk.
A darált húst a szaft egy részével összekeverjük, és megtöltjük vele a palacsintákat.
A palacsintákat feltekerjük vagy batyuba hajtjuk, tűzálló tálba tesszük.
A maradék szaftot tejföllel elkeverjük, ráöntjük, és 15 percig sütjük.',
   40, 60, 6, 'hard', '/assets/recipes/hortobagyi-palacsinta.jpg', '2026-10-03 13:00:00'),
  (26, 3, 2, 'Fokhagymás sült csirke',
   'Egészben sült, ropogós bőrű csirke zöldségágyon.',
   'A csirkét bedörzsöljük sóval, fokhagymával, rozmaringgal és olívaolajjal.
A burgonyát és a répát egy tepsibe tesszük, rá a csirkét.
200 °C-on kb. 80 percig sütjük, közben a saját levével locsoljuk.
10 percig pihentetjük, majd felszeleteljük.',
   20, 80, 4, 'medium', '/assets/recipes/sult-csirke.jpg', '2026-10-05 13:00:00'),
  (27, 4, 3, 'Kapros tökfőzelék',
   'Selymes, kapros-tejfölös tökfőzelék, ecettel kicsit savanyítva.',
   'A gyalult tököt sózzuk, 15 percig állni hagyjuk, majd kinyomkodjuk.
Kevés vízzel, kaporral puhára pároljuk.
Tejfölből és lisztből habarást készítünk, és besűrítjük vele.
Ecettel, cukorral ízesítjük, fasírttal tálaljuk.',
   20, 20, 4, 'easy', '/assets/recipes/tokfozelek.jpg', '2026-10-07 17:00:00'),
  (28, 2, 3, 'Krumplifőzelék',
   'Babérleveles, tejfölös krumplifőzelék virslivel.',
   'A kockára vágott krumplit babérlevéllel, sóval puhára főzzük.
Pirospaprikás rántást készítünk, és besűrítjük vele.
Tejföllel behabarjuk, kevés ecettel ízesítjük.
Főtt virslivel tálaljuk.',
   15, 25, 4, 'easy', '/assets/recipes/krumplifozelek.jpg', '2026-10-09 17:00:00'),
  (29, 4, 3, 'Spenótfőzelék tükörtojással',
   'Fokhagymás, tejes spenótfőzelék, ahogy a gyerekek is megeszik.',
   'A spenótot kevés vízben felolvasztjuk.
A vajon a lisztet és a fokhagymát megpirítjuk, felöntjük tejjel.
Hozzáadjuk a spenótot, sóval, szerecsendióval ízesítjük.
Tükörtojással vagy főtt tojással tálaljuk.',
   5, 15, 4, 'easy', '/assets/recipes/spenotfozelek.jpg', '2026-10-11 10:00:00'),
  (30, 3, 3, 'Lencsefőzelék',
   'Sűrű, savanykás lencsefőzelék, mellé fasírt vagy virsli.',
   'A lencsét babérlevéllel puhára főzzük.
A hagymát olajon megpirítjuk, liszttel rántást készítünk.
Besűrítjük vele a lencsét, mustárral, ecettel, cukorral ízesítjük.
Sűrűre főzzük.',
   10, 40, 4, 'easy', '/assets/recipes/lencsefozelek.jpg', '2026-10-13 10:00:00'),
  (31, 2, 3, 'Sárgaborsó-főzelék',
   'Krémes, pürésített sárgaborsó pirított hagymával.',
   'A beáztatott sárgaborsót puhára főzzük, majd összeturmixoljuk.
A hagymát olajon aranybarnára pirítjuk.
A pürét a hagyma felével összekeverjük, sóval, borssal ízesítjük.
A maradék pirított hagymával a tetején tálaljuk.',
   10, 60, 4, 'easy', '/assets/recipes/sargaborso-fozelek.jpg', '2026-10-15 12:00:00'),
  (32, 2, 4, 'Túrós csusza',
   'Tepertős, tejfölös, túrós széles metélt.',
   'A tésztát sós vízben kifőzzük, leszűrjük.
A szalonnát kockára vágjuk és kisütjük.
A tésztát a zsírral összeforgatjuk, rászórjuk a túrót.
Tejföllel és a pörccel tálaljuk.',
   10, 20, 4, 'easy', '/assets/recipes/turos-csusza.jpg', '2026-10-16 14:00:00'),
  (33, 3, 4, 'Káposztás tészta',
   'Édeskés, borsos, karamellizált káposztás kocka.',
   'A káposztát lereszeljük, sózzuk, 20 percig állni hagyjuk, majd kinyomkodjuk.
Olajon cukrot karamellizálunk, rátesszük a káposztát.
Barnára pirítjuk, borsozzuk.
A kifőzött kockatésztával összeforgatjuk.',
   20, 40, 4, 'easy', '/assets/recipes/kaposztas-teszta.jpg', '2026-10-18 09:00:00'),
  (34, 3, 4, 'Spagetti carbonara',
   'Az eredeti római recept: tojás, guanciale, pecorino – tejszín nélkül.',
   'A spagettit sós vízben al dente főzzük.
A guancialét kockára vágva ropogósra sütjük.
A tojássárgáját a reszelt sajttal és sok borssal elkeverjük.
A tűzről levett tésztát a szalonnával, majd a tojásos krémmel és kevés főzővízzel összeforgatjuk.',
   10, 15, 4, 'medium', '/assets/recipes/carbonara.jpg', '2026-10-20 09:00:00'),
  (35, 4, 4, 'Lasagne bolognese',
   'Rétegezett tészta húsraguval és besamellel.',
   'Bolognai ragut készítünk a darált húsból, hagymából és paradicsomból.
Besamelmártást főzünk vajból, lisztből és tejből.
Tepsibe rétegezzük a tésztalapokat, a ragut és a besamelt.
A tetejére sajtot szórunk, és 180 °C-on 45 percig sütjük.',
   40, 45, 8, 'hard', '/assets/recipes/lasagne.jpg', '2026-10-22 18:00:00'),
  (36, 3, 4, 'Bazsalikomos pesto tészta',
   'Friss, zöld pesto házilag, 15 perc alatt.',
   'A bazsalikomot, fenyőmagot, fokhagymát és parmezánt aprítóban összedolgozzuk.
Olívaolajjal krémesre keverjük, sózzuk.
A tésztát kifőzzük, kevés főzővizet félreteszünk.
A tésztát összeforgatjuk a pestóval és a főzővízzel.',
   10, 12, 4, 'easy', '/assets/recipes/pesto-teszta.jpg', '2026-10-24 15:00:00'),
  (37, 3, 4, 'Penne all’arrabbiata',
   'Csípős, fokhagymás paradicsomos penne.',
   'Az olívaolajon megpirítjuk a fokhagymát és a chilit.
Hozzáadjuk a hámozott paradicsomot, és 15 percig főzzük.
A pennét kifőzzük, és a szósszal összeforgatjuk.
Petrezselyemmel tálaljuk.',
   5, 20, 4, 'easy', '/assets/recipes/arrabbiata.jpg', '2026-10-26 11:00:00'),
  (38, 4, 4, 'Mákos tészta',
   'Édes, vaníliás mákos metélt – egyszerű és nagyszerű.',
   'A metéltet sós vízben kifőzzük.
A darált mákot porcukorral és vaníliás cukorral elkeverjük.
A tésztát vajjal átforgatjuk.
Megszórjuk a mákos cukorral.',
   5, 12, 4, 'easy', '/assets/recipes/makos-teszta.jpg', '2026-10-28 10:00:00'),
  (39, 3, 4, 'Spaghetti aglio e olio',
   'Fokhagymás-olajos spagetti chilivel: a diákok kedvence.',
   'A spagettit kifőzzük.
Az olívaolajon lassan aranyszínűre pirítjuk a vékonyra szeletelt fokhagymát és a chilit.
A tésztát a fokhagymás olajjal és kevés főzővízzel összeforgatjuk.
Petrezselyemmel megszórva tálaljuk.',
   5, 12, 2, 'easy', '/assets/recipes/aglio-olio.jpg', '2026-10-30 09:00:00'),
  (40, 3, 5, 'Caesar saláta csirkével',
   'Római saláta, pirított kenyérkocka, parmezán és krémes öntet.',
   'A csirkemellet fűszerezzük és megsütjük, majd csíkokra vágjuk.
A kenyeret kockára vágjuk, olívaolajon megpirítjuk.
Az öntethez a majonézt, citromlevet, fokhagymát és parmezánt összekeverjük.
A salátát összeforgatjuk az öntettel, rá a csirke és a kruton.',
   20, 15, 2, 'easy', '/assets/recipes/caesar-salata.jpg', '2026-11-01 11:00:00'),
  (41, 4, 5, 'Caprese saláta',
   'Paradicsom, mozzarella, bazsalikom – az olasz zászló színei.',
   'A paradicsomot és a mozzarellát karikára vágjuk.
Felváltva egy tányérra rakjuk.
Bazsalikomlevelekkel díszítjük.
Olívaolajjal meglocsoljuk, sózzuk, borsozzuk.',
   10, 0, 2, 'easy', '/assets/recipes/caprese.jpg', '2026-11-03 13:00:00'),
  (42, 2, 5, 'Tejfölös uborkasaláta',
   'Fokhagymás, paprikás uborkasaláta a rántott hús mellé.',
   'Az uborkát vékonyra gyaluljuk, sózzuk, 10 percig állni hagyjuk.
Kinyomkodjuk a levét.
Tejföllel, zúzott fokhagymával összekeverjük.
Pirospaprikával megszórva tálaljuk.',
   15, 0, 4, 'easy', '/assets/recipes/uborkasalata.jpg', '2026-11-05 16:00:00'),
  (43, 4, 5, 'Majonézes krumplisaláta',
   'Karácsonyi kedvenc: krumpli, tojás, csemegeuborka, majonéz.',
   'A krumplit héjában, a tojást keményre főzzük.
Kihűtjük, meghámozzuk, és felkockázzuk.
Hozzáadjuk a csemegeuborkát és a lilahagymát.
Majonézzel, mustárral összeforgatjuk, és pár órára hűtőbe tesszük.',
   20, 25, 6, 'easy', '/assets/recipes/krumplisalata.jpg', '2026-11-07 15:00:00'),
  (44, 3, 5, 'Tabulé',
   'Libanoni bulgursaláta sok petrezselyemmel és mentával.',
   'A bulgurt leforrázzuk, és 15 percig állni hagyjuk.
A petrezselymet, mentát, paradicsomot és újhagymát apróra vágjuk.
Összekeverjük a bulgurral.
Citromlével, olívaolajjal, sóval ízesítjük.',
   20, 0, 4, 'easy', '/assets/recipes/tabbouleh.jpg', '2026-11-09 18:00:00'),
  (45, 4, 6, 'Somlói galuska',
   'Piskóta, vaníliakrém, csokoládéöntet és tejszínhab.',
   'Háromféle piskótát sütünk (natúr, kakaós, diós).
A piskótákat rumos sziruppal locsoljuk, közéjük vaníliakrémet és diót szórunk.
Egy éjszakára hűtőbe tesszük.
Kanállal galuskákat szaggatunk, csokoládéöntettel és tejszínhabbal tálaljuk.',
   60, 30, 8, 'hard', '/assets/recipes/somloi-galuska.jpg', '2026-11-11 18:00:00'),
  (46, 2, 6, 'Almás rétes',
   'Vékony réteslap, fahéjas almatöltelék, porcukor.',
   'Az almát lereszeljük, cukorral, fahéjjal ízesítjük, kinyomkodjuk.
A réteslapokat olvasztott vajjal megkenjük, és egymásra fektetjük.
Zsemlemorzsát szórunk rá, majd a tölteléket, és feltekerjük.
200 °C-on 30 percig sütjük, porcukorral hintjük.',
   30, 30, 8, 'medium', '/assets/recipes/almas-retes.jpg', '2026-11-13 13:00:00'),
  (47, 4, 6, 'Gesztenyepüré tejszínhabbal',
   'Rumos gesztenyemassza nokedliszaggatón átnyomva, tejszínhabbal.',
   'A gesztenyemasszát rummal és kevés porcukorral elkeverjük.
Burgonyanyomón vagy szaggatón át poharakba nyomjuk.
A tejszínt kemény habbá verjük.
A püré tetejére habot és reszelt csokoládét teszünk.',
   15, 0, 4, 'easy', '/assets/recipes/gesztenyepure.jpg', '2026-11-15 17:00:00'),
  (48, 2, 6, 'Dobostorta',
   'Hat vékony piskótalap, csokoládékrém és roppanós karamell tető.',
   'A tojásos piskótatésztából hat vékony lapot sütünk.
A csokoládékrémhez a vajat a megolvasztott csokoládéval és a tojásos krémalappal kikeverjük.
Öt lapot a krémmel megkenünk és egymásra rakunk.
A hatodik lapot karamellel bevonjuk, cikkekre vágjuk, és a torta tetejére tesszük.',
   90, 40, 12, 'hard', '/assets/recipes/dobos-torta.jpg', '2026-11-17 13:00:00'),
  (49, 4, 6, 'Kakaós csiga',
   'Puha kelt tészta kakaós-vajas töltelékkel.',
   'Az élesztőt langyos tejben felfuttatjuk, a liszttel, cukorral, tojással, vajjal tésztává gyúrjuk.
Duplájára kelesztjük.
Téglalappá nyújtjuk, megkenjük olvasztott vajjal, megszórjuk kakaós cukorral, és feltekerjük.
2 cm-es szeletekre vágjuk, és 180 °C-on 25 percig sütjük.',
   30, 25, 12, 'medium', '/assets/recipes/kakaos-csiga.jpg', '2026-11-19 19:00:00'),
  (50, 3, 6, 'Csokoládés brownie',
   'Belül szaftos, kívül roppanós amerikai csokis süti.',
   'A csokoládét a vajjal gőz fölött megolvasztjuk.
A tojást a cukorral habosra keverjük, hozzáadjuk a csokoládét.
Beleforgatjuk a lisztet és a kakaót.
180 °C-on 25 percig sütjük – belül maradjon krémes.',
   15, 25, 12, 'easy', '/assets/recipes/brownie.jpg', '2026-11-21 10:00:00'),
  (51, 4, 6, 'Tiramisu',
   'Kávéba mártott babapiskóta, mascarponekrém, kakaó.',
   'A tojássárgáját a cukorral habosra keverjük, hozzáadjuk a mascarponét.
A tojásfehérjét kemény habbá verjük, és a krémbe forgatjuk.
A babapiskótát a kávéba mártjuk, és a krémmel rétegezzük.
Egy éjszakát hűtjük, tálalás előtt kakaóval megszórjuk.',
   30, 0, 8, 'medium', '/assets/recipes/tiramisu.jpg', '2026-11-23 12:00:00'),
  (52, 2, 6, 'Madártej',
   'Vaníliás tejsodó habgaluskákkal – nagymama-desszert.',
   'A tojásfehérjét a cukor felével kemény habbá verjük.
A forrásban lévő vaníliás tejbe galuskákat szaggatunk, megfőzzük és kiszedjük.
A tojássárgáját a maradék cukorral és kevés liszttel elkeverjük, a tejjel sűrű krémmé főzzük.
A krémet kihűtjük, a habgaluskákat a tetejére tesszük.',
   15, 20, 4, 'medium', '/assets/recipes/madartej.jpg', '2026-11-25 19:00:00'),
  (53, 2, 6, 'Kürtőskalács',
   'Fahengeren sült, karamellizált kelt tészta dióval vagy fahéjjal.',
   'Kelt tésztát készítünk lisztből, tejből, élesztőből, cukorból és vajból.
Vékony csíkot vágunk belőle, és a kivajazott fahengerre tekerjük.
Kristálycukorba forgatjuk.
Forgatva aranybarnára sütjük, majd fahéjas cukorba vagy darált dióba forgatjuk.',
   40, 20, 4, 'hard', '/assets/recipes/kurtoskalacs.jpg', '2026-11-27 11:00:00');

-- Hozzávalók
INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit, note, sort_order) VALUES
  -- Szegedi halászlé
  (9, 35, 1500, 'g', 'szeletelve', 1), (9, 1, 3, 'db', NULL, 2), (9, 10, 3, 'ek', NULL, 3), (9, 8, 2, 'db', NULL, 4), (9, 9, 1, 'db', NULL, 5), (9, 11, NULL, NULL, 'ízlés szerint', 6),
  -- Jókai bableves
  (10, 36, 300, 'g', 'beáztatva', 1), (10, 37, 500, 'g', NULL, 2), (10, 20, 150, 'g', NULL, 3), (10, 6, 2, 'db', NULL, 4), (10, 7, 1, 'db', NULL, 5), (10, 1, 1, 'db', NULL, 6), (10, 38, 2, 'db', NULL, 7), (10, 16, 2, 'ek', NULL, 8), (10, 15, 200, 'g', 'tálaláshoz', 9),
  -- Vasárnapi húsleves
  (11, 39, 1500, 'g', NULL, 1), (11, 6, 3, 'db', NULL, 2), (11, 7, 2, 'db', NULL, 3), (11, 40, 0.5, 'db', NULL, 4), (11, 1, 1, 'db', 'héjastul', 5), (11, 2, 2, 'gerezd', NULL, 6), (11, 41, 200, 'g', NULL, 7), (11, 11, NULL, NULL, 'ízlés szerint', 8), (11, 12, NULL, NULL, 'egész borsként', 9),
  -- Krémes gombaleves
  (12, 34, 500, 'g', NULL, 1), (12, 1, 1, 'db', NULL, 2), (12, 29, 30, 'g', NULL, 3), (12, 16, 2, 'ek', NULL, 4), (12, 15, 200, 'g', NULL, 5), (12, 42, 1, 'csokor', NULL, 6), (12, 11, NULL, NULL, 'ízlés szerint', 7),
  -- Hideg meggyleves
  (13, 43, 500, 'g', 'magozva', 1), (13, 19, 100, 'g', NULL, 2), (13, 44, 1, 'rúd', NULL, 3), (13, 15, 200, 'g', NULL, 4), (13, 16, 1, 'ek', NULL, 5),
  -- Paradicsomleves betűtésztával
  (14, 45, 1000, 'ml', NULL, 1), (14, 29, 20, 'g', NULL, 2), (14, 16, 2, 'ek', NULL, 3), (14, 19, 2, 'ek', NULL, 4), (14, 46, 80, 'g', NULL, 5), (14, 11, NULL, NULL, 'ízlés szerint', 6),
  -- Lencseleves
  (15, 47, 300, 'g', NULL, 1), (15, 6, 2, 'db', NULL, 2), (15, 20, 150, 'g', NULL, 3), (15, 38, 2, 'db', NULL, 4), (15, 16, 2, 'ek', NULL, 5), (15, 48, 2, 'ek', NULL, 6), (15, 14, 2, 'ek', NULL, 7),
  -- Paprikás krumplileves
  (16, 5, 600, 'g', NULL, 1), (16, 6, 1, 'db', NULL, 2), (16, 1, 1, 'db', NULL, 3), (16, 10, 1, 'ek', NULL, 4), (16, 13, 1, 'tk', NULL, 5), (16, 15, 150, 'g', NULL, 6),
  -- Töltött káposzta
  (17, 49, 800, 'g', NULL, 1), (17, 50, 150, 'g', NULL, 2), (17, 51, 1500, 'g', NULL, 3), (17, 1, 1, 'db', NULL, 4), (17, 52, 300, 'g', NULL, 5), (17, 10, 2, 'ek', NULL, 6), (17, 15, 200, 'g', NULL, 7),
  -- Rakott krumpli
  (18, 5, 1500, 'g', NULL, 1), (18, 17, 6, 'db', NULL, 2), (18, 20, 200, 'g', NULL, 3), (18, 15, 400, 'g', NULL, 4), (18, 29, 30, 'g', NULL, 5),
  -- Marhapörkölt nokedlivel
  (19, 3, 1000, 'g', NULL, 1), (19, 1, 3, 'db', NULL, 2), (19, 10, 2, 'ek', NULL, 3), (19, 9, 1, 'db', NULL, 4), (19, 8, 1, 'db', NULL, 5), (19, 53, 2, 'ek', NULL, 6), (19, 11, NULL, NULL, 'ízlés szerint', 7),
  -- Bécsi szelet
  (20, 54, 600, 'g', NULL, 1), (20, 16, 100, 'g', NULL, 2), (20, 17, 2, 'db', NULL, 3), (20, 55, 150, 'g', NULL, 4), (20, 14, 500, 'ml', 'a sütéshez', 5), (20, 31, 1, 'db', NULL, 6),
  -- Töltött paprika paradicsomszósszal
  (21, 56, 10, 'db', NULL, 1), (21, 49, 600, 'g', NULL, 2), (21, 50, 100, 'g', NULL, 3), (21, 17, 1, 'db', NULL, 4), (21, 45, 1000, 'ml', NULL, 5), (21, 19, 3, 'ek', NULL, 6), (21, 16, 2, 'ek', NULL, 7),
  -- Rántott sajt
  (22, 57, 500, 'g', NULL, 1), (22, 16, 80, 'g', NULL, 2), (22, 17, 3, 'db', NULL, 3), (22, 55, 150, 'g', NULL, 4), (22, 14, 500, 'ml', 'a sütéshez', 5),
  -- Chili con carne
  (23, 22, 600, 'g', NULL, 1), (23, 58, 400, 'g', NULL, 2), (23, 59, 300, 'g', NULL, 3), (23, 60, 400, 'g', NULL, 4), (23, 1, 1, 'db', NULL, 5), (23, 2, 3, 'gerezd', NULL, 6), (23, 33, 1, 'db', NULL, 7), (23, 61, 1, 'tk', NULL, 8),
  -- Gombás rizottó
  (24, 62, 300, 'g', NULL, 1), (24, 34, 400, 'g', NULL, 2), (24, 1, 1, 'db', NULL, 3), (24, 63, 1000, 'ml', NULL, 4), (24, 29, 50, 'g', NULL, 5), (24, 24, 60, 'g', NULL, 6),
  -- Hortobágyi húsos palacsinta
  (25, 4, 800, 'g', NULL, 1), (25, 1, 2, 'db', NULL, 2), (25, 10, 1, 'ek', NULL, 3), (25, 15, 300, 'g', NULL, 4), (25, 16, 250, 'g', 'a palacsintához', 5), (25, 18, 500, 'ml', NULL, 6), (25, 17, 2, 'db', NULL, 7),
  -- Fokhagymás sült csirke
  (26, 64, 1600, 'g', NULL, 1), (26, 5, 800, 'g', NULL, 2), (26, 6, 3, 'db', NULL, 3), (26, 2, 1, 'fej', NULL, 4), (26, 65, 2, 'ág', NULL, 5), (26, 27, 3, 'ek', NULL, 6), (26, 11, NULL, NULL, 'ízlés szerint', 7),
  -- Kapros tökfőzelék
  (27, 66, 1000, 'g', 'gyalulva', 1), (27, 67, 1, 'csokor', NULL, 2), (27, 15, 200, 'g', NULL, 3), (27, 16, 2, 'ek', NULL, 4), (27, 48, 1, 'ek', NULL, 5), (27, 19, 1, 'tk', NULL, 6),
  -- Krumplifőzelék
  (28, 5, 1000, 'g', NULL, 1), (28, 38, 2, 'db', NULL, 2), (28, 16, 2, 'ek', NULL, 3), (28, 10, 1, 'tk', NULL, 4), (28, 15, 150, 'g', NULL, 5), (28, 68, 4, 'pár', 'tálaláshoz', 6),
  -- Spenótfőzelék tükörtojással
  (29, 69, 500, 'g', 'mirelit', 1), (29, 18, 300, 'ml', NULL, 2), (29, 29, 30, 'g', NULL, 3), (29, 16, 2, 'ek', NULL, 4), (29, 2, 2, 'gerezd', NULL, 5), (29, 17, 4, 'db', 'tálaláshoz', 6),
  -- Lencsefőzelék
  (30, 47, 400, 'g', NULL, 1), (30, 1, 1, 'db', NULL, 2), (30, 38, 2, 'db', NULL, 3), (30, 16, 2, 'ek', NULL, 4), (30, 70, 1, 'tk', NULL, 5), (30, 48, 1, 'ek', NULL, 6), (30, 14, 2, 'ek', NULL, 7),
  -- Sárgaborsó-főzelék
  (31, 71, 400, 'g', 'beáztatva', 1), (31, 1, 2, 'db', NULL, 2), (31, 14, 3, 'ek', NULL, 3), (31, 11, NULL, NULL, 'ízlés szerint', 4), (31, 12, NULL, NULL, 'ízlés szerint', 5),
  -- Túrós csusza
  (32, 72, 500, 'g', NULL, 1), (32, 73, 500, 'g', NULL, 2), (32, 15, 300, 'g', NULL, 3), (32, 74, 200, 'g', NULL, 4), (32, 11, NULL, NULL, 'ízlés szerint', 5),
  -- Káposztás tészta
  (33, 75, 1000, 'g', NULL, 1), (33, 76, 400, 'g', NULL, 2), (33, 19, 1, 'ek', NULL, 3), (33, 14, 4, 'ek', NULL, 4), (33, 12, NULL, NULL, 'bőven', 5),
  -- Spagetti carbonara
  (34, 21, 400, 'g', NULL, 1), (34, 77, 150, 'g', 'vagy pancetta', 2), (34, 78, 4, 'db', NULL, 3), (34, 79, 80, 'g', NULL, 4), (34, 12, NULL, NULL, 'frissen őrölve', 5),
  -- Lasagne bolognese
  (35, 80, 250, 'g', NULL, 1), (35, 22, 700, 'g', NULL, 2), (35, 23, 400, 'g', NULL, 3), (35, 1, 1, 'db', NULL, 4), (35, 29, 60, 'g', NULL, 5), (35, 16, 60, 'g', NULL, 6), (35, 18, 700, 'ml', NULL, 7), (35, 81, 200, 'g', NULL, 8),
  -- Bazsalikomos pesto tészta
  (36, 82, 400, 'g', NULL, 1), (36, 83, 2, 'csokor', NULL, 2), (36, 84, 40, 'g', NULL, 3), (36, 24, 50, 'g', NULL, 4), (36, 2, 1, 'gerezd', NULL, 5), (36, 27, 100, 'ml', NULL, 6),
  -- Penne all’arrabbiata
  (37, 82, 400, 'g', NULL, 1), (37, 60, 800, 'g', NULL, 2), (37, 2, 3, 'gerezd', NULL, 3), (37, 61, 1, 'db', 'szárított', 4), (37, 27, 3, 'ek', NULL, 5), (37, 42, 0.5, 'csokor', NULL, 6),
  -- Mákos tészta
  (38, 85, 400, 'g', NULL, 1), (38, 86, 150, 'g', NULL, 2), (38, 87, 80, 'g', NULL, 3), (38, 88, 1, 'csomag', NULL, 4), (38, 29, 40, 'g', NULL, 5),
  -- Spaghetti aglio e olio
  (39, 21, 200, 'g', NULL, 1), (39, 2, 4, 'gerezd', NULL, 2), (39, 27, 5, 'ek', NULL, 3), (39, 61, 0.5, 'tk', 'pehely', 4), (39, 42, 0.5, 'csokor', NULL, 5),
  -- Caesar saláta csirkével
  (40, 89, 1, 'fej', NULL, 1), (40, 90, 300, 'g', NULL, 2), (40, 91, 2, 'szelet', NULL, 3), (40, 24, 40, 'g', NULL, 4), (40, 92, 3, 'ek', NULL, 5), (40, 31, 0.5, 'db', NULL, 6), (40, 2, 1, 'gerezd', NULL, 7),
  -- Caprese saláta
  (41, 9, 3, 'db', NULL, 1), (41, 81, 250, 'g', NULL, 2), (41, 83, 1, 'csokor', NULL, 3), (41, 27, 3, 'ek', NULL, 4), (41, 11, NULL, NULL, 'ízlés szerint', 5),
  -- Tejfölös uborkasaláta
  (42, 25, 2, 'db', NULL, 1), (42, 15, 200, 'g', NULL, 2), (42, 2, 1, 'gerezd', NULL, 3), (42, 10, 0.5, 'tk', NULL, 4), (42, 11, NULL, NULL, 'ízlés szerint', 5),
  -- Majonézes krumplisaláta
  (43, 5, 1000, 'g', NULL, 1), (43, 17, 4, 'db', NULL, 2), (43, 93, 4, 'db', NULL, 3), (43, 94, 1, 'db', NULL, 4), (43, 92, 200, 'g', NULL, 5), (43, 70, 1, 'tk', NULL, 6),
  -- Tabulé
  (44, 95, 100, 'g', NULL, 1), (44, 42, 2, 'csokor', NULL, 2), (44, 96, 0.5, 'csokor', NULL, 3), (44, 9, 2, 'db', NULL, 4), (44, 97, 3, 'szál', NULL, 5), (44, 31, 1, 'db', NULL, 6), (44, 27, 4, 'ek', NULL, 7),
  -- Somlói galuska
  (45, 17, 8, 'db', NULL, 1), (45, 19, 250, 'g', NULL, 2), (45, 16, 200, 'g', NULL, 3), (45, 98, 30, 'g', NULL, 4), (45, 99, 100, 'g', NULL, 5), (45, 18, 500, 'ml', NULL, 6), (45, 100, 300, 'ml', NULL, 7), (45, 101, 100, 'g', NULL, 8),
  -- Almás rétes
  (46, 102, 500, 'g', NULL, 1), (46, 103, 1500, 'g', NULL, 2), (46, 19, 100, 'g', NULL, 3), (46, 44, 2, 'tk', 'őrölt', 4), (46, 29, 100, 'g', NULL, 5), (46, 55, 50, 'g', NULL, 6), (46, 87, 2, 'ek', 'a tetejére', 7),
  -- Gesztenyepüré tejszínhabbal
  (47, 104, 500, 'g', NULL, 1), (47, 105, 2, 'ek', 'vagy rumaroma', 2), (47, 87, 2, 'ek', NULL, 3), (47, 100, 300, 'ml', NULL, 4), (47, 101, 20, 'g', NULL, 5),
  -- Dobostorta
  (48, 17, 9, 'db', NULL, 1), (48, 19, 350, 'g', NULL, 2), (48, 16, 150, 'g', NULL, 3), (48, 29, 250, 'g', NULL, 4), (48, 101, 150, 'g', NULL, 5),
  -- Kakaós csiga
  (49, 16, 500, 'g', NULL, 1), (49, 18, 250, 'ml', NULL, 2), (49, 106, 25, 'g', NULL, 3), (49, 19, 150, 'g', NULL, 4), (49, 29, 100, 'g', NULL, 5), (49, 17, 1, 'db', NULL, 6), (49, 98, 40, 'g', NULL, 7),
  -- Csokoládés brownie
  (50, 101, 200, 'g', NULL, 1), (50, 29, 150, 'g', NULL, 2), (50, 19, 200, 'g', NULL, 3), (50, 17, 3, 'db', NULL, 4), (50, 16, 100, 'g', NULL, 5), (50, 98, 30, 'g', NULL, 6),
  -- Tiramisu
  (51, 107, 300, 'g', NULL, 1), (51, 108, 500, 'g', NULL, 2), (51, 17, 4, 'db', NULL, 3), (51, 19, 100, 'g', NULL, 4), (51, 109, 300, 'ml', 'kihűtve', 5), (51, 98, 2, 'ek', NULL, 6),
  -- Madártej
  (52, 18, 1000, 'ml', NULL, 1), (52, 17, 4, 'db', NULL, 2), (52, 19, 120, 'g', NULL, 3), (52, 88, 1, 'csomag', NULL, 4), (52, 16, 1, 'ek', NULL, 5),
  -- Kürtőskalács
  (53, 16, 500, 'g', NULL, 1), (53, 18, 250, 'ml', NULL, 2), (53, 106, 20, 'g', NULL, 3), (53, 19, 200, 'g', NULL, 4), (53, 29, 60, 'g', NULL, 5), (53, 17, 1, 'db', NULL, 6), (53, 44, 2, 'tk', 'őrölt', 7);

-- Vélemények: értékelés (score) és/vagy hozzászólás (body)
INSERT INTO reviews (user_id, recipe_id, score, body, created_at) VALUES
  (3, 9, NULL, 'Egyszerű és gyors, pont erre volt szükségem.', '2026-09-04 19:00:00'),
  (1, 11, NULL, 'Ez lett a kedvencem!', '2026-09-07 12:00:00'),
  (4, 11, 5, NULL, '2026-11-28 12:00:00'),
  (1, 13, 4, 'Duplán csináltam, másnap is ettük.', '2026-09-12 14:00:00'),
  (3, 13, 3, NULL, '2026-11-28 12:00:00'),
  (1, 14, 5, NULL, '2026-11-28 12:00:00'),
  (2, 14, 4, NULL, '2026-11-28 12:00:00'),
  (4, 14, 3, NULL, '2026-11-28 12:00:00'),
  (1, 15, NULL, 'Pontos recept, minden elsőre sikerült.', '2026-09-14 14:00:00'),
  (4, 15, 3, NULL, '2026-11-28 12:00:00'),
  (1, 16, 4, NULL, '2026-11-28 12:00:00'),
  (3, 16, 4, 'A család kérte, hogy legközelebb is ezt főzzem.', '2026-09-20 10:00:00'),
  (4, 16, 4, NULL, '2026-11-28 12:00:00'),
  (1, 17, 5, NULL, '2026-11-28 12:00:00'),
  (3, 18, 4, NULL, '2026-11-28 12:00:00'),
  (4, 20, 5, 'Kezdőként is meg tudtam csinálni.', '2026-09-27 10:00:00'),
  (1, 21, 4, NULL, '2026-11-28 12:00:00'),
  (2, 21, 5, NULL, '2026-11-28 12:00:00'),
  (3, 21, 5, NULL, '2026-11-28 12:00:00'),
  (1, 22, 5, NULL, '2026-11-28 12:00:00'),
  (2, 22, 5, NULL, '2026-11-28 12:00:00'),
  (4, 22, 3, NULL, '2026-11-28 12:00:00'),
  (4, 23, 5, NULL, '2026-11-28 12:00:00'),
  (1, 24, 3, NULL, '2026-11-28 12:00:00'),
  (2, 24, 5, NULL, '2026-11-28 12:00:00'),
  (3, 24, 5, NULL, '2026-11-28 12:00:00'),
  (1, 25, 5, NULL, '2026-11-28 12:00:00'),
  (3, 25, 4, NULL, '2026-11-28 12:00:00'),
  (4, 26, 3, NULL, '2026-11-28 12:00:00'),
  (1, 27, 4, NULL, '2026-11-28 12:00:00'),
  (1, 29, 4, NULL, '2026-11-28 12:00:00'),
  (2, 29, 3, NULL, '2026-11-28 12:00:00'),
  (1, 30, 5, NULL, '2026-11-28 12:00:00'),
  (2, 30, 5, NULL, '2026-11-28 12:00:00'),
  (4, 30, 5, 'Ez lett a kedvencem!', '2026-10-15 10:00:00'),
  (3, 31, 5, NULL, '2026-11-28 12:00:00'),
  (4, 31, 5, NULL, '2026-11-28 12:00:00'),
  (1, 34, 4, NULL, '2026-11-28 12:00:00'),
  (4, 34, 5, NULL, '2026-11-28 12:00:00'),
  (1, 35, 4, NULL, '2026-11-28 12:00:00'),
  (2, 35, 3, NULL, '2026-11-28 12:00:00'),
  (3, 35, 3, NULL, '2026-11-28 12:00:00'),
  (1, 36, 5, 'Egyszerű és gyors, pont erre volt szükségem.', '2026-10-26 15:00:00'),
  (2, 36, 5, NULL, '2026-11-28 12:00:00'),
  (4, 36, 3, NULL, '2026-11-28 12:00:00'),
  (1, 37, 4, NULL, '2026-11-28 12:00:00'),
  (2, 37, 3, NULL, '2026-11-28 12:00:00'),
  (4, 37, 5, NULL, '2026-11-28 12:00:00'),
  (1, 40, 4, NULL, '2026-11-28 12:00:00'),
  (2, 40, 5, NULL, '2026-11-28 12:00:00'),
  (4, 40, 3, NULL, '2026-11-28 12:00:00'),
  (1, 41, 4, 'Elkészítettem, nagyon finom lett!', '2026-11-06 13:00:00'),
  (2, 41, 4, NULL, '2026-11-28 12:00:00'),
  (3, 41, 4, NULL, '2026-11-28 12:00:00'),
  (1, 42, 5, 'A család kérte, hogy legközelebb is ezt főzzem.', '2026-11-10 16:00:00'),
  (1, 45, 5, NULL, '2026-11-28 12:00:00'),
  (2, 45, 5, 'Ez lett a kedvencem!', '2026-11-13 18:00:00'),
  (1, 46, 5, NULL, '2026-11-28 12:00:00'),
  (3, 46, 5, NULL, '2026-11-28 12:00:00'),
  (4, 46, 5, NULL, '2026-11-28 12:00:00'),
  (1, 47, 3, NULL, '2026-11-28 12:00:00'),
  (2, 47, 4, NULL, '2026-11-28 12:00:00'),
  (2, 50, 4, NULL, '2026-11-28 12:00:00'),
  (2, 51, 3, 'Pontos recept, minden elsőre sikerült.', '2026-11-24 12:00:00'),
  (3, 51, 4, NULL, '2026-11-28 12:00:00'),
  (1, 52, 5, NULL, '2026-11-28 12:00:00'),
  (3, 52, 5, NULL, '2026-11-28 12:00:00');

-- Kedvencek
INSERT INTO favorites (user_id, recipe_id) VALUES
  (1, 9), (1, 10), (2, 12), (4, 26), (1, 31), (1, 32),
  (1, 33), (2, 36), (3, 41), (1, 42), (1, 46), (3, 47),
  (1, 49), (1, 51), (1, 52);
