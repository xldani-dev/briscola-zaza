/* Le frasi di Zazà, divise per momento della partita.
   Per aggiungerne una basta una riga in più nella lista giusta. {n} diventa il nome di un giocatore.
   Regola: mai far capire chi sta vincendo, il punteggio è segreto. */
const Frasi = {
  /* --- prima di giocare --- */
  greet: ['Uè! Ce facimmo na briscola?', 'Assettateve, ca ’e carte so’ calde!', 'Jamme bell’, stasera se joca!', 'Trase, trase! ’O tavolo è apparicchiato.', 'Uè guagliò, addó stive? T’aspettavo!', 'Na partita sola… po’ n’ata… po’ n’ata ancora.', 'Aggio lustrato ’e carte e pure l’uocchio.', 'Addore ’e mare e addore ’e briscola: che serata!', 'Stasera ’o Vesuvio dorme. Nuje no!'],
  wait: ['Mannalo ’o cumpagno tuojo! Io intanto mischio.', 'Chiammalo, va’! Dille ca Zazà nun aspetta.', 'Miettele scuorno: scrivele ca tene paura!', 'Io aspetto… ma ’e carte se raffreddano!'],
  joining: ['Sto bussanno â porta…', 'Nu mumento, ca t’araprono!', 'Tuzz’ tuzz’! Ce sta quaccheduno?'],
  noreply: ['Tuzzulèo, tuzzulèo… ma nun risponne nisciuno!', 'Me sa ca s’è addurmuto. Ce ne jammo?', 'Porta chiusa! Jocammo nuje doje?'],
  deal: ['Mo’ do ’e carte io. Mane a posto!', 'Una a te, una a me… senza ’mbruoglie!', 'Mischio, taglio e servo. Jamme!', 'Guardate che mane! E ne tengo sulo doje.', 'Carte fresche, carte fresche!', 'Tre a capa, e nun ve lamentate!', 'Chi sparte ave ’a meglia parte… ma io so’ onesta!', 'Zitti tutti: sta parlanno ’o mazzo.', 'Nun sbirciate, ca ’o veco! Tengo l’uocchio gruosso.'],
  dealNew: ['N’ata partita! ’O sapevo ca turnave.', 'Ancora? Accussì me piace!', 'Rivincita! Mo’ se fa sul serio.', 'Se mischia e se riparte!', 'Chi ha perzo se scorda, chi ha vinto se vanta. Jamme!', 'N’ata mano, n’ata storia.'],
  first: { denari: ['Briscola a denare! Addore ’e sorde.', 'Denare! Stasera simmo signure.'], coppe: ['Briscola a coppe! Chi porta ’o vino?', 'Coppe! Nu brindisi e se parte.'], spade: ['Briscola a spade! Attenti ê ddete.', 'Spade! Stasera se fa ’a guerra.'], bastoni: ['Briscola a bastone! Mazzate pe’ tutte quante.', 'Bastone! Reparateve ’a capa.'] },

  /* --- carte giocate --- */
  ace: ['N’asso! Accussì, senza salutà?', 'L’asso ncopp’ ’o tavolo! Che curaggio!', 'Mamma mia, unnice punte tutte nzieme!', 'Chi jetta l’asso o è pazzo o sape quaccosa.'],
  three: ['’O tre! Chesta è carta pesante.', 'Nu tre, accussì, comme si fosse niente!', 'Diece punte ca camminano sule!', 'Uh, ’o tre! Ce vo’ ’o stommaco.'],
  king: ['È trasuto ’o Rre! Tutte allerta!', 'Maestà, accomodateve.', '’O Rre senza curona nun esce maje.'],
  horse: ['’O cavallo! Hê purtato pure ’o fieno?', 'Clop clop clop… chi arriva?', 'Attenti, ca chillo scalcia!'],
  jack: ['’O fante! Che bellu giuvinotto.', 'Tene ’a penna ncopp’ ’o cappiello, stu fante.', '’O fante fa sempe ’o signurino.'],
  trump: ['Briscola! Se fa sul serio.', 'Uè, è asciuta ’a briscola!', 'Eh no, eh! Pure ’a briscola mo’?', 'Zà! Na briscola ’int’ ’o pizzo.', 'Chi tene briscola tene ’e chiave d’ ’a casa.'],
  bigTrump: ['’A briscola grossa! Appicciate ’e luci!', 'Chesta è artiglieria pesante!', 'E chi ’a ferma cchiù a chesta?'],
  tiny: ['Carta liscia, liscia comm’ ’o mare stasera.', 'Chesta nun vale manco nu cafè.', 'Robba piccerella, ma fa nummero.', 'Chi va chiano va sano… e risparmia ’e carte.'],

  /* --- prese --- */
  takeBig: ['Bella presa, guagliò!', 'Accussì se joca!', 'Te sì fatto na spesa!', 'Uh, che buttino! Miettatillo ’int’ ’a sacca.', 'Mano ’e velluto e capa fina!', 'Chesta se conta ê nepute!', 'M’hê fatto spuntà na lacrema. E tengo n’uocchio sulo!'],
  robbed: ['Aaah! M’hê fatto fessa!', 'E bravo! Me l’hê arrubbata!', 'Chesta m’ ’a segno…', 'Mannaggia â marina! Chella era ’a mia!', 'Me sta sbattenno l’antenna p’ ’a raggia.', 'Va bbuò, va bbuò… ride mo’, ca po’ rido io.', 'Statte accorto, ca Zazà nun se scorda!', 'M’hê luvato ’o pane ’a vocca!'],
  takeFrom: ['Chesta m’ ’a piglio io, grazie!', 'Mmm, che bontà! Ne tiene n’ata?', 'E tu me l’hê servuta ncopp’ ’o piatto!', 'Vene ccà, bella ’e Zazà!', 'Gnam! Era pure cavera.', 'Scusa, eh! ’A mana è juta sola.', 'Nun chiagnere, so’ sulo carte!', 'Tengo tre tentacoli, ma che mana!'],
  zizi: ['Brava Zizì! Tale e quale â cugina.', 'Zizì, si’ na maga! Sotto cu n’ata.', '’E lente nove funzionano, Zizì!', 'Zizì s’ ’a pigliata! Famiglia unita.'],
  mate: ['{n} t’ha sarvato ’a serata!', 'Che coppia, tu e {n}! Ve site mise d’accordo?', '{n} ha fatto ’o miracolo!', 'Dance nu vaso a {n}, s’ ’o mmereta.'],
  loseBig: ['Chesta fa male, eh?', 'E vabbuò, capita pure ’e meglie.', 'Nun fa accussì, ’a partita è longa.', 'Uh, che schiaffo! S’è sentuto fino a Pozzuole.', '{n} nun ha avuto pietà!', 'Respira. Bive nu surzo d’acqua.'],
  small: ['Vaco liscio.', 'Robba ’e niente.', 'Chianu chianu…', 'Tanto rummore pe’ zero punte.', 'S’hanno pigliato ll’aria.', 'Presa ’e cartone, comme se dice.', 'Ce vo’ pure chi scopa ’o tavolo.'],
  middle: ['Poco, ma buono.', 'Pure ’e spicciole fanno ’a muneta.', 'Nu spuntino, va’.', 'Goccia a goccia se regne ’o bicchiere.'],
  streak: ['N’ata vota! E lassa quaccosa ê ll’ate!', 'Tre â fila! Ma c’hê magnato stasera?', 'Nun te ferme cchiù, eh?', 'Ma che tiene, ’a calamita?'],

  /* --- fasi della partita --- */
  half: ['Simmo a mità d’ ’o mazzo. Chi se scuorda ’e carte è perduto!', 'Mità serata! Io conto, e nun dico niente.', '’O mazzo s’assottiglia… e io pure m’appiccio!'],
  lastDraw: ['’O mazzo è fernuto: mo’ se vede chi sape jucà!', 'Ultime carte! ’O core me fa tutùm.', 'Mo’ nun ce sta cchiù addó annasconnerse!', 'Fernuto ’o mazzo, accummencia ’a paura.'],
  lastCard: ['Ultima carta: ’a va o ’a spacca!', 'Una sola! E nun ce penzà troppo.', 'Chi tene bona carta se facesse annanze.'],

  /* --- attese e timer --- */
  idle: ['Guagliò, ’e carte nun se jocano sule!', 'Piénsace, piénsace… ma ’o rilorgio cammina.', 'M’è cresciuta n’antenna aspettanno.', 'Hê chiammato ’a nonna pe’ nu cunziglio?', 'So’ tre carte, nun è l’esame ’e matematica!', 'Io intanto me faccio nu cafè.', 'Sto sentenno ’o mare… e tu staje durmenno?', 'Chella a destra! O chella a sinistra. Io nun saccio niente.'],
  hurry: ['Diece secunde! Jamme, jamme, jamme!', '’O tiempo sta fernenno!', 'Tic tac, tic tac… jetta na carta!', 'Muovete, ca joco io!', 'Core, capa e mana: mo’!'],
  timeout: ['Tiempo scaduto! Aggio jucato io pe’ te.', 'Driiin! Troppo tarde: carta mia, scelta mia.', 'Te sì addurmuto? Ce aggio penzato io!', 'Quarantacinche secunde e niente… allora jetto io!'],
  timeoutOther: ['{n} s’è addurmuto: aggio jucato io!', 'Tiempo scaduto pe’ {n}! Ce penza Zazà.', '{n}, scetate! ’A carta l’aggio jettata io.'],

  /* --- toccando Zazà --- */
  poke: ['’O punteggio? È segreto!', 'Uè! Me fai ’o solletico!', 'Tengo n’uocchio sulo, ma veco tutto.', 'Nun te dico chi sta vincenno. E nun insistere!', 'Giù ’e mane! So’ fatta ’e gelatina.', 'Boing! N’ata vota!', 'Nun so’ na medusa. So’ n’artista.', 'Vuó nu cunziglio? Joca buono.', 'Si me tuocche ancora, te mischio ’e carte!', 'Io e ’o Vesuvio simmo coetanei. Ma nun ’o ddicere a nisciuno.', '’O papillon? È ’e Zizì. Ma nun ’o ssape.', 'Hê visto che luna? No? Allora joca!'],

  /* --- fine --- */
  win: ['Hê vinto! E chi t’ ’o ffa fà ’e faticà?', 'Che partita! Me levo ’o cappiello.', 'Vittoria! Stasera pave tu.', 'Campione! Damme n’autografo ncopp’ ’o tentacolo.', 'Hê jucato comm’ a na lione!'],
  lose: ['Hê perzo, ma cu eleganza.', '’A prossima vota ’e carte stanno cu te. Forse.', 'S’è perza na briscola, no ’a guerra!', 'Nun te piglià collera: rivincita?', '’E carte so’ capricciose, stasera tenevano ’a luna.'],
  draw: ['Sissanta a sissanta! Nun ce pozzo credere!', 'Pari! E mo’ chi ’o ddice â gente?', 'Miezo a te e miezo a me. S’ha da rifà!'],
  poorMe: ['Hê vinto tu… famme assettà nu mumento.', 'Aggio perzo! Nun ’o dicite a nisciuno.', 'Stasera Zazà va a durmì senza cena.', 'Bravo, bravo… ma voglio ’a rivincita!', 'M’hê struppiato! E io ca te vulevo pure bene.'],
  proudMe: ['Aggio vinto io! Applausi, grazie, grazie!', 'Zazà uno, munno zero!', 'E mo’ chi me mantene cchiù?', 'Nun fa accussì: hê perzo contro ’a meglia!', 'Vulite ’a rivincita? ’A chiacchiera è gratis.']
};
