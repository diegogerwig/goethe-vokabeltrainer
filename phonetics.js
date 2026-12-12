/* ==========================================================================
   German IPA (AFI) Phonetic Transcription Engine
   Converts German words & short phrases into readable IPA: [ˈfɛʁtɪç]
   ========================================================================== */

const IPA_EXCEPTIONS = {
  'der': 'deːɐ̯',
  'die': 'diː',
  'das': 'das',
  'ein': 'aɪ̯n',
  'eine': 'ˈaɪ̯nə',
  'und': 'ʊnt',
  'oder': 'ˈoːdɐ',
  'ich': 'ɪç',
  'du': 'duː',
  'er': 'eːɐ̯',
  'sie': 'ziː',
  'es': 'ɛs',
  'wir': 'viːɐ̯',
  'ihr': 'iːɐ̯',
  'nicht': 'nɪçt',
  'ja': 'jaː',
  'nein': 'naɪ̯n',
  'bitte': 'ˈbɪtə',
  'danke': 'ˈdaŋkə',
  'hallo': 'haˈloː',
  'tschüss': 't͡ʃʏs',
  'computer': 'kɔmˈpjuːtɐ',
  'orange': 'oˈʁɑ̃ːʒə',
  'restaurant': 'ʁɛstoˈʁɑ̃ː',
  't-shirt': 'ˈtiːʃœːɐ̯t',
  'baby': 'ˈbeːbi',
  'pizza': 'ˈpɪt͡sa',
  'taxi': 'ˈtaksi',
  'radio': 'ˈʁaːdio',
  'kino': 'ˈkiːno',
  'job': 'dʒɔp',
  'cd': 't͡seːˈdeː',
  'e-mail': 'ˈiːmeːl',
  'handy': 'ˈhɛndi',
  'bus': 'bʊs',
  'hotel': 'hoˈtɛl',
  'chef': 'ʃɛf',
  'garage': 'ɡaˈʁaːʒə',
  'chance': 'ˈʃɑ̃ːsə',
  'büro': 'byˈʁoː',
  'pullover': 'pʊˈloːvɐ',
  'jeans': 'dʒiːns',
  'hobby': 'ˈhɔbi',
  'party': 'ˈpaːɐ̯ti',
  'sport': 'ʃpɔʁt',
  'physik': 'fyˈziːk',
  'chemie': 'çeˈmiː',
  'musik': 'muˈziːk',
  'familie': 'faˈmiːli̯ə',
  'telefon': 'teleˈfoːn',
  'supermarkt': 'ˈzuːpɐmaʁkt',
  'museum': 'muˈzeːʊm',
  'bibliothek': 'biblioˈteːk',
  'foto': 'ˈfoːto',
  'auto': 'ˈaʊ̯to',
  'sofa': 'ˈzoːfa',
  'mama': 'ˈmama',
  'papa': 'ˈpapa',
  'oma': 'ˈoːma',
  'opa': 'ˈoːpa',
  'pizza': 'ˈpɪt͡sa',
  'banane': 'baˈnaːnə',
  'tomate': 'toˈmaːtə',
  'schokolade': 'ʃokoˈlaːdə',
  'kaffee': 'ˈkafe',
  'tee': 'teː',
  'sechs': 'zɛks',
  'sieben': 'ˈziːbən',
  'acht': 'axt',
  'neun': 'nɔʏ̯n',
  'zehn': 't͡seːn',
  'zwölf': 't͡svœlf',
  'zwanzig': 'ˈt͡svant͡sɪç',
  'vogel': 'ˈfoːɡəl',
  'vater': 'ˈfaːtɐ',
  'viel': 'fiːl',
  'vier': 'fiːɐ̯',
  'von': 'fɔn',
  'vor': 'foːɐ̯',
  'voll': 'fɔl',
  'vase': 'ˈvaːzə',
  'video': 'ˈviːdeo',
  'villa': 'ˈvɪla',
  'visum': 'ˈviːzʊm',
  'stadt': 'ʃtat',
  'straße': 'ˈʃtʁaːsə',
  'schule': 'ˈʃuːlə',
  'schüler': 'ˈʃyːlɐ',
  'schülerin': 'ˈʃyːləʁɪn',
  'sprache': 'ˈʃpʁaːxə',
  'sprechen': 'ˈʃpʁɛçən',
  'spät': 'ʃpɛːt',
  'spaß': 'ʃpaːs',
  'spielen': 'ˈʃpiːlən',
  'stehen': 'ˈʃteːən',
  'verstehen': 'fɛɐ̯ˈʃteːən',
  'aufstehen': 'ˈaʊ̯fʃteːən',
  'buch': 'buːx',
  'kuchen': 'ˈkuːxən',
  'suchen': 'ˈzuːxən',
  'besuchen': 'bəˈzuːxən',
  'fuß': 'fuːs',
  'groß': 'ɡʁoːs',
  'süß': 'zyːs',
  'heiß': 'haɪ̯s',
  'weiß': 'vaɪ̯s',
  'gut': 'ɡuːt',
  'rot': 'ʁoːt',
  'blau': 'blaʊ̯',
  'grün': 'ɡʁyːn',
  'gelb': 'ɡɛlp',
  'neu': 'nɔʏ̯',
  'schön': 'ʃøːn',
  'kühl': 'kyːl',
  'müde': 'ˈmyːdə',
  'früh': 'fʁyː',
  'frühling': 'ˈfʁyːlɪŋ',
  'frühstück': 'ˈfʁyːʃtʏk',
  'frühstücken': 'ˈfʁyːʃtʏkən',
  'tag': 'taːk',
  'zug': 't͡suːk',
  'weg': 'veːk',
  'flugzeug': 'ˈfluːkt͡sɔʏ̯k',
  'flughafen': 'ˈfluːkhaːfən',
  'bahnhof': 'ˈbaːnhoːf',
  'fahrrad': 'ˈfaːɐ̯ʁaːt',
  'fahren': 'ˈfaːʁən',
  'jahr': 'jaːɐ̯',
  'uhr': 'uːɐ̯',
  'ohr': 'oːɐ̯',
  'tür': 'tyːɐ̯',
  'bär': 'bɛːɐ̯',
  'meer': 'meːɐ̯',
  'sehr': 'zeːɐ̯',
  'mehr': 'meːɐ̯',
  'lehrer': 'ˈleːʁɐ',
  'lehrerin': 'ˈleːʁəʁɪn',
  'erzählen': 'ɛɐ̯ˈt͡sɛːlən',
  'erklären': 'ɛɐ̯ˈklɛːʁən',
  'vergessen': 'fɛɐ̯ˈɡɛsən',
  'verlieren': 'fɛɐ̯ˈliːʁən',
  'gewinnen': 'ɡəˈvɪnən',
  'entschuldigung': 'ɛntˈʃʊldɪɡʊŋ',
  'geburtstag': 'ɡəˈbuːɐ̯t͡staːk',
  'wochenende': 'ˈvɔxənʔɛndə',
  'krankenhaus': 'ˈkʁaŋkənhaʊ̯s',
  'schwimmen': 'ˈʃvɪmən',
  'schwimmbad': 'ˈʃvɪmbaːt',
  'schreiben': 'ˈʃʁaɪ̯bən',
  'schlafen': 'ˈʃlaːfən',
  'schließen': 'ˈʃliːsən',
  'schnee': 'ʃneː',
  'schnell': 'ʃnɛl',
  'schwer': 'ʃveːɐ̯',
  'schwester': 'ˈʃvɛstɐ',
  'schwarz': 'ʃvaʁt͡s',
  'schweigen': 'ˈʃvaɪ̯ɡən',
  'deutsch': 'dɔʏ̯t͡ʃ',
  'deutschland': 'ˈdɔʏ̯t͡ʃlant',
  'spanisch': 'ˈʃpaːnɪʃ',
  'englisch': 'ˈɛŋlɪʃ'
};

const IPA_VOWELS = 'aeiouäöüy';

function isGermanVowel(ch) {
  return !!ch && IPA_VOWELS.indexOf(ch) !== -1;
}

function transcribeGermanWord(rawWord) {
  const clean = rawWord.replace(/^[¡!¿?.,;:„“"']+|[¡!¿?.,;:„“"']+$/g, '');
  if (!clean) return '';
  const w = clean.toLowerCase();

  if (IPA_EXCEPTIONS[w]) return IPA_EXCEPTIONS[w];

  // Handle hyphenated words (e.g. S-Bahn, E-Mail)
  if (w.includes('-')) {
    return w.split('-').map(part => transcribeGermanWord(part)).filter(Boolean).join('');
  }

  let out = '';
  let i = 0;
  const n = w.length;

  while (i < n) {
    const rest = w.slice(i);
    const ch = w[i];
    const prev = i > 0 ? w[i - 1] : '';
    const next = i + 1 < n ? w[i + 1] : '';
    const next2 = i + 2 < n ? w[i + 2] : '';

    // Multi-char sequences (longest first)
    if (rest.startsWith('tsch')) { out += 't͡ʃ'; i += 4; continue; }
    if (rest.startsWith('sch'))  { out += 'ʃ'; i += 3; continue; }
    if (rest.startsWith('chs') && (i + 3 === n || !isGermanVowel(w[i + 3]))) { out += 'ks'; i += 3; continue; }
    if (rest.startsWith('tion') && i + 4 >= n - 2) { out += 't͡si̯oːn'; i += 4; continue; }

    // Word-final -ig -> ɪç
    if (rest === 'ig' && i > 0) { out += 'ɪç'; i += 2; continue; }
    // Word-final -er -> ɐ (when unstressed, word length > 3)
    if (rest === 'er' && i >= 2) { out += 'ɐ'; i += 2; continue; }
    // Word-final -en -> ən
    if (rest === 'en' && i >= 2) { out += 'ən'; i += 2; continue; }
    // Word-final -el -> əl
    if (rest === 'el' && i >= 2) { out += 'əl'; i += 2; continue; }
    // Word-final -e -> ə
    if (rest === 'e' && i >= 2) { out += 'ə'; i += 1; continue; }

    // Consonant digraphs
    if (rest.startsWith('ch')) {
      const back = (prev === 'a' || prev === 'o' || prev === 'u') || (i >= 2 && w.slice(i - 2, i) === 'au');
      out += back ? 'x' : 'ç';
      i += 2;
      continue;
    }
    if (rest.startsWith('ck')) { out += 'k'; i += 2; continue; }
    if (rest.startsWith('tz')) { out += 't͡s'; i += 2; continue; }
    if (rest.startsWith('pf')) { out += 'p͡f'; i += 2; continue; }
    if (rest.startsWith('qu')) { out += 'kv'; i += 2; continue; }
    if (rest.startsWith('ng')) { out += 'ŋ'; i += 2; continue; }
    if (rest.startsWith('nk')) { out += 'ŋk'; i += 2; continue; }
    if (rest.startsWith('ph')) { out += 'f'; i += 2; continue; }
    if (rest.startsWith('th')) { out += 't'; i += 2; continue; }
    if (rest.startsWith('dt')) { out += 't'; i += 2; continue; }
    if (rest.startsWith('ss')) { out += 's'; i += 2; continue; }

    // Initial sp- / st- -> ʃp / ʃt
    if (i === 0 && (rest.startsWith('sp') || rest.startsWith('st'))) {
      out += 'ʃ' + next;
      i += 2;
      continue;
    }

    // Diphthongs & long vowel digraphs
    if (rest.startsWith('ei') || rest.startsWith('ai') || rest.startsWith('ey') || rest.startsWith('ay')) {
      out += 'aɪ̯'; i += 2; continue;
    }
    if (rest.startsWith('eu') || rest.startsWith('äu')) {
      out += 'ɔʏ̯'; i += 2; continue;
    }
    if (rest.startsWith('au')) {
      out += 'aʊ̯'; i += 2; continue;
    }
    if (rest.startsWith('ie')) {
      out += 'iː'; i += 2; continue;
    }
    if (rest.startsWith('aa')) { out += 'aː'; i += 2; continue; }
    if (rest.startsWith('ee')) { out += 'eː'; i += 2; continue; }
    if (rest.startsWith('oo')) { out += 'oː'; i += 2; continue; }

    // Single vowels (determine long vs short)
    if (isGermanVowel(ch)) {
      const hasSilentH = (next === 'h' && (!next2 || !isGermanVowel(next2)));
      // Count following consonants
      let cCount = 0;
      let k = i + 1;
      while (k < n && !isGermanVowel(w[k])) { cCount++; k++; }
      const isDoubleOrCluster = cCount >= 2 && !(next === 'c' && next2 === 'h') && !(next === 's' && next2 === 'c');
      const isOpen = hasSilentH || (cCount === 1 && k < n && isGermanVowel(w[k])) || (cCount === 0 && i === n - 1);
      const isLong = hasSilentH || (isOpen && !isDoubleOrCluster);

      if (ch === 'a') out += isLong ? 'aː' : 'a';
      else if (ch === 'e') out += isLong ? 'eː' : 'ɛ';
      else if (ch === 'i') out += isLong ? 'iː' : 'ɪ';
      else if (ch === 'o') out += isLong ? 'oː' : 'ɔ';
      else if (ch === 'u') out += isLong ? 'uː' : 'ʊ';
      else if (ch === 'ä') out += isLong ? 'ɛː' : 'ɛ';
      else if (ch === 'ö') out += isLong ? 'øː' : 'œ';
      else if (ch === 'ü' || ch === 'y') out += isLong ? 'yː' : 'ʏ';

      i += hasSilentH ? 2 : 1;
      continue;
    }

    // Double identical consonants (ll, mm, nn, tt, pp, ff, rr, dd, bb, gg) -> single sound
    if (ch === next && /[bcdfghklmnprstz]/.test(ch)) {
      i += 1;
      continue;
    }

    // Single consonants
    if (ch === 'ß') { out += 's'; i++; continue; }
    if (ch === 'z') { out += 't͡s'; i++; continue; }
    if (ch === 'w') { out += 'v'; i++; continue; }
    if (ch === 'v') { out += 'f'; i++; continue; }
    if (ch === 'j') { out += 'j'; i++; continue; }
    if (ch === 'x') { out += 'ks'; i++; continue; }
    if (ch === 'c') { out += (next === 'e' || next === 'i' || next === 'ä') ? 't͡s' : 'k'; i++; continue; }
    if (ch === 'h') {
      // h is pronounced only before a vowel at syllable onset
      if (isGermanVowel(next) && (i === 0 || !isGermanVowel(prev))) out += 'h';
      i++;
      continue;
    }
    if (ch === 's') {
      // s before vowel at start or after vowel/l/m/n/r -> z
      const voiced = isGermanVowel(next) && (i === 0 || isGermanVowel(prev) || 'lmnr'.includes(prev));
      out += voiced ? 'z' : 's';
      i++;
      continue;
    }
    if (ch === 'r') {
      out += isGermanVowel(next) ? 'ʁ' : 'ɐ̯';
      i++;
      continue;
    }
    if (ch === 'g') {
      out += (i === n - 1) ? 'k' : 'ɡ';
      i++;
      continue;
    }
    if (ch === 'b') {
      out += (i === n - 1) ? 'p' : 'b';
      i++;
      continue;
    }
    if (ch === 'd') {
      out += (i === n - 1) ? 't' : 'd';
      i++;
      continue;
    }

    // Default consonant (f, k, l, m, n, p, t)
    if (/[fklmnpt]/.test(ch)) out += ch;
    i++;
  }

  return out;
}

function getGermanIPA(rawDe) {
  if (!rawDe) return '';
  // Remove plural markers and parenthetical grammar notes: "der Apfel, ¨-" -> "der Apfel"
  let cleaned = String(rawDe)
    .replace(/\([^)]*\)/g, '')
    .replace(/,\s*[¨\-a-zA-Z]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return '';

  // Handle slash alternatives like "billig / günstig" or "der/die Jugendliche"
  if (cleaned.includes(' / ')) {
    const parts = cleaned.split(' / ').map(p => getGermanIPA(p).replace(/^\[|\]$/g, '')).filter(Boolean);
    return parts.length ? `[${parts.join(' / ')}]` : '';
  }

  const tokens = cleaned.split(' ').filter(Boolean);
  const ipaTokens = tokens.map(tok => {
    if (tok.includes('/') && !tok.includes(' ')) {
      return tok.split('/').map(t => transcribeGermanWord(t)).filter(Boolean).join('/');
    }
    return transcribeGermanWord(tok);
  }).filter(Boolean);

  return ipaTokens.length ? `[${ipaTokens.join(' ')}]` : '';
}
