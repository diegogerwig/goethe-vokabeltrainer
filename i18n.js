/* ==========================================================================
   Internationalization (DE default | ES) — UI text + hover tooltips
   ========================================================================== */

const LANG_KEY = 'goethe_vokabeltrainer_lang_v1';

const I18N = {
  de: {
    pageTitle: 'Goethe-Zertifikat Vokabeltrainer',
    h1: 'Goethe-Zertifikat Vokabeltrainer',
    langSwitchTitle: 'Sprache der Oberfläche wechseln (Deutsch / Spanisch)',

    // Sync bar
    syncLoading: 'Synchronisierung wird geladen...',
    syncLocalIdle: 'Lokaler Modus in diesem Browser · Konfiguriere die <strong>Cloud-Synchronisierung</strong>, um geräteübergreifend zu synchronisieren.',
    syncReadyLogin: 'Cloud-Synchronisierung bereit · Klicke einmal auf <strong>Anmelden</strong> für automatische Synchronisierung.',
    syncActive: 'Automatische Synchronisierung aktiv (<strong>{email}</strong>) · {time}',
    syncSaved: 'Automatische Synchronisierung aktiv (<strong>{email}</strong>) · Gespeichert {time}',
    syncing: 'Cloud wird synchronisiert (<strong>{email}</strong>)...',
    syncErrorNet: 'Nicht synchronisiert ({msg}) · Lokal gespeichert.',
    syncPending: 'Synchronisierung ausstehend (lokal gespeichert) · Erneuter Versuch...',
    syncSdkError: 'Cloud-Dienst konnte nicht geladen werden (offline?). Lokal weiter gespeichert.',
    btnOpenWeb: '🌐 Webversion öffnen',
    btnOpenWebTitle: 'Die gehostete Webversion im Browser öffnen',
    btnLogin: 'Anmelden',
    btnLoginTitle: 'Mit deinem Konto anmelden, um den Fortschritt zu synchronisieren',
    btnLogout: 'Abmelden',
    btnLogoutTitle: 'Von diesem Gerät abmelden',
    btnConfig: '⚙️ Cloud einrichten',
    btnConfigTitle: 'Cloud-Verbindungsdaten eintragen',
    masterSelectTitle: 'Master-Ansicht: eigene Statistiken oder die eines anderen Profils anzeigen',
    masterOwnProfile: '👤 {name} · {level}',
    masterOtherProfile: '👁️ {name} · {level}',
    masterViewingBanner: '👁️ Nur Ansicht: Statistiken von <strong>{name}</strong> (schreibgeschützt)',
    masterBackBtn: '← Zurück zu meinem Profil',

    // Controls
    lblLevel: 'Niveau:',
    lvlAll: 'Stufenweise',
    lvlAllTrack: 'Stufenweise ({start}→)',
    lvlAllTitle: 'Beginnt bei {start} und schaltet das nächste Niveau automatisch frei, sobald du Fortschritte machst',
    poolCountProg: '{unlocked} · {n} Wörter',
    poolCountProgTitle: 'Aktuell freigeschaltete Niveaus im Stufenmodus ({unlocked}) — insgesamt {n} Wörter',
    lvlA0Title: 'Start-Niveau (sehr einfach): erste Wörter für den Einstieg und zum Selbstvertrauen aufbauen',
    lvlA0pTitle: 'Basis-Niveau (leicht): Alltagswörter als Brücke zu Goethe A1',
    lvlA1Title: 'Nur Wortschatz auf Niveau Goethe A1 üben',
    lvlA2Title: 'Nur Wortschatz auf Niveau Goethe A2 üben',
    lvlB1Title: 'Nur Wortschatz auf Niveau Goethe B1 üben',
    lvlHard: 'Nur Fehler',
    lvlHardTitle: 'Nur Wörter üben, die du schon einmal falsch beantwortet hast',

    lblMode: 'Modus:',
    modeMc: 'Test (4 Optionen)',
    modeMcTitle: 'Multiple-Choice-Test mit 4 Antwortmöglichkeiten',
    modeType: 'Schreiben',
    modeTypeTitle: 'Übersetzung selbst eintippen',
    modeFlash: 'Karteikarten',
    modeFlashTitle: 'Selbstbewertung mit klassischen Karteikarten',
    modeVerbs: 'Verben (Zeiten)',
    modeVerbsTitle: 'Konjugation und Zeitformen üben (Präsens, Perfekt, Präteritum, Konjunktiv II, Imperativ)',
    lblTense: 'Zeitform:',
    tenseAll: 'Alle Zeiten',
    tensePr: 'Präsens',
    tensePf: 'Perfekt',
    tensePt: 'Präteritum',
    tenseK2: 'Konjunktiv II',
    tenseImp: 'Imperativ',
    verbInputMc: '4 Optionen',
    verbInputType: 'Schreiben',
    verbPoolCount: '{n} Verben',
    verbTypePlaceholder: 'Konjugierte Verbform eingeben (bei Perfekt z. B. "habe ... gesprochen")...',
    verbWrongTyped: 'Richtig: <strong>{right}</strong> · Deine Antwort: <span class="wrong-choice">{typed}</span>.',
    verbWrongChoice: 'Richtig: <strong>{right}</strong> · Gewählt: <span class="wrong-choice">{chosen}</span>.',

    lblType: 'Wortart:',
    typeAll: 'Alle',
    typeNomen: 'Nomen',
    typeVerb: 'Verben',
    typeAdjektiv: 'Adjektive',
    typeAdverb: 'Adverbien / Andere',
    typeAusdruck: 'Ausdrücke',
    poolCount: '{n} Wörter',
    poolCountTitle: 'Anzahl der Wörter im aktuell gewählten Filter',

    lblDir: 'Richtung:',
    dirDeEs: 'DE → ES',
    dirDeEsTitle: 'Deutsch angezeigt, Spanisch gefragt',
    dirEsDe: 'ES → DE',
    dirEsDeTitle: 'Spanisch angezeigt, Deutsch gefragt',
    dirMix: 'Gemischt',
    dirMixTitle: 'Zufälliger Wechsel zwischen DE → ES und ES → DE',

    smartRepeatLabel: 'Fehler priorisieren (intelligente Wiederholung)',
    smartRepeatTitle: 'Wiederholt häufiger die Wörter, bei denen du Fehler machst oder unsicher bist',
    btnNewSession: 'Neue Sitzung',
    btnNewSessionTitle: 'Speichert die aktuelle Sitzung im Verlauf und startet eine neue Sitzung',

    // Scoreboard
    scoreLevel: 'Niveau {lvl}',
    scoreGlobal: 'Sitzung gesamt',
    scoreBoxTitle: 'Sitzung: richtige Antworten heute · Geübt: mindestens 1× gesehen · Beherrscht: Box ≥ {box} (2× richtig in Folge)',
    scoreGlobalTitle: 'Gesamtergebnis und aktuelle Serie dieser Sitzung',
    scoreSub: 'Sitzung: {ok}/{tot} · Geübt: {seen} · Beherrscht: {mastered}/{total}',
    scoreGlobalSub: '{ok}/{tot} Treffer · Serie: {streak}',
    estPrefix: 'Orientierungsdiagnose:',
    estA1Prog: 'A1 im Aufbau',
    estA1Done: 'A1 gefestigt · A2 im Aufbau',
    estA2Done: 'A2 gefestigt · B1 im Aufbau',
    estB1Done: 'B1 sicher (bereit für Goethe B1)',
    estNote: 'Basierend auf {n} Antworten dieser Sitzung',

    // Card
    boxBadge: 'Box {box}/5',
    boxBadgeTitle: 'Leitner-Lernbox (ab Box 3/5 gilt ein Wort als beherrscht)',
    dueBadge: 'Prioritäts-Wiederholung',
    dueBadgeTitle: 'Dieses Wort wurde zuvor falsch beantwortet und wird gezielt wiederholt',
    cardNew: 'Neues Wort',
    cardHistory: '{seen}× geübt · {ok}✓ / {wrong}✗',
    dirLabelDeEs: 'Deutsch → Spanisch',
    dirLabelEsDe: 'Spanisch → Deutsch',
    btnSpeak: '🔊 Aussprechen',
    btnSpeakTitle: 'Deutsche Aussprache anhören (Taste R)',
    ipaTitle: 'IPA-Lautschrift (Aussprachehilfe)',
    btnHint: '💡 Hinweis (H)',
    btnHintTitle: 'Beispielsatz / Verwendung anzeigen (Taste H)',
    typePlaceholderDeEs: 'Spanische Bedeutung eingeben und Enter drücken...',
    typePlaceholderEsDe: 'Deutsches Wort eingeben und Enter drücken...',
    btnCheck: 'Prüfen',
    btnReveal: 'Antwort zeigen (Leertaste)',
    btnFail: '✗ Falsch (bald wiederholen) [1]',
    btnHard: '~ Unsicher (üben) [2]',
    btnGood: '✓ Richtig [3]',
    btnNext: 'Weiter → (Enter)',
    shortcutsHtml: 'Tastenkürzel: <kbd>1</kbd>–<kbd>4</kbd> antworten · <kbd>Enter</kbd> weiter · <kbd>H</kbd> Hinweis · <kbd>R</kbd> aussprechen',

    // Feedback & explanations
    fbCorrectPrefix: '✓ Richtig! — ',
    fbWrongPrefix: '✗ Falsch — ',
    fbExample: 'Beispiel / Verwendung: {ex}',
    errChoseDeEs: 'Richtig: <strong>{rightDe}</strong> ({rightEs}) · Nicht verwechseln mit <span class="wrong-choice">{wrongDe}</span> ({wrongEs}).',
    errChoseEsDe: 'Richtig: <strong>{rightDe}</strong> ({rightEs}) · Nicht verwechseln mit <span class="wrong-choice">{wrongDe}</span> ({wrongEs}).',
    errBlank: 'Leer gelassen. Die richtige Antwort ist <strong>{expected}</strong>.',
    errTyped: 'Du hast <span class="wrong-choice">«{typed}»</span> statt <strong>{expected}</strong> geschrieben.{tip}',
    tipArticle: ' Achte auf den Artikel: es heißt <strong>{exp}</strong>, nicht {usr}.',
    tipUmlaut: ' Prüfe Umlaute / ß (ä, ö, ü, ß).',
    chipMasc: 'Maskulin (der)',
    chipPluralOnly: 'Nur Plural (die)',
    chipFem: 'Feminin (die)',
    chipNeut: 'Neutrum (das)',
    chipNoun: 'Nomen',
    chipPlural: 'Plural: {pl}',
    chipRefl: 'Reflexives Verb (sich)',
    chipSep: 'Trennbares Verb',
    chipVerb: 'Verb',
    errBoxDrop: 'Zurück in <strong>Box 1</strong> — kommt in wenigen Zügen wieder.',

    // Temporal stats
    h2Stats: 'Zeitlicher Verlauf & Lernzeit',
    statTotalTime: 'Gesamtzeit',
    statTodaySession: 'Heute: {today} · Sitzung: {session}',
    statTimeByLevel: 'Zeit pro Niveau',
    statConsistency: 'Konstanz',
    daySingular: 'Tag',
    dayPlural: 'Tage',
    statDayStreak: 'Aktuelle Serie: {n} {unit}',
    statHistAcc: 'Historische Genauigkeit',
    statHistTotal: '{ok}/{tot} Antworten erfasst',
    timerPause: '❚❚ Pause',
    timerWaitNext: '❚❚ Warte auf weiter',
    timerCap: '❚❚ MAX: {max} sek',
    timerWord: '● WORT: {sec} / {max} sek',
    timerExampleReview: '● BEISPIEL: {sec} / {max} sek',
    timerErrorReview: '● FEHLER: {sec} / {max} sek',
    timerPillTitle: 'Effektive Lernzeit: max. 15 s pro Wort (+ bis zu 15 s für Beispiel / + bis zu 30 s zur Fehleranalyse)',
    btnSpeakExampleTitle: 'Beispielsatz auf Deutsch anhören',

    // Chart
    chartTitle: 'Täglicher Verlauf (letzte 14 Tage)',
    chartMins: 'Minuten / Tag',
    chartMinsTitle: 'Effektive Lernminuten pro Tag anzeigen',
    chartAcc: '% Genauigkeit',
    chartAccTitle: 'Tägliche Trefferquote in Prozent anzeigen',
    chartCount: 'Antworten / Tag',
    chartCountTitle: 'Anzahl der beantworteten Wörter pro Tag anzeigen',
    chartUnitMin: ' Min.',
    chartUnitCount: ' Antw.',
    chartNoActivity: 'keine Aktivität',
    chartMa3: 'Ø 3 Tage',
    chartMa10: 'Ø 10 Tage',

    // Sessions history
    sessionsTitle: 'Verlauf früherer Sitzungen',
    sessionSingular: 'Sitzung erfasst',
    sessionPlural: 'Sitzungen erfasst',
    colDateTime: 'Datum & Uhrzeit',
    colDuration: 'Dauer',
    colAnswers: 'Antworten',
    colAcc: 'Genauigkeit',
    colDevice: 'Gerät',
    sessionsEmpty: 'Noch keine Sitzungen erfasst. Beantworte Wörter, dann erscheinen sie hier automatisch.',
    sessionLive: 'Aktiv',

    // Personal DB
    h2Db: 'Persönliche Datenbank & Wörter zum Üben',
    dbWeak: 'Meiste Fehler',
    dbAll: 'Alle',
    dbMastered: 'Beherrscht',
    dbSearchPlaceholder: 'Wort suchen (DE oder ES)...',
    btnExport: 'JSON exportieren',
    btnExportTitle: 'Sicherungskopie deines Fortschritts als JSON herunterladen',
    btnImport: 'JSON importieren',
    btnImportTitle: 'Fortschritt aus einer JSON-Datei importieren und zusammenführen',
    btnResetDb: 'DB zurücksetzen',
    btnResetDbTitle: 'Gesamten Fortschritt lokal und in der Cloud dauerhaft löschen',
    colLevel: 'Niveau',
    colType: 'Wortart',
    colDe: 'Deutsch',
    colEs: 'Spanisch',
    colBox: 'Box',
    colStatus: 'Status',
    dbEmptyWeak: 'Noch keine fehlerhaften Wörter erfasst. Fang einfach an zu üben!',
    dbEmptyFilter: 'Keine Ergebnisse für diesen Filter.',
    statusUnseen: 'Neu',
    statusMastered: 'Beherrscht',
    statusWeak: 'Üben',
    statusProgress: 'In Arbeit',
    dbFooter: 'Angezeigt: {shown} von {filtered} Wörtern · Gesamtbasis: {total} · Geübt: {seen} · Beherrscht: {mastered} · Zum Üben: {weak}',

    // Modals & Alerts
    authTitle: '☁️ Mit Konto synchronisieren',
    authDesc: 'Einmal pro Browser anmelden. Fortschritt und Lernzeit werden danach automatisch synchronisiert.',
    lblEmail: 'E-Mail',
    lblPassword: 'Passwort',
    passPlaceholder: 'Mindestens 6 Zeichen',
    btnSignUp: 'Konto erstellen',
    btnSignIn: 'Anmelden',
    authMissing: 'Bitte E-Mail und Passwort eingeben.',
    authSigningIn: 'Anmeldung läuft...',
    authShortPass: 'Bitte gültige E-Mail und Passwort mit mindestens 6 Zeichen eingeben.',
    authCreating: 'Konto wird erstellt...',
    authCheckEmail: 'Konto erstellt. Bitte E-Mail bestätigen und anschließend anmelden.',
    cfgTitle: '⚙️ Cloud einrichten',
    cfgDescHtml: 'Füge die <strong>Project URL</strong> und den <strong>Publishable / Anon Key</strong> ein.',
    cfgSave: 'Speichern & verbinden',
    cfgMissing: 'Bitte sowohl Project URL als auch Publishable/Anon Key ausfüllen.',
    importOk: 'Fortschritt und Sitzungen erfolgreich importiert und zusammengeführt.',
    importErr: 'Die JSON-Datei ist ungültig.',
    confirmResetDb: 'Möchtest du wirklich deinen gesamten Lernfortschritt, alle Fehler und Sitzungen (auch in der Cloud) löschen?',
    resetModalTitle: '⚠️ Datenbank zurücksetzen',
    resetModalDesc: 'Wähle aus, für welchen Benutzer Fortschritt, Fehler und Sitzungen dauerhaft gelöscht werden sollen:',
    resetTargetLabel: 'Benutzer auswählen',
    resetOptionAll: '⚠️ Alle Benutzer (gesamte Familie)',
    resetCancelBtn: 'Abbrechen',
    resetConfirmBtn: 'Dauerhaft löschen',
    resetDoneMsg: 'Datenbank erfolgreich zurückgesetzt.'
  },

  es: {
    pageTitle: 'Goethe-Zertifikat Vokabeltrainer',
    h1: 'Goethe-Zertifikat Vokabeltrainer',
    langSwitchTitle: 'Cambiar el idioma de la interfaz (Alemán / Español)',

    // Sync bar
    syncLoading: 'Cargando sincronización...',
    syncLocalIdle: 'Modo local en este navegador · Configura la <strong>nube</strong> para sincronizar entre todos tus equipos.',
    syncReadyLogin: 'Sincronización en la nube lista · Pulsa <strong>Iniciar sesión</strong> una vez para activar la sincronización automática.',
    syncActive: 'Sincronización automática activa (<strong>{email}</strong>) · {time}',
    syncSaved: 'Sincronización automática activa (<strong>{email}</strong>) · Guardado {time}',
    syncing: 'Sincronizando nube (<strong>{email}</strong>)...',
    syncErrorNet: 'Sin sincronizar ({msg}) · Guardado en local.',
    syncPending: 'Pendiente de sincronizar (guardado en local) · Reintentando...',
    syncSdkError: 'No se pudo cargar el servicio en la nube (¿sin conexión?). Seguimos guardando en local.',
    btnOpenWeb: '🌐 Abrir versión web',
    btnOpenWebTitle: 'Abrir la versión web publicada en el navegador',
    btnLogin: 'Iniciar sesión',
    btnLoginTitle: 'Iniciar sesión con tu cuenta para sincronizar el progreso',
    btnLogout: 'Salir',
    btnLogoutTitle: 'Cerrar sesión en este dispositivo',
    btnConfig: '⚙️ Configurar nube',
    btnConfigTitle: 'Introducir las credenciales de la nube',
    masterSelectTitle: 'Vista master: ver tus estadísticas o las de otro perfil',
    masterOwnProfile: '👤 {name} · {level}',
    masterOtherProfile: '👁️ {name} · {level}',
    masterViewingBanner: '👁️ Solo lectura: viendo estadísticas de <strong>{name}</strong>',
    masterBackBtn: '← Volver a mi perfil',

    // Controls
    lblLevel: 'Nivel:',
    lvlAll: 'Progresivo',
    lvlAllTrack: 'Progresivo ({start}→)',
    lvlAllTitle: 'Empieza en {start} y desbloquea automáticamente el siguiente nivel conforme avanzas',
    poolCountProg: '{unlocked} · {n} palabras',
    poolCountProgTitle: 'Niveles desbloqueados actualmente en modo progresivo ({unlocked}) — {n} palabras en total',
    lvlA0Title: 'Iniciación muy básica: primeras palabras para empezar y coger confianza',
    lvlA0pTitle: 'Iniciación avanzada: vocabulario cotidiano como puente hacia Goethe A1',
    lvlA1Title: 'Practicar solo vocabulario del nivel Goethe A1',
    lvlA2Title: 'Practicar solo vocabulario del nivel Goethe A2',
    lvlB1Title: 'Practicar solo vocabulario del nivel Goethe B1',
    lvlHard: 'Solo fallos',
    lvlHardTitle: 'Practicar únicamente las palabras que has fallado alguna vez',

    lblMode: 'Modo:',
    modeMc: 'Test (4 opciones)',
    modeMcTitle: 'Test de opción múltiple con 4 respuestas',
    modeType: 'Escribir',
    modeTypeTitle: 'Escribir la traducción manualmente',
    modeFlash: 'Flashcards',
    modeFlashTitle: 'Autoevaluación con tarjetas de memoria',
    modeVerbs: 'Verbos (Tiempos)',
    modeVerbsTitle: 'Practicar conjugación y tiempos verbales (Präsens, Perfekt, Präteritum, Konjunktiv II, Imperativ)',
    lblTense: 'Tiempo:',
    tenseAll: 'Todos',
    tensePr: 'Präsens',
    tensePf: 'Perfekt',
    tensePt: 'Präteritum',
    tenseK2: 'Konjunktiv II',
    tenseImp: 'Imperativ',
    verbInputMc: '4 opciones',
    verbInputType: 'Escribir',
    verbPoolCount: '{n} verbos',
    verbTypePlaceholder: 'Escribe la forma verbal (en Perfekt p. ej. "habe ... gesprochen")...',
    verbWrongTyped: 'Correcta: <strong>{right}</strong> · Tu respuesta: <span class="wrong-choice">{typed}</span>.',
    verbWrongChoice: 'Correcta: <strong>{right}</strong> · Elegiste: <span class="wrong-choice">{chosen}</span>.',

    lblType: 'Tipo:',
    typeAll: 'Todos',
    typeNomen: 'Sustantivos',
    typeVerb: 'Verbos',
    typeAdjektiv: 'Adjetivos',
    typeAdverb: 'Adverbios / Otros',
    typeAusdruck: 'Expresiones',
    poolCount: '{n} palabras',
    poolCountTitle: 'Número de palabras incluidas en el filtro actual',

    lblDir: 'Dirección:',
    dirDeEs: 'DE → ES',
    dirDeEsTitle: 'Muestra alemán y pregunta español',
    dirEsDe: 'ES → DE',
    dirEsDeTitle: 'Muestra español y pregunta alemán',
    dirMix: 'Mixto',
    dirMixTitle: 'Alterna aleatoriamente entre DE → ES y ES → DE',

    smartRepeatLabel: 'Priorizar fallos (repetición inteligente)',
    smartRepeatTitle: 'Repite con mayor frecuencia las palabras que fallas o te cuestan más',
    btnNewSession: 'Nueva sesión',
    btnNewSessionTitle: 'Cierra la sesión actual (guardándola en el historial) y empieza una nueva',

    // Scoreboard
    scoreLevel: 'Nivel {lvl}',
    scoreGlobal: 'Total Sesión',
    scoreBoxTitle: 'Sesión: aciertos de hoy · Vistas: practicadas al menos 1 vez · Dominadas: Caja ≥ {box} (2 aciertos seguidos)',
    scoreGlobalTitle: 'Resumen global y racha actual de esta sesión',
    scoreSub: 'Sesión: {ok}/{tot} · Vistas: {seen} · Dominadas: {mastered}/{total}',
    scoreGlobalSub: '{ok}/{tot} aciertos · Racha: {streak}',
    estPrefix: 'Diagnóstico orientativo:',
    estA1Prog: 'A1 en progreso',
    estA1Done: 'A1 consolidado · A2 en progreso',
    estA2Done: 'A2 consolidado · B1 en progreso',
    estB1Done: 'B1 sólido (listo para Goethe B1)',
    estNote: 'Basado en {n} respuestas de esta sesión',

    // Card
    boxBadge: 'Caja {box}/5',
    boxBadgeTitle: 'Caja de repetición Leitner (a partir de Caja 3/5 la palabra cuenta como dominada)',
    dueBadge: 'Repaso prioritario',
    dueBadgeTitle: 'Esta palabra tuvo fallos previos y se prioriza para reforzarla',
    cardNew: 'Nueva palabra',
    cardHistory: 'Vista {seen}× · {ok}✓ / {wrong}✗',
    dirLabelDeEs: 'Alemán → Español',
    dirLabelEsDe: 'Español → Alemán',
    btnSpeak: '🔊 Pronunciar',
    btnSpeakTitle: 'Escuchar pronunciación en alemán (tecla R)',
    ipaTitle: 'Transcripción fonética (AFI / IPA)',
    btnHint: '💡 Pista (H)',
    btnHintTitle: 'Mostrar ejemplo / uso (tecla H)',
    typePlaceholderDeEs: 'Escribe el significado en español y pulsa Enter...',
    typePlaceholderEsDe: 'Escribe la palabra en alemán y pulsa Enter...',
    btnCheck: 'Comprobar',
    btnReveal: 'Mostrar respuesta (Espacio)',
    btnFail: '✗ Fallo (repetir pronto) [1]',
    btnHard: '~ Duda (repasar) [2]',
    btnGood: '✓ Bien [3]',
    btnNext: 'Siguiente → (Enter)',
    shortcutsHtml: 'Atajos: <kbd>1</kbd>–<kbd>4</kbd> responder · <kbd>Enter</kbd> siguiente · <kbd>H</kbd> pista · <kbd>R</kbd> pronunciar',

    // Feedback & explanations
    fbCorrectPrefix: '✓ ¡Correcto! — ',
    fbWrongPrefix: '✗ Incorrecto — ',
    fbExample: 'Ejemplo / uso: {ex}',
    errChoseDeEs: 'Correcta: <strong>{rightDe}</strong> ({rightEs}) · No confundir con <span class="wrong-choice">{wrongDe}</span> ({wrongEs}).',
    errChoseEsDe: 'Correcta: <strong>{rightDe}</strong> ({rightEs}) · No confundir con <span class="wrong-choice">{wrongDe}</span> ({wrongEs}).',
    errBlank: 'Lo dejaste en blanco. La respuesta correcta es <strong>{expected}</strong>.',
    errTyped: 'Escribiste <span class="wrong-choice">«{typed}»</span> en lugar de <strong>{expected}</strong>.{tip}',
    tipArticle: ' Ojo con el artículo: es <strong>{exp}</strong>, no {usr}.',
    tipUmlaut: ' Revisa las diéresis/ß (ä, ö, ü, ß).',
    chipMasc: 'Masculino (der)',
    chipPluralOnly: 'Solo plural (die)',
    chipFem: 'Femenino (die)',
    chipNeut: 'Neutro (das)',
    chipNoun: 'Sustantivo',
    chipPlural: 'Plural: {pl}',
    chipRefl: 'Verbo reflexivo (sich)',
    chipSep: 'Verbo separable',
    chipVerb: 'Verbo',
    errBoxDrop: 'Bajó a <strong>Caja 1</strong> y volverá a salir en unos turnos.',

    // Temporal stats
    h2Stats: 'Evolución temporal y tiempo dedicado',
    statTotalTime: 'Tiempo total',
    statTodaySession: 'Hoy: {today} · Sesión: {session}',
    statTimeByLevel: 'Tiempo por nivel',
    statConsistency: 'Constancia',
    daySingular: 'día',
    dayPlural: 'días',
    statDayStreak: 'Racha actual: {n} {unit}',
    statHistAcc: 'Precisión histórica',
    statHistTotal: '{ok}/{tot} respuestas registradas',
    timerPause: '❚❚ Pausa',
    timerWaitNext: '❚❚ Esperando siguiente',
    timerCap: '❚❚ MÁX: {max} seg',
    timerWord: '● PALABRA: {sec} / {max} seg',
    timerExampleReview: '● EJEMPLO: {sec} / {max} seg',
    timerErrorReview: '● ERROR: {sec} / {max} seg',
    timerPillTitle: 'Tiempo efectivo: máx. 15 s por palabra (+ hasta 15 s con ejemplo / + hasta 30 s si fallas)',
    btnSpeakExampleTitle: 'Escuchar la frase de ejemplo en alemán',

    // Chart
    chartTitle: 'Evolución diaria (últimos 14 días)',
    chartMins: 'Minutos / día',
    chartMinsTitle: 'Ver minutos efectivos de estudio por día',
    chartAcc: '% Acierto',
    chartAccTitle: 'Ver porcentaje de acierto diario',
    chartCount: 'Respuestas / día',
    chartCountTitle: 'Ver número de palabras respondidas por día',
    chartUnitMin: ' min',
    chartUnitCount: ' resp.',
    chartNoActivity: 'sin actividad',
    chartMa3: 'Media 3 días',
    chartMa10: 'Media 10 días',

    // Sessions history
    sessionsTitle: 'Historial de sesiones anteriores',
    sessionSingular: 'sesión registrada',
    sessionPlural: 'sesiones registradas',
    colDateTime: 'Fecha y hora',
    colDuration: 'Duración',
    colAnswers: 'Respuestas',
    colAcc: 'Acierto',
    colDevice: 'Equipo',
    sessionsEmpty: 'Todavía no hay sesiones registradas. Empieza a responder y aparecerán aquí automáticamente.',
    sessionLive: 'En curso',

    // Personal DB
    h2Db: 'Base de datos personal y palabras a reforzar',
    dbWeak: 'Más falladas',
    dbAll: 'Todas',
    dbMastered: 'Dominadas',
    dbSearchPlaceholder: 'Buscar palabra (DE o ES)...',
    btnExport: 'Exportar JSON',
    btnExportTitle: 'Descargar copia de seguridad de tu progreso en JSON',
    btnImport: 'Importar JSON',
    btnImportTitle: 'Importar y fusionar progreso desde un archivo JSON',
    btnResetDb: 'Reiniciar BD',
    btnResetDbTitle: 'Borrar permanentemente todo el progreso local y en la nube',
    colLevel: 'Nivel',
    colType: 'Tipo',
    colDe: 'Deutsch',
    colEs: 'Español',
    colBox: 'Caja',
    colStatus: 'Estado',
    dbEmptyWeak: 'Todavía no tienes palabras falladas registradas. ¡Empieza a practicar!',
    dbEmptyFilter: 'No hay resultados para este filtro.',
    statusUnseen: 'Sin ver',
    statusMastered: 'Dominada',
    statusWeak: 'Reforzar',
    statusProgress: 'En progreso',
    dbFooter: 'Mostrando {shown} de {filtered} palabras · Base total: {total} · Practicadas: {seen} · Dominadas: {mastered} · Para reforzar: {weak}',

    // Modals & Alerts
    authTitle: '☁️ Sincronizar con tu cuenta',
    authDesc: 'Inicia sesión una sola vez en cada navegador. Tu progreso y tiempos se sincronizarán automáticamente.',
    lblEmail: 'Email',
    lblPassword: 'Contraseña',
    passPlaceholder: 'Mínimo 6 caracteres',
    btnSignUp: 'Crear cuenta',
    btnSignIn: 'Entrar',
    authMissing: 'Introduce email y contraseña.',
    authSigningIn: 'Iniciando sesión...',
    authShortPass: 'Introduce un email válido y contraseña de al menos 6 caracteres.',
    authCreating: 'Creando cuenta...',
    authCheckEmail: 'Cuenta creada. Revisa tu email para confirmar y luego pulsa "Entrar".',
    cfgTitle: '⚙️ Configurar nube',
    cfgDescHtml: 'Pega la <strong>Project URL</strong> y la <strong>Publishable / Anon Key</strong>.',
    cfgSave: 'Guardar y conectar',
    cfgMissing: 'Rellena tanto la Project URL como la Publishable/Anon Key.',
    importOk: 'Progreso y sesiones importados y fusionados correctamente.',
    importErr: 'El archivo JSON no es válido.',
    confirmResetDb: '¿Seguro que quieres borrar toda tu base de datos de progreso, fallos y sesiones (también en la nube si estás conectado)?',
    resetModalTitle: '⚠️ Reiniciar base de datos',
    resetModalDesc: 'Elige para qué usuario quieres borrar permanentemente todo el progreso, fallos y sesiones:',
    resetTargetLabel: 'Seleccionar usuario',
    resetOptionAll: '⚠️ Todos los usuarios',
    resetCancelBtn: 'Cancelar',
    resetConfirmBtn: 'Borrar definitivamente',
    resetDoneMsg: 'Base de datos reiniciada correctamente.'
  }
};

function loadUiLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'de' || saved === 'es') return saved;
  } catch (e) {}
  return 'de'; // Default: Deutsch
}

let uiLang = loadUiLang();

function t(key, params = {}) {
  const dict = I18N[uiLang] || I18N.de;
  let str = dict[key] !== undefined ? dict[key] : (I18N.de[key] || key);
  for (const [k, v] of Object.entries(params)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

function localizeWordType(rawType) {
  if (uiLang === 'es') {
    if (rawType === 'Nomen') return 'Sustantivo';
    if (rawType === 'Verb') return 'Verbo';
    if (rawType === 'Adjektiv') return 'Adjetivo';
    if (rawType === 'Adverb / Otros') return 'Adverbio / Otros';
    if (rawType === 'Ausdruck') return 'Expresión';
  } else {
    if (rawType === 'Nomen') return 'Nomen';
    if (rawType === 'Verb') return 'Verb';
    if (rawType === 'Adjektiv') return 'Adjektiv';
    if (rawType === 'Adverb / Otros') return 'Adverb / Andere';
    if (rawType === 'Ausdruck') return 'Ausdruck';
  }
  return rawType;
}

function applyStaticTranslations() {
  document.documentElement.lang = uiLang;
  document.title = t('pageTitle');

  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    el.title = t(el.dataset.i18nTitle);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });

  // Update active state on language switch buttons
  document.querySelectorAll('#langSwitch button').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === uiLang);
  });
}
