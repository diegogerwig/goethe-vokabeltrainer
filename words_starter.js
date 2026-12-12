/* ==========================================================================
   Starter Vocabulary Decks: A0 (Start — sehr einfach) & A0+ (Basis — Übergang zu A1)
   Prepended to global WORDS array so all filters, Leitner boxes & cloud sync work automatically.
   ========================================================================== */
const STARTER_WORDS = [
  // ==================== A0 — START (sehr einfach, Vertrauen aufbauen) ====================
  // Grüße & Höflichkeit
  { id: 'a0_hallo', level: 'A0', type: 'Ausdruck', de: 'Hallo!', es: '¡Hola!', ex: 'Hallo! Ich heiße Anna.' },
  { id: 'a0_tschuess', level: 'A0', type: 'Ausdruck', de: 'Tschüss!', es: '¡Adiós! / ¡Chao!', ex: 'Tschüss, bis morgen!' },
  { id: 'a0_guten_morgen', level: 'A0', type: 'Ausdruck', de: 'Guten Morgen!', es: '¡Buenos días!', ex: 'Guten Morgen, Mama!' },
  { id: 'a0_guten_tag', level: 'A0', type: 'Ausdruck', de: 'Guten Tag!', es: '¡Buenas tardes / días!', ex: 'Guten Tag, Frau Weber!' },
  { id: 'a0_gute_nacht', level: 'A0', type: 'Ausdruck', de: 'Gute Nacht!', es: '¡Buenas noches!', ex: 'Gute Nacht, schlaf gut!' },
  { id: 'a0_bitte', level: 'A0', type: 'Ausdruck', de: 'bitte', es: 'por favor / de nada', ex: 'Ein Wasser, bitte.' },
  { id: 'a0_danke', level: 'A0', type: 'Ausdruck', de: 'danke', es: 'gracias', ex: 'Vielen Dank! — Danke sehr!' },
  { id: 'a0_ja', level: 'A0', type: 'Adverb / Otros', de: 'ja', es: 'sí', ex: 'Ja, das stimmt.' },
  { id: 'a0_nein', level: 'A0', type: 'Adverb / Otros', de: 'nein', es: 'no', ex: 'Nein, danke.' },
  { id: 'a0_entschuldigung', level: 'A0', type: 'Ausdruck', de: 'Entschuldigung', es: 'perdón / disculpa', ex: 'Entschuldigung, ich bin zu spät.' },

  // Familie & Personen
  { id: 'a0_mama', level: 'A0', type: 'Nomen', de: 'die Mama, -s', es: 'la mamá', ex: 'Meine Mama kocht sehr gut.' },
  { id: 'a0_papa', level: 'A0', type: 'Nomen', de: 'der Papa, -s', es: 'el papá', ex: 'Mein Papa spielt Gitarre.' },
  { id: 'a0_bruder', level: 'A0', type: 'Nomen', de: 'der Bruder, ¨-', es: 'el hermano', ex: 'Ich habe einen kleinen Bruder.' },
  { id: 'a0_schwester', level: 'A0', type: 'Nomen', de: 'die Schwester, -n', es: 'la hermana', ex: 'Meine Schwester ist zehn Jahre alt.' },
  { id: 'a0_oma', level: 'A0', type: 'Nomen', de: 'die Oma, -s', es: 'la abuela', ex: 'Am Sonntag besuchen wir Oma.' },
  { id: 'a0_opa', level: 'A0', type: 'Nomen', de: 'der Opa, -s', es: 'el abuelo', ex: 'Opa liest gern Bücher.' },
  { id: 'a0_familie', level: 'A0', type: 'Nomen', de: 'die Familie, -n', es: 'la familia', ex: 'Meine Familie ist sehr nett.' },
  { id: 'a0_freund', level: 'A0', type: 'Nomen', de: 'der Freund, -e', es: 'el amigo', ex: 'Lukas ist mein bester Freund.' },
  { id: 'a0_freundin', level: 'A0', type: 'Nomen', de: 'die Freundin, -nen', es: 'la amiga', ex: 'Lena ist meine Freundin.' },
  { id: 'a0_kind', level: 'A0', type: 'Nomen', de: 'das Kind, -er', es: 'el niño / la niña', ex: 'Das Kind spielt im Garten.' },

  // Zahlen 1–10
  { id: 'a0_eins', level: 'A0', type: 'Adverb / Otros', de: 'eins', es: 'uno (1)', ex: 'Eins, zwei, drei — los!' },
  { id: 'a0_zwei', level: 'A0', type: 'Adverb / Otros', de: 'zwei', es: 'dos (2)', ex: 'Ich habe zwei Katzen.' },
  { id: 'a0_drei', level: 'A0', type: 'Adverb / Otros', de: 'drei', es: 'tres (3)', ex: 'Drei Äpfel, bitte.' },
  { id: 'a0_vier', level: 'A0', type: 'Adverb / Otros', de: 'vier', es: 'cuatro (4)', ex: 'Der Tisch hat vier Beine.' },
  { id: 'a0_fuenf', level: 'A0', type: 'Adverb / Otros', de: 'fünf', es: 'cinco (5)', ex: 'Eine Hand hat fünf Finger.' },
  { id: 'a0_sechs', level: 'A0', type: 'Adverb / Otros', de: 'sechs', es: 'seis (6)', ex: 'Wir sind sechs Personen.' },
  { id: 'a0_sieben', level: 'A0', type: 'Adverb / Otros', de: 'sieben', es: 'siete (7)', ex: 'Die Woche hat sieben Tage.' },
  { id: 'a0_acht', level: 'A0', type: 'Adverb / Otros', de: 'acht', es: 'ocho (8)', ex: 'Die Schule beginnt um acht Uhr.' },
  { id: 'a0_neun', level: 'A0', type: 'Adverb / Otros', de: 'neun', es: 'nueve (9)', ex: 'Ich bin neun Jahre alt.' },
  { id: 'a0_zehn', level: 'A0', type: 'Adverb / Otros', de: 'zehn', es: 'diez (10)', ex: 'Zehn Minuten Pause!' },

  // Farben
  { id: 'a0_rot', level: 'A0', type: 'Adjektiv', de: 'rot', es: 'rojo', ex: 'Der Apfel ist rot.' },
  { id: 'a0_blau', level: 'A0', type: 'Adjektiv', de: 'blau', es: 'azul', ex: 'Der Himmel ist blau.' },
  { id: 'a0_gruen', level: 'A0', type: 'Adjektiv', de: 'grün', es: 'verde', ex: 'Das Gras ist grün.' },
  { id: 'a0_gelb', level: 'A0', type: 'Adjektiv', de: 'gelb', es: 'amarillo', ex: 'Die Sonne ist gelb.' },
  { id: 'a0_weiss', level: 'A0', type: 'Adjektiv', de: 'weiß', es: 'blanco', ex: 'Der Schnee ist weiß.' },
  { id: 'a0_schwarz', level: 'A0', type: 'Adjektiv', de: 'schwarz', es: 'negro', ex: 'Die Katze ist schwarz.' },
  { id: 'a0_orange', level: 'A0', type: 'Adjektiv', de: 'orange', es: 'naranja', ex: 'Meine Jacke ist orange.' },
  { id: 'a0_rosa', level: 'A0', type: 'Adjektiv', de: 'rosa', es: 'rosa', ex: 'Die Blume ist rosa.' },
  { id: 'a0_braun', level: 'A0', type: 'Adjektiv', de: 'braun', es: 'marrón', ex: 'Der Bär ist braun.' },
  { id: 'a0_lila', level: 'A0', type: 'Adjektiv', de: 'lila', es: 'morado / lila', ex: 'Mein Heft ist lila.' },

  // Tiere
  { id: 'a0_hund', level: 'A0', type: 'Nomen', de: 'der Hund, -e', es: 'el perro', ex: 'Der Hund läuft im Park.' },
  { id: 'a0_katze', level: 'A0', type: 'Nomen', de: 'die Katze, -n', es: 'el gato / la gata', ex: 'Die Katze schläft auf dem Sofa.' },
  { id: 'a0_vogel', level: 'A0', type: 'Nomen', de: 'der Vogel, ¨-', es: 'el pájaro', ex: 'Der Vogel singt im Baum.' },
  { id: 'a0_fisch', level: 'A0', type: 'Nomen', de: 'der Fisch, -e', es: 'el pez / el pescado', ex: 'Der Fisch schwimmt im Wasser.' },
  { id: 'a0_pferd', level: 'A0', type: 'Nomen', de: 'das Pferd, -e', es: 'el caballo', ex: 'Das Pferd ist groß und schnell.' },
  { id: 'a0_kuh', level: 'A0', type: 'Nomen', de: 'die Kuh, ¨-e', es: 'la vaca', ex: 'Die Kuh gibt Milch.' },
  { id: 'a0_hase', level: 'A0', type: 'Nomen', de: 'der Hase, -n', es: 'el conejo / la liebre', ex: 'Der Hase hat lange Ohren.' },
  { id: 'a0_baer', level: 'A0', type: 'Nomen', de: 'der Bär, -en', es: 'el oso', ex: 'Der Bär lebt im Wald.' },

  // Essen & Trinken
  { id: 'a0_wasser', level: 'A0', type: 'Nomen', de: 'das Wasser', es: 'el agua', ex: 'Ich trinke gern kaltes Wasser.' },
  { id: 'a0_milch', level: 'A0', type: 'Nomen', de: 'die Milch', es: 'la leche', ex: 'Zum Frühstück trinke ich Milch.' },
  { id: 'a0_brot', level: 'A0', type: 'Nomen', de: 'das Brot, -e', es: 'el pan', ex: 'Das Brot ist frisch.' },
  { id: 'a0_apfel', level: 'A0', type: 'Nomen', de: 'der Apfel, ¨-', es: 'la manzana', ex: 'Ich esse jeden Tag einen Apfel.' },
  { id: 'a0_banane', level: 'A0', type: 'Nomen', de: 'die Banane, -n', es: 'el plátano', ex: 'Die Banane ist süß und gelb.' },
  { id: 'a0_kaese', level: 'A0', type: 'Nomen', de: 'der Käse', es: 'el queso', ex: 'Ich mag Brot mit Käse.' },
  { id: 'a0_ei', level: 'A0', type: 'Nomen', de: 'das Ei, -er', es: 'el huevo', ex: 'Wir brauchen zwei Eier.' },
  { id: 'a0_kuchen', level: 'A0', type: 'Nomen', de: 'der Kuchen, -', es: 'el pastel / la tarta', ex: 'Der Kuchen schmeckt lecker!' },
  { id: 'a0_eis', level: 'A0', type: 'Nomen', de: 'das Eis', es: 'el helado / el hielo', ex: 'Im Sommer essen wir Eis.' },
  { id: 'a0_schokolade', level: 'A0', type: 'Nomen', de: 'die Schokolade', es: 'el chocolate', ex: 'Ich liebe Schokolade.' },

  // Zuhause & Alltag
  { id: 'a0_haus', level: 'A0', type: 'Nomen', de: 'das Haus, ¨-er', es: 'la casa', ex: 'Unser Haus hat einen Garten.' },
  { id: 'a0_zimmer', level: 'A0', type: 'Nomen', de: 'das Zimmer, -', es: 'la habitación', ex: 'Mein Zimmer ist hell.' },
  { id: 'a0_bett', level: 'A0', type: 'Nomen', de: 'das Bett, -en', es: 'la cama', ex: 'Ich gehe um neun ins Bett.' },
  { id: 'a0_tisch', level: 'A0', type: 'Nomen', de: 'der Tisch, -e', es: 'la mesa', ex: 'Das Buch liegt auf dem Tisch.' },
  { id: 'a0_stuhl', level: 'A0', type: 'Nomen', de: 'der Stuhl, ¨-e', es: 'la silla', ex: 'Der Stuhl ist aus Holz.' },
  { id: 'a0_tuer', level: 'A0', type: 'Nomen', de: 'die Tür, -en', es: 'la puerta', ex: 'Bitte mach die Tür zu.' },
  { id: 'a0_fenster', level: 'A0', type: 'Nomen', de: 'das Fenster, -', es: 'la ventana', ex: 'Das Fenster ist offen.' },
  { id: 'a0_buch', level: 'A0', type: 'Nomen', de: 'das Buch, ¨-er', es: 'el libro', ex: 'Ich lese ein spannendes Buch.' },
  { id: 'a0_ball', level: 'A0', type: 'Nomen', de: 'der Ball, ¨-e', es: 'la pelota / el balón', ex: 'Wir spielen mit dem Ball.' },
  { id: 'a0_auto', level: 'A0', type: 'Nomen', de: 'das Auto, -s', es: 'el coche', ex: 'Das Auto ist rot.' },

  // Körper
  { id: 'a0_kopf', level: 'A0', type: 'Nomen', de: 'der Kopf, ¨-e', es: 'la cabeza', ex: 'Mein Kopf tut nicht weh.' },
  { id: 'a0_auge', level: 'A0', type: 'Nomen', de: 'das Auge, -n', es: 'el ojo', ex: 'Sie hat grüne Augen.' },
  { id: 'a0_nase', level: 'A0', type: 'Nomen', de: 'die Nase, -n', es: 'la nariz', ex: 'Der Schneemann hat eine lange Nase.' },
  { id: 'a0_mund', level: 'A0', type: 'Nomen', de: 'der Mund, ¨-er', es: 'la boca', ex: 'Mach bitte den Mund auf.' },
  { id: 'a0_ohr', level: 'A0', type: 'Nomen', de: 'das Ohr, -en', es: 'la oreja / el oído', ex: 'Mit den Ohren hören wir Musik.' },
  { id: 'a0_hand', level: 'A0', type: 'Nomen', de: 'die Hand, ¨-e', es: 'la mano', ex: 'Gib mir deine Hand!' },
  { id: 'a0_fuss', level: 'A0', type: 'Nomen', de: 'der Fuß, ¨-e', es: 'el pie', ex: 'Wir gehen zu Fuß zur Schule.' },

  // Basisverben & Basisadjektive
  { id: 'a0_sein', level: 'A0', type: 'Verb', de: 'sein', es: 'ser / estar', ex: 'Ich bin glücklich.' },
  { id: 'a0_haben', level: 'A0', type: 'Verb', de: 'haben', es: 'tener', ex: 'Ich habe einen Hund.' },
  { id: 'a0_gehen', level: 'A0', type: 'Verb', de: 'gehen', es: 'ir (a pie)', ex: 'Wir gehen in den Park.' },
  { id: 'a0_kommen', level: 'A0', type: 'Verb', de: 'kommen', es: 'venir', ex: 'Kommst du heute zu mir?' },
  { id: 'a0_essen', level: 'A0', type: 'Verb', de: 'essen', es: 'comer', ex: 'Wir essen Pizza.' },
  { id: 'a0_trinken', level: 'A0', type: 'Verb', de: 'trinken', es: 'beber', ex: 'Ich trinke Orangensaft.' },
  { id: 'a0_schlafen', level: 'A0', type: 'Verb', de: 'schlafen', es: 'dormir', ex: 'Die Katze schläft viel.' },
  { id: 'a0_spielen', level: 'A0', type: 'Verb', de: 'spielen', es: 'jugar / tocar (instrumento)', ex: 'Wir spielen Fußball.' },
  { id: 'a0_sehen', level: 'A0', type: 'Verb', de: 'sehen', es: 'ver', ex: 'Ich sehe einen Vogel.' },
  { id: 'a0_hoeren', level: 'A0', type: 'Verb', de: 'hören', es: 'oír / escuchar', ex: 'Ich höre gern Musik.' },
  { id: 'a0_machen', level: 'A0', type: 'Verb', de: 'machen', es: 'hacer', ex: 'Was machst du heute?' },
  { id: 'a0_moegen', level: 'A0', type: 'Verb', de: 'mögen', es: 'gustar', ex: 'Ich mag Tiere sehr.' },
  { id: 'a0_gross', level: 'A0', type: 'Adjektiv', de: 'groß', es: 'grande / alto', ex: 'Der Elefant ist sehr groß.' },
  { id: 'a0_klein', level: 'A0', type: 'Adjektiv', de: 'klein', es: 'pequeño / bajo', ex: 'Die Maus ist ganz klein.' },
  { id: 'a0_gut', level: 'A0', type: 'Adjektiv', de: 'gut', es: 'bueno / bien', ex: 'Das ist eine gute Idee!' },
  { id: 'a0_schoen', level: 'A0', type: 'Adjektiv', de: 'schön', es: 'bonito / hermoso', ex: 'Heute ist ein schöner Tag.' },
  { id: 'a0_neu', level: 'A0', type: 'Adjektiv', de: 'neu', es: 'nuevo', ex: 'Ich habe ein neues Fahrrad.' },
  { id: 'a0_alt', level: 'A0', type: 'Adjektiv', de: 'alt', es: 'viejo / mayor', ex: 'Wie alt bist du?' },
  { id: 'a0_warm', level: 'A0', type: 'Adjektiv', de: 'warm', es: 'caliente / cálido', ex: 'Die Suppe ist noch warm.' },
  { id: 'a0_kalt', level: 'A0', type: 'Adjektiv', de: 'kalt', es: 'frío', ex: 'Im Winter ist es kalt.' },

  // ==================== A0+ — BASIS (Übergang zu A1) ====================
  // Tage, Zeit & Jahreszeiten
  { id: 'a0p_montag', level: 'A0+', type: 'Nomen', de: 'der Montag', es: 'el lunes', ex: 'Am Montag beginnt die Schule.' },
  { id: 'a0p_dienstag', level: 'A0+', type: 'Nomen', de: 'der Dienstag', es: 'el martes', ex: 'Am Dienstag habe ich Musik.' },
  { id: 'a0p_mittwoch', level: 'A0+', type: 'Nomen', de: 'der Mittwoch', es: 'el miércoles', ex: 'Am Mittwoch spielen wir Tennis.' },
  { id: 'a0p_donnerstag', level: 'A0+', type: 'Nomen', de: 'der Donnerstag', es: 'el jueves', ex: 'Am Donnerstag lernen wir Deutsch.' },
  { id: 'a0p_freitag', level: 'A0+', type: 'Nomen', de: 'der Freitag', es: 'el viernes', ex: 'Am Freitag freue ich mich auf das Wochenende.' },
  { id: 'a0p_samstag', level: 'A0+', type: 'Nomen', de: 'der Samstag', es: 'el sábado', ex: 'Am Samstag schlafe ich lange.' },
  { id: 'a0p_sonntag', level: 'A0+', type: 'Nomen', de: 'der Sonntag', es: 'el domingo', ex: 'Am Sonntag machen wir einen Ausflug.' },
  { id: 'a0p_heute', level: 'A0+', type: 'Adverb / Otros', de: 'heute', es: 'hoy', ex: 'Heute scheint die Sonne.' },
  { id: 'a0p_morgen', level: 'A0+', type: 'Adverb / Otros', de: 'morgen', es: 'mañana', ex: 'Morgen schreiben wir einen Test.' },
  { id: 'a0p_gestern', level: 'A0+', type: 'Adverb / Otros', de: 'gestern', es: 'ayer', ex: 'Gestern waren wir im Kino.' },
  { id: 'a0p_fruehling', level: 'A0+', type: 'Nomen', de: 'der Frühling', es: 'la primavera', ex: 'Im Frühling blühen die Blumen.' },
  { id: 'a0p_sommer', level: 'A0+', type: 'Nomen', de: 'der Sommer', es: 'el verano', ex: 'Im Sommer schwimmen wir im Meer.' },
  { id: 'a0p_herbst', level: 'A0+', type: 'Nomen', de: 'der Herbst', es: 'el otoño', ex: 'Im Herbst fallen die Blätter.' },
  { id: 'a0p_winter', level: 'A0+', type: 'Nomen', de: 'der Winter', es: 'el invierno', ex: 'Im Winter fällt oft Schnee.' },

  // Wetter & Natur
  { id: 'a0p_sonne', level: 'A0+', type: 'Nomen', de: 'die Sonne', es: 'el sol', ex: 'Die Sonne ist sehr hell.' },
  { id: 'a0p_regen', level: 'A0+', type: 'Nomen', de: 'der Regen', es: 'la lluvia', ex: 'Bei Regen brauche ich einen Schirm.' },
  { id: 'a0p_schnee', level: 'A0+', type: 'Nomen', de: 'der Schnee', es: 'la nieve', ex: 'Die Kinder spielen im Schnee.' },
  { id: 'a0p_wind', level: 'A0+', type: 'Nomen', de: 'der Wind, -e', es: 'el viento', ex: 'Heute weht ein starker Wind.' },
  { id: 'a0p_wolke', level: 'A0+', type: 'Nomen', de: 'die Wolke, -n', es: 'la nube', ex: 'Am Himmel sind weiße Wolken.' },
  { id: 'a0p_baum', level: 'A0+', type: 'Nomen', de: 'der Baum, ¨-e', es: 'el árbol', ex: 'Der Baum im Garten ist sehr alt.' },
  { id: 'a0p_blume', level: 'A0+', type: 'Nomen', de: 'die Blume, -n', es: 'la flor', ex: 'Ich schenke dir eine Blume.' },
  { id: 'a0p_meer', level: 'A0+', type: 'Nomen', de: 'das Meer, -e', es: 'el mar', ex: 'Im Urlaub fahren wir ans Meer.' },
  { id: 'a0p_berg', level: 'A0+', type: 'Nomen', de: 'der Berg, -e', es: 'la montaña', ex: 'Wir wandern in den Bergen.' },
  { id: 'a0p_park', level: 'A0+', type: 'Nomen', de: 'der Park, -s', es: 'el parque', ex: 'Im Park gibt es viele Bäume.' },

  // Schule & Hobbys
  { id: 'a0p_schule', level: 'A0+', type: 'Nomen', de: 'die Schule, -n', es: 'el colegio / la escuela', ex: 'Meine Schule ist ganz nah.' },
  { id: 'a0p_lehrer', level: 'A0+', type: 'Nomen', de: 'der Lehrer, -', es: 'el profesor', ex: 'Unser Lehrer erklärt alles gut.' },
  { id: 'a0p_lehrerin', level: 'A0+', type: 'Nomen', de: 'die Lehrerin, -nen', es: 'la profesora', ex: 'Die Lehrerin hilft uns immer.' },
  { id: 'a0p_heft', level: 'A0+', type: 'Nomen', de: 'das Heft, -e', es: 'el cuaderno', ex: 'Schreib das Wort in dein Heft.' },
  { id: 'a0p_stift', level: 'A0+', type: 'Nomen', de: 'der Stift, -e', es: 'el lápiz / bolígrafo', ex: 'Hast du einen blauen Stift?' },
  { id: 'a0p_tasche', level: 'A0+', type: 'Nomen', de: 'die Tasche, -n', es: 'la mochila / bolsa', ex: 'Meine Bücher sind in der Tasche.' },
  { id: 'a0p_pause', level: 'A0+', type: 'Nomen', de: 'die Pause, -n', es: 'el recreo / la pausa', ex: 'In der Pause essen wir Obst.' },
  { id: 'a0p_musik', level: 'A0+', type: 'Nomen', de: 'die Musik', es: 'la música', ex: 'Ich höre jeden Tag Musik.' },
  { id: 'a0p_sport', level: 'A0+', type: 'Nomen', de: 'der Sport', es: 'el deporte', ex: 'Sport macht Spaß!' },
  { id: 'a0p_kunst', level: 'A0+', type: 'Nomen', de: 'die Kunst', es: 'el arte / plástica', ex: 'In Kunst malen wir Bilder.' },

  // Kleidung & Transport
  { id: 'a0p_hose', level: 'A0+', type: 'Nomen', de: 'die Hose, -n', es: 'el pantalón', ex: 'Ich trage eine blaue Hose.' },
  { id: 'a0p_kleid', level: 'A0+', type: 'Nomen', de: 'das Kleid, -er', es: 'el vestido', ex: 'Das Kleid ist sehr hübsch.' },
  { id: 'a0p_pullover', level: 'A0+', type: 'Nomen', de: 'der Pullover, -', es: 'el jersey / suéter', ex: 'Zieh einen warmen Pullover an.' },
  { id: 'a0p_jacke', level: 'A0+', type: 'Nomen', de: 'die Jacke, -n', es: 'la chaqueta', ex: 'Wo ist meine Jacke?' },
  { id: 'a0p_schuh', level: 'A0+', type: 'Nomen', de: 'der Schuh, -e', es: 'el zapato', ex: 'Meine Schuhe sind neu.' },
  { id: 'a0p_muetze', level: 'A0+', type: 'Nomen', de: 'die Mütze, -n', es: 'el gorro', ex: 'Im Winter trage ich eine Mütze.' },
  { id: 'a0p_brille', level: 'A0+', type: 'Nomen', de: 'die Brille, -n', es: 'las gafas', ex: 'Sie trägt eine rote Brille.' },
  { id: 'a0p_fahrrad', level: 'A0+', type: 'Nomen', de: 'das Fahrrad, ¨-er', es: 'la bicicleta', ex: 'Ich fahre gern Fahrrad.' },
  { id: 'a0p_bus', level: 'A0+', type: 'Nomen', de: 'der Bus, -se', es: 'el autobús', ex: 'Der Bus kommt um acht.' },
  { id: 'a0p_zug', level: 'A0+', type: 'Nomen', de: 'der Zug, ¨-e', es: 'el tren', ex: 'Wir fahren mit dem Zug nach Berlin.' },

  // Gefühle & Adjektive
  { id: 'a0p_gluecklich', level: 'A0+', type: 'Adjektiv', de: 'glücklich', es: 'feliz / contento', ex: 'Ich bin heute sehr glücklich.' },
  { id: 'a0p_traurig', level: 'A0+', type: 'Adjektiv', de: 'traurig', es: 'triste', ex: 'Warum bist du traurig?' },
  { id: 'a0p_muede', level: 'A0+', type: 'Adjektiv', de: 'müde', es: 'cansado', ex: 'Nach dem Sport bin ich müde.' },
  { id: 'a0p_lustig', level: 'A0+', type: 'Adjektiv', de: 'lustig', es: 'divertido / gracioso', ex: 'Der Film ist wirklich lustig!' },
  { id: 'a0p_nett', level: 'A0+', type: 'Adjektiv', de: 'nett', es: 'simpático / amable', ex: 'Meine neue Mitschülerin ist sehr nett.' },
  { id: 'a0p_laut', level: 'A0+', type: 'Adjektiv', de: 'laut', es: 'ruidoso / alto (volumen)', ex: 'Die Musik ist zu laut.' },
  { id: 'a0p_leise', level: 'A0+', type: 'Adjektiv', de: 'leise', es: 'silencioso / bajito', ex: 'Bitte sei leise in der Bibliothek.' },
  { id: 'a0p_leicht', level: 'A0+', type: 'Adjektiv', de: 'leicht', es: 'fácil / ligero', ex: 'Diese Aufgabe ist ganz leicht!' },
  { id: 'a0p_schwer', level: 'A0+', type: 'Adjektiv', de: 'schwer', es: 'difícil / pesado', ex: 'Der Rucksack ist sehr schwer.' },
  { id: 'a0p_schnell', level: 'A0+', type: 'Adjektiv', de: 'schnell', es: 'rápido', ex: 'Der Zug ist sehr schnell.' },
  { id: 'a0p_langsam', level: 'A0+', type: 'Adjektiv', de: 'langsam', es: 'lento', ex: 'Die Schildkröte geht langsam.' },
  { id: 'a0p_hungrig', level: 'A0+', type: 'Adjektiv', de: 'hungrig', es: 'hambriento', ex: 'Ich bin hungrig, gibt es Essen?' },
  { id: 'a0p_durstig', level: 'A0+', type: 'Adjektiv', de: 'durstig', es: 'sediento', ex: 'Nach dem Laufen bin ich durstig.' },
  { id: 'a0p_gesund', level: 'A0+', type: 'Adjektiv', de: 'gesund', es: 'sano / saludable', ex: 'Obst und Gemüse sind gesund.' },
  { id: 'a0p_krank', level: 'A0+', type: 'Adjektiv', de: 'krank', es: 'enfermo', ex: 'Heute bin ich leider krank.' },
  { id: 'a0p_sauber', level: 'A0+', type: 'Adjektiv', de: 'sauber', es: 'limpio', ex: 'Mein Zimmer ist jetzt sauber.' },
  { id: 'a0p_lang', level: 'A0+', type: 'Adjektiv', de: 'lang', es: 'largo', ex: 'Der Weg ist nicht lang.' },
  { id: 'a0p_kurz', level: 'A0+', type: 'Adjektiv', de: 'kurz', es: 'corto', ex: 'Die Pause ist zu kurz.' },

  // Alltagsverben
  { id: 'a0p_lernen', level: 'A0+', type: 'Verb', de: 'lernen', es: 'aprender / estudiar', ex: 'Ich lerne jeden Tag ein bisschen Deutsch.' },
  { id: 'a0p_lesen', level: 'A0+', type: 'Verb', de: 'lesen', es: 'leer', ex: 'Abends lese ich gern.' },
  { id: 'a0p_schreiben', level: 'A0+', type: 'Verb', de: 'schreiben', es: 'escribir', ex: 'Ich schreibe eine Nachricht.' },
  { id: 'a0p_sprechen', level: 'A0+', type: 'Verb', de: 'sprechen', es: 'hablar', ex: 'Ich spreche Spanisch und ein wenig Deutsch.' },
  { id: 'a0p_fragen', level: 'A0+', type: 'Verb', de: 'fragen', es: 'preguntar', ex: 'Darf ich etwas fragen?' },
  { id: 'a0p_antworten', level: 'A0+', type: 'Verb', de: 'antworten', es: 'responder / contestar', ex: 'Sie antwortet schnell.' },
  { id: 'a0p_singen', level: 'A0+', type: 'Verb', de: 'singen', es: 'cantar', ex: 'Wir singen ein Lied.' },
  { id: 'a0p_tanzen', level: 'A0+', type: 'Verb', de: 'tanzen', es: 'bailar', ex: 'Sie tanzt sehr gern.' },
  { id: 'a0p_laufen', level: 'A0+', type: 'Verb', de: 'laufen', es: 'correr / caminar', ex: 'Ich laufe schnell.' },
  { id: 'a0p_schwimmen', level: 'A0+', type: 'Verb', de: 'schwimmen', es: 'nadar', ex: 'Kannst du gut schwimmen?' },
  { id: 'a0p_fahren', level: 'A0+', type: 'Verb', de: 'fahren', es: 'ir (en vehículo) / conducir', ex: 'Wir fahren mit dem Fahrrad.' },
  { id: 'a0p_kaufen', level: 'A0+', type: 'Verb', de: 'kaufen', es: 'comprar', ex: 'Wir kaufen frisches Brot.' },
  { id: 'a0p_helfen', level: 'A0+', type: 'Verb', de: 'helfen', es: 'ayudar', ex: 'Kannst du mir bitte helfen?' },
  { id: 'a0p_suchen', level: 'A0+', type: 'Verb', de: 'suchen', es: 'buscar', ex: 'Ich suche meinen Stift.' },
  { id: 'a0p_finden', level: 'A0+', type: 'Verb', de: 'finden', es: 'encontrar', ex: 'Ich finde das Buch toll!' },
  { id: 'a0p_wohnen', level: 'A0+', type: 'Verb', de: 'wohnen', es: 'vivir / residir', ex: 'Wir wohnen in Spanien.' },
  { id: 'a0p_malen', level: 'A0+', type: 'Verb', de: 'malen', es: 'pintar / dibujar', ex: 'Ich male ein buntes Bild.' },
  { id: 'a0p_warten', level: 'A0+', type: 'Verb', de: 'warten', es: 'esperar', ex: 'Ich warte auf den Bus.' },

  // Nützliche Sätze & Fragen
  { id: 'a0p_wie_heisst_du', level: 'A0+', type: 'Ausdruck', de: 'Wie heißt du?', es: '¿Cómo te llamas?', ex: 'Hallo! Wie heißt du?' },
  { id: 'a0p_wie_geht_es_dir', level: 'A0+', type: 'Ausdruck', de: 'Wie geht es dir?', es: '¿Cómo estás?', ex: 'Wie geht es dir? — Mir geht es gut, danke!' },
  { id: 'a0p_woher_kommst_du', level: 'A0+', type: 'Ausdruck', de: 'Woher kommst du?', es: '¿De dónde eres?', ex: 'Woher kommst du? — Ich komme aus Spanien.' },
  { id: 'a0p_ich_verstehe_nicht', level: 'A0+', type: 'Ausdruck', de: 'Ich verstehe nicht.', es: 'No entiendo.', ex: 'Entschuldigung, ich verstehe nicht.' },
  { id: 'a0p_noch_einmal', level: 'A0+', type: 'Ausdruck', de: 'Noch einmal, bitte!', es: '¡Otra vez, por favor!', ex: 'Kannst du das noch einmal sagen, bitte?' },
  { id: 'a0p_alles_klar', level: 'A0+', type: 'Ausdruck', de: 'Alles klar!', es: '¡Todo claro! / ¡Entendido!', ex: 'Treffen wir uns um fünf? — Alles klar!' }
];

if (typeof WORDS !== 'undefined' && Array.isArray(WORDS)) {
  WORDS.unshift(...STARTER_WORDS);
}
