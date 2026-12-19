// V Concierge · Idiomas de la web: español (origen), inglés, alemán, francés e italiano.
// La página se escribe en español y este módulo traduce lo que aparece en pantalla.
// Cada línea: español ¦ inglés ¦ alemán ¦ francés ¦ italiano. Una línea que empieza por @ es un atributo
// (placeholder, aria-label, title, alt). Para añadir un texto nuevo, añade su línea aquí.
export const LANGS = [['es', 'Español'], ['en', 'English'], ['de', 'Deutsch'], ['fr', 'Français'], ['it', 'Italiano'],
  ['pt', 'Português'], ['nl', 'Nederlands'], ['sv', 'Svenska'], ['nb', 'Norsk'], ['da', 'Dansk'],
  ['ar', 'العربية'], ['he', 'עברית'], ['zh', '中文'], ['ja', '日本語'], ['ko', '한국어']];
export const LOCALE = { es: 'es-ES', en: 'en-GB', de: 'de-DE', fr: 'fr-FR', it: 'it-IT', pt: 'pt-PT', nl: 'nl-NL', sv: 'sv-SE', nb: 'nb-NO', da: 'da-DK',
  ar: 'ar', he: 'he-IL', zh: 'zh-CN', ja: 'ja-JP', ko: 'ko-KR' };
// Idiomas de la web de clientes con su propio archivo (i18n/xx.json). Lo que no esté traducido sale en inglés
// (los paneles de proveedores, plataforma, comercial y empleados).
const EXTRA = new Set(['pt', 'nl', 'sv', 'nb', 'da', 'ar', 'he', 'zh', 'ja', 'ko']);
const RTL = new Set(['ar', 'he']);
const PACK = {}; // idioma → { t: Map, p: Map(fuente de la expresión → plantilla) }
const IDX = { en: 1, de: 2, fr: 3, it: 4 };

const RAW = `
Trabaja como concierge con V Concierge¦Work as a concierge with V Concierge¦Arbeiten Sie als Concierge mit V Concierge¦Devenez concierge avec V Concierge¦Lavora come concierge con V Concierge
Si eres concierge en tu ciudad, regístrate y recibe las solicitudes de nuestros clientes en ella. Envía tu propuesta con tu propia tarifa: el cliente compara y elige. V Concierge se queda una comisión de cada reserva.¦If you are a concierge in your city, sign up and receive our clients' requests there. Send your proposal with your own fee: the client compares and chooses. V Concierge keeps a commission on each booking.¦Wenn Sie Concierge in Ihrer Stadt sind, registrieren Sie sich und erhalten Sie die Anfragen unserer Kunden dort. Senden Sie Ihr Angebot mit Ihrem eigenen Honorar: Der Kunde vergleicht und wählt. V Concierge behält eine Provision auf jede Buchung ein.¦Si vous êtes concierge dans votre ville, inscrivez-vous et recevez les demandes de nos clients sur place. Envoyez votre proposition avec vos propres honoraires : le client compare et choisit. V Concierge conserve une commission sur chaque réservation.¦Se sei concierge nella tua città, registrati e ricevi le richieste dei nostri clienti. Invia la tua proposta con la tua tariffa: il cliente confronta e sceglie. V Concierge trattiene una commissione su ogni prenotazione.
Te registras y subes tus documentos¦You sign up and upload your documents¦Sie registrieren sich und laden Ihre Unterlagen hoch¦Vous vous inscrivez et téléchargez vos documents¦Ti registri e carichi i tuoi documenti
Revisamos tu alta¦We review your application¦Wir prüfen Ihre Anmeldung¦Nous examinons votre inscription¦Esaminiamo la tua candidatura
Recibes las solicitudes de tu ciudad y envías ofertas¦You receive the requests in your city and send offers¦Sie erhalten die Anfragen Ihrer Stadt und senden Angebote¦Vous recevez les demandes de votre ville et envoyez des offres¦Ricevi le richieste della tua città e invii offerte
Si en tu ciudad aún no operamos, regístrate igualmente: la ciudad queda propuesta y te avisamos cuando la abramos.¦If we don't operate in your city yet, sign up anyway: the city is proposed and we'll let you know when we open it.¦Wenn wir in Ihrer Stadt noch nicht tätig sind, registrieren Sie sich trotzdem: Die Stadt wird vorgeschlagen und wir informieren Sie, sobald wir sie eröffnen.¦Si nous ne sommes pas encore présents dans votre ville, inscrivez-vous quand même : la ville est proposée et nous vous prévenons dès son ouverture.¦Se non operiamo ancora nella tua città, registrati comunque: la città viene proposta e ti avvisiamo quando la apriamo.
Crea tu cuenta o entra para registrarte¦Create your account or sign in to apply¦Konto erstellen oder anmelden, um sich zu bewerben¦Créez votre compte ou connectez-vous pour postuler¦Crea il tuo account o accedi per candidarti
Estado de tu alta:¦Application status:¦Status Ihrer Anmeldung:¦État de votre inscription :¦Stato della candidatura:
enviada el¦sent on¦gesendet am¦envoyée le¦inviata il
La estamos revisando. Te escribiremos al email que nos diste. Si quieres cambiar algo, corrígelo abajo y vuelve a enviarla.¦We are reviewing it. We'll write to the email you gave us. If you want to change anything, correct it below and send it again.¦Wir prüfen sie. Wir schreiben Ihnen an die angegebene E-Mail. Wenn Sie etwas ändern möchten, korrigieren Sie es unten und senden Sie sie erneut.¦Nous l'examinons. Nous vous écrirons à l'email indiqué. Pour modifier quelque chose, corrigez-le ci-dessous et renvoyez-la.¦La stiamo esaminando. Ti scriveremo all'email che ci hai dato. Se vuoi cambiare qualcosa, correggilo qui sotto e inviala di nuovo.
Puedes corregirlo y enviarla de nuevo.¦You can correct it and send it again.¦Sie können es korrigieren und erneut senden.¦Vous pouvez la corriger et la renvoyer.¦Puoi correggerla e inviarla di nuovo.
Tu ficha de concierge está aprobada.¦Your concierge profile is approved.¦Ihr Concierge-Profil ist freigegeben.¦Votre fiche de concierge est approuvée.¦Il tuo profilo di concierge è approvato.
Ir a mi portal¦Go to my portal¦Zu meinem Portal¦Aller à mon portail¦Vai al mio portale
Tu ficha de concierge está suspendida. Escríbenos a¦Your concierge profile is suspended. Write to us at¦Ihr Concierge-Profil ist gesperrt. Schreiben Sie uns an¦Votre fiche de concierge est suspendue. Écrivez-nous à¦Il tuo profilo di concierge è sospeso. Scrivici a
Nombre visible para los clientes¦Name shown to clients¦Für Kunden sichtbarer Name¦Nom visible par les clients¦Nome visibile ai clienti
Email profesional¦Business email¦Geschäftliche E-Mail¦Email professionnel¦Email professionale
(opcional)¦(optional)¦(optional)¦(facultatif)¦(facoltativo)
Tu ciudad¦Your city¦Ihre Stadt¦Votre ville¦La tua città
Ciudad donde trabajas¦City where you work¦Stadt, in der Sie arbeiten¦Ville où vous travaillez¦Città in cui lavori
Otra ciudad (la propongo)¦Another city (I'll propose it)¦Andere Stadt (ich schlage sie vor)¦Autre ville (je la propose)¦Altra città (la propongo)
Idiomas que hablas¦Languages you speak¦Ihre Sprachen¦Langues parlées¦Lingue che parli
(códigos separados por comas: es, en, fr…)¦(codes separated by commas: es, en, fr…)¦(Codes durch Kommas getrennt: es, en, fr…)¦(codes séparés par des virgules : es, en, fr…)¦(codici separati da virgole: es, en, fr…)
Zonas que cubres¦Areas you cover¦Gebiete, die Sie abdecken¦Zones que vous couvrez¦Zone che copri
Presentación para los clientes¦Introduction for clients¦Vorstellung für Kunden¦Présentation pour les clients¦Presentazione per i clienti
Experiencia¦Experience¦Erfahrung¦Expérience¦Esperienza
(solo la ve V Concierge: dónde has trabajado, especialidades, referencias)¦(only V Concierge sees it: where you have worked, specialities, references)¦(nur für V Concierge sichtbar: wo Sie gearbeitet haben, Spezialgebiete, Referenzen)¦(visible uniquement par V Concierge : où vous avez travaillé, spécialités, références)¦(la vede solo V Concierge: dove hai lavorato, specialità, referenze)
Trabajas como¦You work as¦Sie arbeiten als¦Vous travaillez en tant que¦Lavori come
Nombre fiscal o razón social¦Legal or company name¦Rechtlicher Name oder Firmenname¦Nom légal ou raison sociale¦Nome legale o ragione sociale
NIF, NIE o número fiscal de tu país¦Tax ID number in your country¦Steuernummer Ihres Landes¦Numéro fiscal de votre pays¦Codice fiscale o partita IVA del tuo paese
Dirección fiscal¦Registered address¦Steueranschrift¦Adresse fiscale¦Indirizzo fiscale
IBAN para tus pagos¦IBAN for your payments¦IBAN für Ihre Zahlungen¦IBAN pour vos paiements¦IBAN per i tuoi pagamenti
(solo guardamos los 4 últimos dígitos)¦(we only store the last 4 digits)¦(wir speichern nur die letzten 4 Ziffern)¦(nous ne conservons que les 4 derniers chiffres)¦(conserviamo solo le ultime 4 cifre)
Documentos¦Documents¦Unterlagen¦Documents¦Documenti
PDF o foto, de 10 MB como máximo. Solo los ve V Concierge.¦PDF or photo, 10 MB maximum. Only V Concierge sees them.¦PDF oder Foto, höchstens 10 MB. Nur V Concierge sieht sie.¦PDF ou photo, 10 Mo maximum. Seul V Concierge les voit.¦PDF o foto, massimo 10 MB. Li vede solo V Concierge.
Documento de identidad o pasaporte¦ID card or passport¦Personalausweis oder Reisepass¦Pièce d'identité ou passeport¦Documento d'identità o passaporto
Alta de autónomo o escritura de la empresa¦Self-employment registration or company deed¦Gewerbeanmeldung oder Gründungsurkunde¦Inscription d'indépendant ou statuts de la société¦Iscrizione come libero professionista o atto costitutivo
Seguro de responsabilidad civil profesional¦Professional liability insurance¦Berufshaftpflichtversicherung¦Assurance responsabilité civile professionnelle¦Assicurazione di responsabilità civile professionale
Ya subido. Sube otro solo si quieres cambiarlo.¦Already uploaded. Upload another only if you want to replace it.¦Bereits hochgeladen. Laden Sie nur ein neues hoch, wenn Sie es ersetzen möchten.¦Déjà téléchargé. N'en téléchargez un autre que pour le remplacer.¦Già caricato. Caricane un altro solo se vuoi sostituirlo.
Acepto las condiciones para concierges de V Concierge: trato directo con el cliente a través de la plataforma, mi tarifa en cada oferta, la comisión de V Concierge en cada reserva y la confidencialidad de los datos de los clientes.¦I accept the V Concierge terms for concierges: direct dealings with the client through the platform, my fee in each offer, the V Concierge commission on each booking and the confidentiality of client data.¦Ich akzeptiere die Bedingungen von V Concierge für Concierges: direkter Kontakt mit dem Kunden über die Plattform, mein Honorar in jedem Angebot, die Provision von V Concierge auf jede Buchung und die Vertraulichkeit der Kundendaten.¦J'accepte les conditions de V Concierge pour les concierges : relation directe avec le client via la plateforme, mes honoraires dans chaque offre, la commission de V Concierge sur chaque réservation et la confidentialité des données des clients.¦Accetto le condizioni di V Concierge per i concierge: rapporto diretto con il cliente tramite la piattaforma, la mia tariffa in ogni offerta, la commissione di V Concierge su ogni prenotazione e la riservatezza dei dati dei clienti.
Enviar mi alta¦Send my application¦Anmeldung senden¦Envoyer mon inscription¦Invia la mia candidatura
Enviar de nuevo¦Send again¦Erneut senden¦Renvoyer¦Invia di nuovo
Alta enviada. Te escribiremos cuando la revisemos.¦Application sent. We'll write to you once we've reviewed it.¦Anmeldung gesendet. Wir melden uns, sobald wir sie geprüft haben.¦Inscription envoyée. Nous vous écrirons après l'avoir examinée.¦Candidatura inviata. Ti scriveremo quando l'avremo esaminata.
Cada documento puede ocupar 10 MB como máximo¦Each document can be up to 10 MB¦Jedes Dokument darf höchstens 10 MB groß sein¦Chaque document peut faire 10 Mo au maximum¦Ogni documento può pesare al massimo 10 MB
Propuestas de concierges¦Concierge proposals¦Concierge-Angebote¦Propositions de concierges¦Proposte dei concierge
Tu concierge para esta solicitud¦Your concierge for this request¦Ihr Concierge für diese Anfrage¦Votre concierge pour cette demande¦Il tuo concierge per questa richiesta
Compara y elige la que prefieras. Al aceptar una, ese concierge se ocupa de todo y te envía la propuesta final con las reservas.¦Compare and choose the one you prefer. When you accept one, that concierge takes care of everything and sends you the final proposal with the bookings.¦Vergleichen Sie und wählen Sie Ihr bevorzugtes Angebot. Sobald Sie eines annehmen, kümmert sich dieser Concierge um alles und sendet Ihnen den endgültigen Vorschlag mit den Buchungen.¦Comparez et choisissez celle que vous préférez. Une fois acceptée, ce concierge s'occupe de tout et vous envoie la proposition finale avec les réservations.¦Confronta e scegli quella che preferisci. Quando ne accetti una, quel concierge si occupa di tutto e ti invia la proposta finale con le prenotazioni.
tarifa del concierge¦concierge fee¦Concierge-Honorar¦honoraires du concierge¦tariffa del concierge
Coste estimado de los servicios:¦Estimated cost of services:¦Geschätzte Kosten der Leistungen:¦Coût estimé des services :¦Costo stimato dei servizi:
Elegir esta propuesta¦Choose this proposal¦Dieses Angebot wählen¦Choisir cette proposition¦Scegli questa proposta
Esta propuesta ha caducado.¦This proposal has expired.¦Dieses Angebot ist abgelaufen.¦Cette proposition a expiré.¦Questa proposta è scaduta.
Propuesta elegida. Tu concierge se pondrá en contacto contigo.¦Proposal chosen. Your concierge will get in touch with you.¦Angebot gewählt. Ihr Concierge wird sich bei Ihnen melden.¦Proposition choisie. Votre concierge vous contactera.¦Proposta scelta. Il tuo concierge ti contatterà.
No elegida¦Not chosen¦Nicht gewählt¦Non retenue¦Non scelta
Suspendido¦Suspended¦Gesperrt¦Suspendu¦Sospeso
Solicitudes de mi ciudad¦Requests in my city¦Anfragen in meiner Stadt¦Demandes de ma ville¦Richieste della mia città
solicitudes abiertas en¦open requests in¦offene Anfragen in¦demandes ouvertes à¦richieste aperte a
ofertas enviadas¦offers sent¦gesendete Angebote¦offres envoyées¦offerte inviate
ofertas aceptadas¦offers accepted¦angenommene Angebote¦offres acceptées¦offerte accettate
pendiente de cobrar¦pending payment to you¦noch auszuzahlen¦à vous verser¦da incassare
cobrado¦paid to you¦ausgezahlt¦versé¦incassato
En tu ciudad las solicitudes todavía no se reparten por ofertas. Te avisaremos cuando se abra.¦In your city requests are not yet distributed through offers. We'll let you know when it opens.¦In Ihrer Stadt werden Anfragen noch nicht über Angebote verteilt. Wir informieren Sie, sobald es so weit ist.¦Dans votre ville, les demandes ne sont pas encore attribuées par offres. Nous vous préviendrons à l'ouverture.¦Nella tua città le richieste non sono ancora assegnate tramite offerte. Ti avviseremo quando si aprirà.
Los datos de contacto del cliente se ven cuando acepta tu oferta.¦The client's contact details are shown when they accept your offer.¦Die Kontaktdaten des Kunden sehen Sie, sobald er Ihr Angebot annimmt.¦Les coordonnées du client s'affichent lorsqu'il accepte votre offre.¦I dati di contatto del cliente si vedono quando accetta la tua offerta.
Tu tarifa es lo que cobras por gestionarlo todo.¦Your fee is what you charge for handling everything.¦Ihr Honorar ist das, was Sie für die gesamte Organisation berechnen.¦Vos honoraires sont ce que vous facturez pour tout organiser.¦La tua tariffa è quanto chiedi per occuparti di tutto.
Comisión de V Concierge sobre cada tarifa aceptada:¦V Concierge commission on each accepted fee:¦Provision von V Concierge auf jedes angenommene Honorar:¦Commission de V Concierge sur chaque honoraire accepté :¦Commissione di V Concierge su ogni tariffa accettata:
Los servicios se reservan y se pagan a través de la plataforma.¦Services are booked and paid through the platform.¦Leistungen werden über die Plattform gebucht und bezahlt.¦Les services sont réservés et payés via la plateforme.¦I servizi si prenotano e si pagano tramite la piattaforma.
Sin tu oferta¦No offer from you¦Ohne Ihr Angebot¦Sans votre offre¦Senza la tua offerta
Ofertas recibidas:¦Offers received:¦Erhaltene Angebote:¦Offres reçues :¦Offerte ricevute:
Tu tarifa (€, IVA incluido)¦Your fee (€, VAT included)¦Ihr Honorar (€, inkl. MwSt.)¦Vos honoraires (€, TVA incluse)¦La tua tariffa (€, IVA inclusa)
Coste estimado de los servicios (€, opcional)¦Estimated cost of services (€, optional)¦Geschätzte Kosten der Leistungen (€, optional)¦Coût estimé des services (€, facultatif)¦Costo stimato dei servizi (€, facoltativo)
Válida durante¦Valid for¦Gültig für¦Valable pendant¦Valida per
1 día¦1 day¦1 Tag¦1 jour¦1 giorno
3 días¦3 days¦3 Tage¦3 jours¦3 giorni
14 días¦14 days¦14 Tage¦14 jours¦14 giorni
Tu propuesta para el cliente¦Your proposal for the client¦Ihr Angebot für den Kunden¦Votre proposition pour le client¦La tua proposta per il cliente
@Qué le organizas, cómo y qué incluye tu tarifa¦What you will arrange, how, and what your fee includes¦Was Sie organisieren, wie und was Ihr Honorar umfasst¦Ce que vous organisez, comment et ce que comprennent vos honoraires¦Cosa organizzi, come e cosa include la tua tariffa
Enviar mi oferta¦Send my offer¦Mein Angebot senden¦Envoyer mon offre¦Invia la mia offerta
Actualizar mi oferta¦Update my offer¦Mein Angebot aktualisieren¦Mettre à jour mon offre¦Aggiorna la mia offerta
Oferta enviada al cliente¦Offer sent to the client¦Angebot an den Kunden gesendet¦Offre envoyée au client¦Offerta inviata al cliente
Ahora no hay solicitudes abiertas en tu ciudad. Te avisamos por email cuando llegue una.¦There are no open requests in your city right now. We'll email you when one arrives.¦Derzeit gibt es keine offenen Anfragen in Ihrer Stadt. Wir benachrichtigen Sie per E-Mail, sobald eine eingeht.¦Aucune demande ouverte dans votre ville pour le moment. Nous vous écrirons dès qu'une arrive.¦Al momento non ci sono richieste aperte nella tua città. Ti avvisiamo via email quando ne arriva una.
Tus tarifas¦Your fees¦Ihre Honorare¦Vos honoraires¦Le tue tariffe
Tu tarifa va en la propuesta como honorarios de gestión. El cliente la paga con el viaje y V Concierge te paga tu parte cuando está cobrada.¦Your fee goes into the proposal as the management fee. The client pays it with the trip and V Concierge pays you your share once it has been collected.¦Ihr Honorar erscheint im Angebot als Bearbeitungsgebühr. Der Kunde zahlt es mit der Reise und V Concierge zahlt Ihnen Ihren Anteil, sobald es eingegangen ist.¦Vos honoraires figurent dans la proposition comme frais de gestion. Le client les paie avec le voyage et V Concierge vous verse votre part une fois encaissée.¦La tua tariffa entra nella proposta come compenso di gestione. Il cliente la paga con il viaggio e V Concierge ti paga la tua parte quando è incassata.
Tarifa¦Fee¦Honorar¦Honoraires¦Tariffa
Preparando la propuesta¦Preparing the proposal¦Angebot in Vorbereitung¦Proposition en préparation¦Proposta in preparazione
Pendiente de pago del cliente¦Awaiting client payment¦Zahlung des Kunden ausstehend¦En attente du paiement du client¦In attesa del pagamento del cliente
Cobrada: te la pagamos¦Collected: we'll pay you¦Eingegangen: wir zahlen Sie aus¦Encaissée : nous vous la versons¦Incassata: te la paghiamo
Son tu tarifa aceptada por el cliente y no se pueden cambiar.¦This is your fee as accepted by the client and cannot be changed.¦Dies ist Ihr vom Kunden angenommenes Honorar und kann nicht geändert werden.¦Ce sont vos honoraires acceptés par le client ; ils ne peuvent pas être modifiés.¦È la tua tariffa accettata dal cliente e non si può modificare.
V Concierge retiene¦V Concierge keeps¦V Concierge behält¦V Concierge conserve¦V Concierge trattiene
y te paga¦and pays you¦und zahlt Ihnen¦et vous verse¦e ti paga
cuando el cliente paga el viaje.¦when the client pays for the trip.¦sobald der Kunde die Reise bezahlt.¦lorsque le client paie le voyage.¦quando il cliente paga il viaggio.
Trabaja como concierge¦Work as a concierge¦Als Concierge arbeiten¦Devenir concierge¦Lavora come concierge
Inicia sesión para registrarte como concierge¦Sign in to register as a concierge¦Melden Sie sich an, um sich als Concierge zu registrieren¦Connectez-vous pour vous inscrire comme concierge¦Accedi per registrarti come concierge
Faltan datos obligatorios (nombre, email, teléfono, nombre fiscal y NIF)¦Required details are missing (name, email, phone, legal name and tax ID)¦Pflichtangaben fehlen (Name, E-Mail, Telefon, rechtlicher Name und Steuernummer)¦Des données obligatoires manquent (nom, email, téléphone, nom légal et numéro fiscal)¦Mancano dati obbligatori (nome, email, telefono, nome legale e codice fiscale)
Tienes que aceptar las condiciones para concierges¦You must accept the terms for concierges¦Sie müssen die Bedingungen für Concierges akzeptieren¦Vous devez accepter les conditions pour les concierges¦Devi accettare le condizioni per i concierge
Sube tu documento de identidad y el alta de autónomo o la escritura de la empresa¦Upload your ID and your self-employment registration or company deed¦Laden Sie Ihren Ausweis und Ihre Gewerbeanmeldung oder Gründungsurkunde hoch¦Téléchargez votre pièce d'identité et votre inscription d'indépendant ou les statuts de la société¦Carica il documento d'identità e l'iscrizione come libero professionista o l'atto costitutivo
Indica tu ciudad y tu país¦Enter your city and country¦Geben Sie Ihre Stadt und Ihr Land an¦Indiquez votre ville et votre pays¦Indica la tua città e il tuo paese
Ya tienes una ficha de concierge¦You already have a concierge profile¦Sie haben bereits ein Concierge-Profil¦Vous avez déjà une fiche de concierge¦Hai già un profilo di concierge
Esta solicitud ya no admite ofertas¦This request no longer accepts offers¦Diese Anfrage nimmt keine Angebote mehr an¦Cette demande n'accepte plus d'offres¦Questa richiesta non accetta più offerte
Explica tu propuesta al cliente (mínimo 10 caracteres)¦Explain your proposal to the client (at least 10 characters)¦Erläutern Sie dem Kunden Ihr Angebot (mindestens 10 Zeichen)¦Expliquez votre proposition au client (10 caractères minimum)¦Spiega la tua proposta al cliente (almeno 10 caratteri)
Tu ficha de concierge no está aprobada¦Your concierge profile is not approved¦Ihr Concierge-Profil ist nicht freigegeben¦Votre fiche de concierge n'est pas approuvée¦Il tuo profilo di concierge non è approvato
Ya aceptaste otra oferta para esta solicitud¦You have already accepted another offer for this request¦Sie haben für diese Anfrage bereits ein anderes Angebot angenommen¦Vous avez déjà accepté une autre offre pour cette demande¦Hai già accettato un'altra offerta per questa richiesta
Este concierge ya no está disponible¦This concierge is no longer available¦Dieser Concierge ist nicht mehr verfügbar¦Ce concierge n'est plus disponible¦Questo concierge non è più disponibile
Confirmar mi habitación¦Confirm my room¦Mein Zimmer bestätigen¦Confirmer ma chambre¦Conferma la mia camera
Entrar para reservar¦Sign in to book¦Zum Buchen anmelden¦Se connecter pour réserver¦Accedi per prenotare
Este código QR ya no es válido. Pide uno nuevo en recepción.¦This QR code is no longer valid. Ask reception for a new one.¦Dieser QR-Code ist nicht mehr gültig. Fragen Sie an der Rezeption nach einem neuen.¦Ce QR code n'est plus valable. Demandez-en un nouveau à la réception.¦Questo codice QR non è più valido. Chiedine uno nuovo alla reception.
Confirma tu habitación y tu fecha de salida para reservar desde la colección. Tus reservas también las verá recepción, que podrá ayudarte con ellas. Puedes salir cuando quieras.¦Confirm your room and departure date to book from the collection. Reception will also see your bookings and can help you with them. You can leave at any time.¦Bestätigen Sie Ihr Zimmer und Ihr Abreisedatum, um aus der Kollektion zu buchen. Die Rezeption sieht Ihre Buchungen ebenfalls und kann Ihnen dabei helfen. Sie können jederzeit austreten.¦Confirmez votre chambre et votre date de départ pour réserver depuis la collection. La réception verra aussi vos réservations et pourra vous aider. Vous pouvez quitter à tout moment.¦Conferma la tua camera e la data di partenza per prenotare dalla collezione. Anche la reception vedrà le tue prenotazioni e potrà aiutarti. Puoi uscire quando vuoi.
Fecha de salida¦Departure date¦Abreisedatum¦Date de départ¦Data di partenza
Unirme a la colección¦Join the collection¦Der Kollektion beitreten¦Rejoindre la collection¦Unisciti alla collezione
Indica tu fecha de salida (como máximo, dentro de 60 días)¦Enter your departure date (at most 60 days from today)¦Geben Sie Ihr Abreisedatum an (höchstens in 60 Tagen)¦Indiquez votre date de départ (au plus dans 60 jours)¦Indica la data di partenza (al massimo entro 60 giorni)
Confirma tu email para unirte¦Confirm your email to join¦Bestätigen Sie Ihre E-Mail, um beizutreten¦Confirmez votre email pour rejoindre¦Conferma la tua email per unirti
Los servicios seleccionados para ti durante tu estancia, con reserva y pago seguros.¦The services selected for you during your stay, with secure booking and payment.¦Die für Ihren Aufenthalt ausgewählten Leistungen, mit sicherer Buchung und Zahlung.¦Les services sélectionnés pour vous pendant votre séjour, avec réservation et paiement sécurisés.¦I servizi selezionati per te durante il soggiorno, con prenotazione e pagamento sicuri.
Entra o crea tu cuenta con el mismo email que diste al reservar tu estancia y acepta la invitación.¦Sign in or create your account with the same email you gave when booking your stay, and accept the invitation.¦Melden Sie sich an oder erstellen Sie Ihr Konto mit derselben E-Mail, die Sie bei der Buchung Ihres Aufenthalts angegeben haben, und nehmen Sie die Einladung an.¦Connectez-vous ou créez votre compte avec l'email donné lors de la réservation de votre séjour, puis acceptez l'invitation.¦Accedi o crea il tuo account con la stessa email data per prenotare il soggiorno e accetta l'invito.
Entrar o crear cuenta¦Sign in or create account¦Anmelden oder Konto erstellen¦Se connecter ou créer un compte¦Accedi o crea un account
Reservas gestionadas por V Concierge.¦Bookings managed by V Concierge.¦Buchungen verwaltet von V Concierge.¦Réservations gérées par V Concierge.¦Prenotazioni gestite da V Concierge.
Colección privada¦Private collection¦Private Kollektion¦Collection privée¦Collezione privata
Servicios seleccionados para ti. Para cualquier otra petición, escribe a recepción o a tu concierge.¦Services selected for you. For any other request, message reception or your concierge.¦Für Sie ausgewählte Leistungen. Für alle anderen Wünsche schreiben Sie der Rezeption oder Ihrem Concierge.¦Des services sélectionnés pour vous. Pour toute autre demande, écrivez à la réception ou à votre concierge.¦Servizi selezionati per te. Per qualsiasi altra richiesta, scrivi alla reception o al tuo concierge.
Primero, los servicios seleccionados para ti. Debajo, toda la colección de V Concierge.¦First, the services selected for you. Below, the full V Concierge collection.¦Zuerst die für Sie ausgewählten Leistungen. Darunter die gesamte Kollektion von V Concierge.¦D'abord, les services sélectionnés pour vous. En dessous, toute la collection V Concierge.¦Prima i servizi selezionati per te. Sotto, tutta la collezione V Concierge.
Tu selección¦Your selection¦Ihre Auswahl¦Votre sélection¦La tua selezione
Este servicio no está en tu colección privada¦This service is not in your private collection¦Diese Leistung ist nicht in Ihrer privaten Kollektion¦Ce service ne fait pas partie de votre collection privée¦Questo servizio non è nella tua collezione privata
Tu colección privada es la de¦Your private collection is from¦Ihre private Kollektion ist die von¦Votre collection privée est celle de¦La tua collezione privata è quella di
Si te interesa algo que no aparece, pídeselo a recepción o a tu concierge: pueden reservarlo para ti.¦If you'd like something that isn't listed, ask reception or your concierge: they can book it for you.¦Wenn Sie etwas möchten, das hier nicht erscheint, fragen Sie die Rezeption oder Ihren Concierge: Sie können es für Sie buchen.¦Si vous souhaitez quelque chose qui n'apparaît pas, demandez à la réception ou à votre concierge : ils peuvent le réserver pour vous.¦Se ti interessa qualcosa che non compare, chiedilo alla reception o al tuo concierge: possono prenotarlo per te.
Ver mi colección¦See my collection¦Meine Kollektion ansehen¦Voir ma collection¦Vedi la mia collezione
Invitación a la colección privada de¦Invitation to the private collection of¦Einladung zur privaten Kollektion von¦Invitation à la collection privée de¦Invito alla collezione privata di
Aceptar¦Accept¦Annehmen¦Accepter¦Accetta
Qué es esto¦What is this?¦Was ist das?¦De quoi s'agit-il ?¦Che cos'è?
Colección privada de¦Private collection of¦Private Kollektion von¦Collection privée de¦Collezione privata di
Ver detalles¦See details¦Details ansehen¦Voir les détails¦Vedi dettagli
Tu colección privada¦Your private collection¦Ihre private Kollektion¦Votre collection privée¦La tua collezione privata
Algunos hoteles y empresas que trabajan con V Concierge tienen su propia colección: los servicios que han seleccionado para sus clientes, con reserva y pago seguros en V Concierge.¦Some hotels and companies that work with V Concierge have their own collection: the services they have selected for their guests, with secure booking and payment through V Concierge.¦Einige Hotels und Unternehmen, die mit V Concierge zusammenarbeiten, haben ihre eigene Kollektion: die Leistungen, die sie für ihre Gäste ausgewählt haben, mit sicherer Buchung und Zahlung über V Concierge.¦Certains hôtels et entreprises partenaires de V Concierge ont leur propre collection : les services qu'ils ont sélectionnés pour leurs clients, avec réservation et paiement sécurisés via V Concierge.¦Alcuni hotel e aziende che lavorano con V Concierge hanno una propria collezione: i servizi selezionati per i loro ospiti, con prenotazione e pagamento sicuri tramite V Concierge.
Te invita:¦Invitation from:¦Einladung von:¦Invitation de :¦Ti invita:
Si aceptas, durante tu estancia verás su colección y tus reservas aparecerán también en su recepción, que podrá ayudarte con ellas. Puedes salir cuando quieras.¦If you accept, during your stay you will see their collection and your bookings will also appear at their reception, which can help you with them. You can leave at any time.¦Wenn Sie annehmen, sehen Sie während Ihres Aufenthalts deren Kollektion, und Ihre Buchungen erscheinen auch an der Rezeption, die Ihnen dabei helfen kann. Sie können jederzeit austreten.¦Si vous acceptez, pendant votre séjour vous verrez leur collection et vos réservations apparaîtront aussi à leur réception, qui pourra vous aider. Vous pouvez quitter à tout moment.¦Se accetti, durante il soggiorno vedrai la loro collezione e le tue prenotazioni compariranno anche alla loro reception, che potrà aiutarti. Puoi uscire quando vuoi.
Estás en la colección privada de¦You are in the private collection of¦Sie sind in der privaten Kollektion von¦Vous êtes dans la collection privée de¦Sei nella collezione privata di
Hasta el final de tu estancia:¦Until the end of your stay:¦Bis zum Ende Ihres Aufenthalts:¦Jusqu'à la fin de votre séjour :¦Fino alla fine del soggiorno:
Tus reservas también las ve su recepción.¦Their reception can also see your bookings.¦Die Rezeption sieht Ihre Buchungen ebenfalls.¦Leur réception voit aussi vos réservations.¦Anche la loro reception vede le tue prenotazioni.
Salir de la colección¦Leave the collection¦Kollektion verlassen¦Quitter la collection¦Esci dalla collezione
Pulsa otra vez para salir¦Tap again to leave¦Zum Verlassen erneut tippen¦Appuyez à nouveau pour quitter¦Tocca di nuovo per uscire
No tienes ninguna invitación pendiente. Si tu hotel te ha invitado, entra con el mismo email que diste en el hotel y confirma tu email.¦You have no pending invitations. If your hotel has invited you, sign in with the same email you gave the hotel and confirm your email.¦Sie haben keine offenen Einladungen. Wenn Ihr Hotel Sie eingeladen hat, melden Sie sich mit derselben E-Mail an, die Sie dem Hotel gegeben haben, und bestätigen Sie Ihre E-Mail.¦Vous n'avez aucune invitation en attente. Si votre hôtel vous a invité, connectez-vous avec l'email donné à l'hôtel et confirmez votre email.¦Non hai inviti in sospeso. Se il tuo hotel ti ha invitato, accedi con la stessa email data all'hotel e conferma la tua email.
Ver la colección de V Concierge¦See the V Concierge collection¦Die V Concierge Kollektion ansehen¦Voir la collection V Concierge¦Vedi la collezione V Concierge
Bienvenido a tu colección privada¦Welcome to your private collection¦Willkommen in Ihrer privaten Kollektion¦Bienvenue dans votre collection privée¦Benvenuto nella tua collezione privata
Invitación rechazada¦Invitation declined¦Einladung abgelehnt¦Invitation refusée¦Invito rifiutato
Has salido de la colección privada¦You have left the private collection¦Sie haben die private Kollektion verlassen¦Vous avez quitté la collection privée¦Sei uscito dalla collezione privata
Acceso¦Access¦Zugang¦Accès¦Accesso
Ausencia¦Absence¦Abwesenheit¦Absence¦Assenza
Automático (sistema)¦Automatic (system)¦Automatisch (System)¦Automatique (système)¦Automatico (sistema)
Bloqueo de calendario¦Calendar block¦Kalendersperre¦Blocage du calendrier¦Blocco del calendario
Borró¦Deleted¦Gelöscht¦A supprimé¦Ha eliminato
Cambió¦Changed¦Geändert¦A modifié¦Ha modificato
Concierge asignado¦Assigned concierge¦Zugewiesener Concierge¦Concierge attribué¦Concierge assegnato
Condiciones de la empresa¦Company terms¦Konditionen des Unternehmens¦Conditions de l'entreprise¦Condizioni dell'azienda
Conversación¦Conversation¦Unterhaltung¦Conversation¦Conversazione
Creó¦Created¦Erstellt¦A créé¦Ha creato
Cuenta comercial¦Sales account¦Vertriebskonto¦Compte commercial¦Account commerciale
Datos de la empresa¦Company details¦Unternehmensdaten¦Données de l'entreprise¦Dati dell'azienda
Denuncia de opinión¦Review report¦Meldung einer Bewertung¦Signalement d'avis¦Segnalazione di recensione
Documento de reserva¦Booking document¦Buchungsdokument¦Document de réservation¦Documento di prenotazione
El registro de actividad de la plataforma solo lo puede ver el propietario de V Concierge.¦Only the owner of V Concierge can see the platform activity log.¦Nur der Inhaber von V Concierge kann das Aktivitätsprotokoll der Plattform sehen.¦Seul le propriétaire de V Concierge peut consulter le journal d'activité de la plateforme.¦Solo il titolare di V Concierge può vedere il registro attività della piattaforma.
Entrega o devolución¦Handover or return¦Übergabe oder Rückgabe¦Remise ou restitution¦Consegna o restituzione
Entró en la web¦Signed in¦Angemeldet¦S'est connecté¦Ha effettuato l'accesso
Equipo de V Concierge¦V Concierge team¦V Concierge-Team¦Équipe V Concierge¦Team V Concierge
Gasto¦Expense¦Ausgabe¦Dépense¦Spesa
Invitación¦Invitation¦Einladung¦Invitation¦Invito
Lo que hace cada persona de tu cuenta en V Concierge. Solo lo ven el titular de la cuenta y su gestor en V Concierge, y nadie puede cambiarlo ni borrarlo.¦What each person on your account does in V Concierge. Only the account holder and their V Concierge account manager can see it, and no one can change or delete it.¦Was jede Person Ihres Kontos in V Concierge tut. Nur der Kontoinhaber und sein Betreuer bei V Concierge können es sehen, und niemand kann es ändern oder löschen.¦Ce que fait chaque personne de votre compte dans V Concierge. Seuls le titulaire du compte et son gestionnaire chez V Concierge peuvent le consulter, et personne ne peut le modifier ni le supprimer.¦Ciò che fa ogni persona del tuo account in V Concierge. Lo vedono solo il titolare dell'account e il suo referente in V Concierge, e nessuno può modificarlo o eliminarlo.
Mensaje del concierge¦Concierge message¦Nachricht des Concierge¦Message du concierge¦Messaggio del concierge
No hay actividad con estos filtros.¦No activity with these filters.¦Keine Aktivität mit diesen Filtern.¦Aucune activité avec ces filtres.¦Nessuna attività con questi filtri.
Oferta last minute¦Last-minute offer¦Last-Minute-Angebot¦Offre de dernière minute¦Offerta last minute
Opinión¦Review¦Bewertung¦Avis¦Recensione
Pedido de entradas¦Ticket order¦Ticketbestellung¦Commande de billets¦Ordine di biglietti
Precio por temporada¦Seasonal price¦Saisonpreis¦Prix saisonnier¦Prezzo stagionale
Propuesta¦Proposal¦Angebot¦Proposition¦Proposta
Proveedores y empresas¦Providers and companies¦Anbieter und Unternehmen¦Prestataires et entreprises¦Fornitori e aziende
Registro de actividad¦Activity log¦Aktivitätsprotokoll¦Journal d'activité¦Registro attività
Saldo de cliente¦Client credit¦Kundenguthaben¦Crédit client¦Credito cliente
Sin acceso¦No access¦Kein Zugriff¦Pas d'accès¦Nessun accesso
Sobre¦About¦Betrifft¦Concerne¦Riguarda
Solicitud¦Request¦Anfrage¦Demande¦Richiesta
Solo el propietario de la plataforma puede ver este registro¦Only the platform owner can see this log¦Nur der Inhaber der Plattform kann dieses Protokoll sehen¦Seul le propriétaire de la plateforme peut consulter ce journal¦Solo il titolare della piattaforma può vedere questo registro
Solo el titular de la cuenta y su gestor en V Concierge pueden ver el registro de actividad¦Only the account holder and their V Concierge account manager can see the activity log¦Nur der Kontoinhaber und sein Betreuer bei V Concierge können das Aktivitätsprotokoll sehen¦Seuls le titulaire du compte et son gestionnaire chez V Concierge peuvent consulter le journal d'activité¦Solo il titolare dell'account e il suo referente in V Concierge possono vedere il registro attività
Tipo de entrada¦Ticket type¦Ticketart¦Type de billet¦Tipo di biglietto
Todavía no tienes cuentas asignadas. Aquí verás lo que hace el equipo de cada proveedor o empresa que lleves.¦You don't have any accounts assigned yet. Here you'll see what the team of each provider or company you manage does.¦Ihnen sind noch keine Konten zugewiesen. Hier sehen Sie, was das Team jedes von Ihnen betreuten Anbieters oder Unternehmens tut.¦Aucun compte ne vous est encore attribué. Vous verrez ici ce que fait l'équipe de chaque prestataire ou entreprise que vous gérez.¦Non hai ancora account assegnati. Qui vedrai cosa fa il team di ogni fornitore o azienda che segui.
Todo lo que se hace en V Concierge: tu equipo, proveedores, empresas y clientes. Solo tú puedes ver este registro, y nadie puede cambiarlo ni borrarlo.¦Everything that happens in V Concierge: your team, providers, companies and clients. Only you can see this log, and no one can change or delete it.¦Alles, was in V Concierge geschieht: Ihr Team, Anbieter, Unternehmen und Kunden. Nur Sie können dieses Protokoll sehen, und niemand kann es ändern oder löschen.¦Tout ce qui se fait dans V Concierge : votre équipe, les prestataires, les entreprises et les clients. Vous seul pouvez consulter ce journal, et personne ne peut le modifier ni le supprimer.¦Tutto ciò che accade in V Concierge: il tuo team, fornitori, aziende e clienti. Solo tu puoi vedere questo registro, e nessuno può modificarlo o eliminarlo.
Ver datos¦View data¦Daten ansehen¦Voir les données¦Vedi dati
apellidos¦surname¦Nachname¦nom de famille¦cognome
archivo¦file¦Datei¦fichier¦file
cancelación¦cancellation¦Stornierung¦annulation¦cancellazione
cantidad¦quantity¦Menge¦quantité¦quantità
capacidad¦capacity¦Kapazität¦capacité¦capacità
descripción¦description¦Beschreibung¦description¦descrizione
descripción en inglés¦English description¦englische Beschreibung¦description en anglais¦descrizione in inglese
desde¦from¦ab¦à partir de¦da
destacado¦featured¦hervorgehoben¦mis en avant¦in evidenza
dirección¦address¦Adresse¦adresse¦indirizzo
estado¦status¦Status¦statut¦stato
fecha¦date¦Datum¦date¦data
fecha de fin¦end date¦Enddatum¦date de fin¦data di fine
fianza¦deposit¦Kaution¦caution¦cauzione
habitación¦room¦Zimmer¦chambre¦camera
motivo¦reason¦Grund¦motif¦motivo
nombre¦name¦Name¦nom¦nome
nombre comercial¦trade name¦Handelsname¦nom commercial¦nome commerciale
notas¦notes¦Notizen¦notes¦note
orden¦order¦Reihenfolge¦ordre¦ordine
pago¦payment¦Zahlung¦paiement¦pagamento
precio¦price¦Preis¦prix¦prezzo
razón social¦legal name¦Firmenname¦raison sociale¦ragione sociale
reembolso¦refund¦Erstattung¦remboursement¦rimborso
referencia¦reference¦Referenz¦référence¦riferimento
respuesta¦reply¦Antwort¦réponse¦risposta
rol¦role¦Rolle¦rôle¦ruolo
teléfono¦phone¦Telefon¦téléphone¦telefono
título¦title¦Titel¦titre¦titolo
título en inglés¦English title¦englischer Titel¦titre en anglais¦titolo in inglese
Abrir mi app de correo¦Open my email app¦Mein E-Mail-Programm öffnen¦Ouvrir mon app de messagerie¦Apri la mia app di posta
Copiar email¦Copy email¦E-Mail kopieren¦Copier l'e-mail¦Copia email
Email copiado¦Email copied¦E-Mail kopiert¦E-mail copié¦Email copiata
Toda Ibiza, a un mensaje.¦All of Ibiza, one message away.¦Ganz Ibiza, nur eine Nachricht entfernt.¦Toute Ibiza, à un message près.¦Tutta Ibiza, a un messaggio di distanza.
Legal¦Legal¦Rechtliches¦Mentions légales¦Note legali
No hemos podido cargar esta página¦We couldn't load this page¦Diese Seite konnte nicht geladen werden¦Nous n'avons pas pu charger cette page¦Non siamo riusciti a caricare questa pagina
Comprueba tu conexión e inténtalo de nuevo. Si sigue sin cargar, escríbenos y te atendemos al momento.¦Check your connection and try again. If it still won't load, message us and we'll help you right away.¦Prüfen Sie Ihre Verbindung und versuchen Sie es erneut. Wenn es weiterhin nicht lädt, schreiben Sie uns – wir helfen Ihnen sofort.¦Vérifiez votre connexion et réessayez. Si la page ne se charge toujours pas, écrivez-nous et nous vous aidons immédiatement.¦Controlla la connessione e riprova. Se continua a non caricarsi, scrivici e ti aiutiamo subito.
Escríbenos por WhatsApp¦Message us on WhatsApp¦Schreiben Sie uns auf WhatsApp¦Écrivez-nous sur WhatsApp¦Scrivici su WhatsApp
Reintentar¦Retry¦Erneut versuchen¦Réessayer¦Riprova
Explorar¦Explore¦Entdecken¦Explorer¦Esplora
A medida¦Tailor-made¦Maßgeschneidert¦Sur mesure¦Su misura
Mis reservas¦My bookings¦Meine Buchungen¦Mes réservations¦Le mie prenotazioni
Soy proveedor¦I'm a provider¦Für Anbieter¦Je suis prestataire¦Sono un fornitore
Panel proveedor¦Provider panel¦Anbieterbereich¦Espace prestataire¦Area fornitore
Plataforma¦Platform¦Plattform¦Plateforme¦Piattaforma
Entrar¦Sign in¦Anmelden¦Se connecter¦Accedi
Salir¦Sign out¦Abmelden¦Se déconnecter¦Esci
Idioma¦Language¦Sprache¦Langue¦Lingua
Cargando…¦Loading…¦Wird geladen…¦Chargement…¦Caricamento…
Página no encontrada¦Page not found¦Seite nicht gefunden¦Page introuvable¦Pagina non trovata
No se ha podido cargar esta página.¦This page could not be loaded.¦Diese Seite konnte nicht geladen werden.¦Impossible de charger cette page.¦Impossibile caricare questa pagina.
No se ha podido completar¦That could not be completed¦Das konnte nicht abgeschlossen werden¦Impossible de terminer l'opération¦Impossibile completare l'operazione
Volver al catálogo¦Back to the catalogue¦Zurück zum Katalog¦Retour au catalogue¦Torna al catalogo
Buscar¦Search¦Suchen¦Rechercher¦Cerca
@Villa, catamarán, Maybach, masaje…¦Villa, catamaran, Maybach, massage…¦Villa, Katamaran, Maybach, Massage…¦Villa, catamaran, Maybach, massage…¦Villa, catamarano, Maybach, massaggio…
@Categorías¦Categories¦Kategorien¦Catégories¦Categorie
@Principal¦Main¦Hauptmenü¦Principal¦Principale
@Ibiza al atardecer con un velero frente a Es Vedrà¦Ibiza at sunset with a sailing boat off Es Vedrà¦Ibiza bei Sonnenuntergang mit einem Segelboot vor Es Vedrà¦Ibiza au coucher du soleil avec un voilier face à Es Vedrà¦Ibiza al tramonto con una barca a vela davanti a Es Vedrà
Todo¦All¦Alle¦Tout¦Tutto
No hay servicios con esa búsqueda.¦No services match that search.¦Keine Angebote für diese Suche.¦Aucun service ne correspond à cette recherche.¦Nessun servizio corrisponde alla ricerca.
Sin coste de reserva¦No booking fee¦Keine Buchungsgebühr¦Sans frais de réservation¦Nessun costo di prenotazione
Sin coste¦Free¦Kostenlos¦Gratuit¦Gratis
noche¦night¦Nacht¦nuit¦notte
noches¦nights¦Nächte¦nuits¦notti
día¦day¦Tag¦jour¦giorno
días¦days¦Tage¦jours¦giorni
hora¦hour¦Stunde¦heure¦ora
horas¦hours¦Stunden¦heures¦ore
persona¦person¦Person¦personne¦persona
personas¦people¦Personen¦personnes¦persone
trayecto¦trip¦Fahrt¦trajet¦tragitto
trayectos¦trips¦Fahrten¦trajets¦tragitti
mesa¦table¦Tisch¦table¦tavolo
mesas¦tables¦Tische¦tables¦tavoli
salida¦outing¦Ausfahrt¦sortie¦uscita
salidas¦outings¦Ausfahrten¦sorties¦uscite
servicio¦service¦Leistung¦prestation¦servizio
servicios¦services¦Leistungen¦prestations¦servizi
sin coste¦free¦kostenlos¦gratuit¦gratis
Villas¦Villas¦Villen¦Villas¦Ville
Barcos¦Boats¦Boote¦Bateaux¦Barche
Reserva como agencia: primero cobra al cliente (propuesta pagada) y solo después paga la mesa o las entradas al establecimiento. Si el cliente cancela antes de pagar, V Concierge no habrá adelantado nada.¦Agency booking: first charge the client (paid proposal) and only then pay the venue for the table or tickets. If the client cancels before paying, V Concierge won't have advanced anything.¦Buchung als Agentur: zuerst beim Kunden kassieren (bezahltes Angebot) und erst danach den Tisch oder die Tickets beim Betrieb bezahlen. Storniert der Kunde vor der Zahlung, hat V Concierge nichts vorgestreckt.¦Réservation en tant qu'agence : encaissez d'abord le client (proposition payée), puis seulement ensuite payez la table ou les billets à l'établissement. Si le client annule avant de payer, V Concierge n'aura rien avancé.¦Prenotazione come agenzia: prima incassa dal cliente (proposta pagata) e solo dopo paga il tavolo o i biglietti al locale. Se il cliente annulla prima di pagare, V Concierge non avrà anticipato nulla.
Yates y barcos¦Yachts and boats¦Yachten und Boote¦Yachts et bateaux¦Yacht e barche
Cuenta para cobrar¦Payout account¦Auszahlungskonto¦Compte de versement¦Conto per gli incassi
V Concierge te paga por transferencia bancaria a esta cuenta. Solo la ven las personas que gestionan tu empresa y la administración de V Concierge.¦V Concierge pays you by bank transfer to this account. Only the people who manage your company and the V Concierge administration can see it.¦V Concierge zahlt Ihnen per Banküberweisung auf dieses Konto. Nur die Personen, die Ihr Unternehmen verwalten, und die Verwaltung von V Concierge sehen es.¦V Concierge vous paie par virement sur ce compte. Seules les personnes qui gèrent votre entreprise et l’administration de V Concierge peuvent le voir.¦V Concierge ti paga con bonifico su questo conto. Lo vedono solo le persone che gestiscono la tua azienda e l’amministrazione di V Concierge.
Todavía no has guardado la cuenta para cobrar. Sin ella no podemos pagarte por transferencia.¦You have not saved your payout account yet. Without it we cannot pay you by transfer.¦Sie haben noch kein Auszahlungskonto gespeichert. Ohne Konto können wir nicht überweisen.¦Vous n’avez pas encore enregistré de compte de versement. Sans lui, nous ne pouvons pas vous payer par virement.¦Non hai ancora salvato il conto per gli incassi. Senza, non possiamo pagarti con bonifico.
Cambiar la cuenta¦Change the account¦Konto ändern¦Modifier le compte¦Cambia il conto
Añadir la cuenta¦Add the account¦Konto hinzufügen¦Ajouter le compte¦Aggiungi il conto
Titular de la cuenta¦Account holder¦Kontoinhaber¦Titulaire du compte¦Intestatario del conto
(opcional; obligatorio para cuentas de fuera de la zona SEPA)¦(optional; required for accounts outside the SEPA area)¦(optional; Pflicht für Konten außerhalb des SEPA-Raums)¦(facultatif ; obligatoire pour les comptes hors zone SEPA)¦(facoltativo; obbligatorio per conti fuori dall’area SEPA)
Guardar la cuenta¦Save the account¦Konto speichern¦Enregistrer le compte¦Salva il conto
Cargando la cuenta para cobrar…¦Loading the payout account…¦Auszahlungskonto wird geladen…¦Chargement du compte de versement…¦Caricamento del conto…
El IBAN no es correcto. Revísalo.¦The IBAN is not correct. Please check it.¦Die IBAN ist nicht korrekt. Bitte prüfen.¦L’IBAN n’est pas correct. Vérifiez-le.¦L’IBAN non è corretto. Controllalo.
Cuenta para cobrar guardada¦Payout account saved¦Auszahlungskonto gespeichert¦Compte de versement enregistré¦Conto per gli incassi salvato
@Razón social de la empresa¦Company legal name¦Firmenname¦Raison sociale de l’entreprise¦Ragione sociale dell’azienda
Preparar la remesa SEPA de lo pendiente¦Prepare the SEPA batch for pending payouts¦SEPA-Sammelauftrag für Offenes vorbereiten¦Préparer la remise SEPA des paiements en attente¦Prepara la distinta SEPA dei pagamenti in sospeso
La remesa es un fichero que se sube a la banca online de V Concierge para hacer todas las transferencias de una vez; el banco pide tu firma para enviarlas. Después, marca cada liquidación como pagada con la referencia de la remesa.¦The batch is a file you upload to V Concierge’s online banking to make all transfers at once; the bank asks for your signature to send them. Then mark each settlement as paid with the batch reference.¦Der Sammelauftrag ist eine Datei, die im Onlinebanking von V Concierge hochgeladen wird, um alle Überweisungen auf einmal auszuführen; die Bank verlangt Ihre Freigabe. Danach jede Abrechnung mit der Referenz als bezahlt markieren.¦La remise est un fichier à importer dans la banque en ligne de V Concierge pour faire tous les virements en une fois ; la banque demande votre signature. Ensuite, marquez chaque règlement comme payé avec la référence de la remise.¦La distinta è un file da caricare nell’home banking di V Concierge per fare tutti i bonifici insieme; la banca chiede la tua firma. Poi segna ogni liquidazione come pagata con il riferimento della distinta.
IVA incluido¦VAT included¦inkl. MwSt.¦TVA incluse¦IVA inclusa
base¦base¦Basis¦base¦imponibile
Exento de IVA¦VAT exempt¦MwSt.-befreit¦Exonéré de TVA¦Esente IVA
Orden de atención: V Beyond, V Black, V Corporate, V Select y, después, clientes sin suscripción. Dentro de cada grupo, lo urgente y lo más antiguo primero.¦Order of attention: V Beyond, V Black, V Corporate, V Select, then clients without a membership. Within each group, urgent and oldest first.¦Bearbeitungsreihenfolge: V Beyond, V Black, V Corporate, V Select, danach Kunden ohne Mitgliedschaft. Innerhalb jeder Gruppe zuerst Dringendes und Ältestes.¦Ordre de traitement : V Beyond, V Black, V Corporate, V Select, puis les clients sans abonnement. Dans chaque groupe, l’urgent et le plus ancien d’abord.¦Ordine di gestione: V Beyond, V Black, V Corporate, V Select e poi i clienti senza abbonamento. In ogni gruppo, prima l’urgente e il più vecchio.
Orden de atención: V Beyond, V Black, V Corporate, V Select y, después, clientes sin suscripción.¦Order of attention: V Beyond, V Black, V Corporate, V Select, then clients without a membership.¦Bearbeitungsreihenfolge: V Beyond, V Black, V Corporate, V Select, danach Kunden ohne Mitgliedschaft.¦Ordre de traitement : V Beyond, V Black, V Corporate, V Select, puis les clients sans abonnement.¦Ordine di gestione: V Beyond, V Black, V Corporate, V Select e poi i clienti senza abbonamento.
Cuota anual.¦Annual fee.¦Jahresbeitrag.¦Cotisation annuelle.¦Quota annuale.
Acceso exclusivo a los mejores eventos y servicios de cada país¦Exclusive access to the best events and services in each country¦Exklusiver Zugang zu den besten Events und Services in jedem Land¦Accès exclusif aux meilleurs événements et services de chaque pays¦Accesso esclusivo ai migliori eventi e servizi di ogni paese
Atención personalizada directa, sin intermediarios¦Direct personal attention, with no intermediaries¦Direkte persönliche Betreuung, ohne Zwischenstellen¦Attention personnalisée directe, sans intermédiaires¦Attenzione personalizzata diretta, senza intermediari
«Lo que necesites»: pide cualquier cosa, con confidencialidad absoluta¦“Anything you need”: ask for anything, in complete confidence¦„Alles, was Sie brauchen“: Fragen Sie nach allem, absolut vertraulich¦« Tout ce dont vous avez besoin » : demandez n’importe quoi, en toute confidentialité¦«Tutto ciò che ti serve»: chiedi qualsiasi cosa, con assoluta riservatezza
Comisión V Concierge¦V Concierge commission¦Provision V Concierge¦Commission V Concierge¦Commissione V Concierge
sobre¦on¦auf¦sur¦su
sin IVA¦excl. VAT¦ohne MwSt.¦HT¦IVA esclusa
IVA de la comisión¦VAT on the commission¦MwSt. auf die Provision¦TVA sur la commission¦IVA sulla commissione
Precio con IVA incluido. IVA del servicio:¦Price including VAT. Service VAT:¦Preis inklusive MwSt. MwSt. der Leistung:¦Prix TTC. TVA du service :¦Prezzo IVA inclusa. IVA del servizio:
la comisión de V Concierge se calcula sobre el precio sin IVA. Si el IVA no es correcto, escríbenos.¦the V Concierge commission is calculated on the price excluding VAT. If the VAT is wrong, write to us.¦die Provision von V Concierge wird auf den Preis ohne MwSt. berechnet. Wenn die MwSt. nicht stimmt, schreiben Sie uns.¦la commission de V Concierge est calculée sur le prix hors TVA. Si la TVA n’est pas correcte, écrivez-nous.¦la commissione di V Concierge si calcola sul prezzo senza IVA. Se l’IVA non è corretta, scrivici.
sobre el precio sin IVA¦on the price excluding VAT¦auf den Preis ohne MwSt.¦sur le prix hors TVA¦sul prezzo senza IVA
Comisión e IVA por categoría¦Commission and VAT by category¦Provision und MwSt. nach Kategorie¦Commission et TVA par catégorie¦Commissione e IVA per categoria
Todas las comisiones, de V Concierge y de los colaboradores, se calculan sobre el precio sin IVA: precio ÷ (1 + IVA del servicio) × comisión. Después se suma el 21 % de IVA de la factura de comisión. Los tipos de IVA son orientativos: confírmalos con la gestoría. Solo afectan a reservas nuevas.¦All commissions, for V Concierge and for partners, are calculated on the price excluding VAT: price ÷ (1 + service VAT) × commission. The 21% VAT of the commission invoice is then added. VAT rates are indicative: confirm them with the accountant. They only apply to new bookings.¦Alle Provisionen, für V Concierge und für Partner, werden auf den Preis ohne MwSt. berechnet: Preis ÷ (1 + MwSt. der Leistung) × Provision. Danach kommen 21 % MwSt. der Provisionsrechnung hinzu. Die MwSt.-Sätze sind Richtwerte: mit dem Steuerberater bestätigen. Sie gelten nur für neue Buchungen.¦Toutes les commissions, de V Concierge et des partenaires, sont calculées sur le prix hors TVA : prix ÷ (1 + TVA du service) × commission. On ajoute ensuite les 21 % de TVA de la facture de commission. Les taux de TVA sont indicatifs : à confirmer avec le cabinet comptable. Ils ne s’appliquent qu’aux nouvelles réservations.¦Tutte le commissioni, di V Concierge e dei collaboratori, si calcolano sul prezzo senza IVA: prezzo ÷ (1 + IVA del servizio) × commissione. Poi si aggiunge il 21 % di IVA della fattura di commissione. Le aliquote IVA sono indicative: confermale con il commercialista. Valgono solo per le nuove prenotazioni.
Comisión por defecto %¦Default commission %¦Standardprovision %¦Commission par défaut %¦Commissione predefinita %
IVA del servicio¦Service VAT¦MwSt. der Leistung¦TVA du service¦IVA del servizio
El de la categoría¦Category default¦Wie die Kategorie¦Celle de la catégorie¦Quella della categoria
Comisión de la categoría guardada¦Category commission saved¦Provision der Kategorie gespeichert¦Commission de la catégorie enregistrée¦Commissione della categoria salvata
IVA de la categoría guardado¦Category VAT saved¦MwSt. der Kategorie gespeichert¦TVA de la catégorie enregistrée¦IVA della categoria salvata
IVA del servicio guardado¦Service VAT saved¦MwSt. der Leistung gespeichert¦TVA du service enregistrée¦IVA del servizio salvata
Pon un porcentaje¦Enter a percentage¦Gib einen Prozentsatz ein¦Indique un pourcentage¦Inserisci una percentuale
Estamos procesando tu solicitud. En cuanto tu mesa o tus entradas estén confirmadas, te llegarán todos los datos de tu reserva y los códigos QR para presentarlos en la puerta. Desde este momento la reserva ya no se puede cancelar.¦We are processing your request. As soon as your table or tickets are confirmed, you will receive all your booking details and the QR codes to show at the door. From now on this booking can no longer be cancelled.¦Wir bearbeiten Ihre Anfrage. Sobald Ihr Tisch oder Ihre Tickets bestätigt sind, erhalten Sie alle Buchungsdaten und die QR-Codes zum Vorzeigen am Eingang. Ab jetzt kann die Buchung nicht mehr storniert werden.¦Nous traitons votre demande. Dès que votre table ou vos billets seront confirmés, vous recevrez tous les détails de votre réservation et les codes QR à présenter à l’entrée. À partir de maintenant, la réservation ne peut plus être annulée.¦Stiamo elaborando la tua richiesta. Appena il tuo tavolo o i tuoi biglietti saranno confermati, riceverai tutti i dati della prenotazione e i codici QR da mostrare all’ingresso. Da questo momento la prenotazione non può più essere annullata.
Cuando el cliente haya pagado la propuesta, pulsa aquí antes de pagar la mesa o las entradas. Desde ese momento el cliente ya no podrá cancelar y verá que su reserva se está procesando.¦Once the client has paid the proposal, press here before paying for the table or tickets. From then on the client can no longer cancel and will see that their booking is being processed.¦Sobald der Kunde das Angebot bezahlt hat, hier klicken, bevor Sie den Tisch oder die Tickets bezahlen. Ab dann kann der Kunde nicht mehr stornieren und sieht, dass seine Buchung bearbeitet wird.¦Une fois la proposition payée par le client, cliquez ici avant de payer la table ou les billets. Dès lors, le client ne pourra plus annuler et verra que sa réservation est en cours de traitement.¦Quando il cliente ha pagato la proposta, premi qui prima di pagare il tavolo o i biglietti. Da quel momento il cliente non potrà più annullare e vedrà che la sua prenotazione è in lavorazione.
Empezar a pagar al establecimiento¦Start paying the venue¦Zahlung an das Lokal beginnen¦Commencer à payer l’établissement¦Inizia a pagare il locale
Pago al establecimiento en curso desde el¦Payment to the venue in progress since¦Zahlung an das Lokal läuft seit¦Paiement à l’établissement en cours depuis le¦Pagamento al locale in corso dal
El cliente ya no puede cancelar.¦The client can no longer cancel.¦Der Kunde kann nicht mehr stornieren.¦Le client ne peut plus annuler.¦Il cliente non può più annullare.
Pago al establecimiento iniciado: el cliente ya no puede cancelar¦Payment to the venue started: the client can no longer cancel¦Zahlung an das Lokal begonnen: Der Kunde kann nicht mehr stornieren¦Paiement à l’établissement commencé : le client ne peut plus annuler¦Pagamento al locale iniziato: il cliente non può più annullare
Tu solicitud se está procesando con el establecimiento y ya no se puede cancelar desde la web. Escríbenos si necesitas ayuda.¦Your request is being processed with the venue and can no longer be cancelled online. Write to us if you need help.¦Ihre Anfrage wird mit dem Lokal bearbeitet und kann online nicht mehr storniert werden. Schreiben Sie uns, wenn Sie Hilfe brauchen.¦Votre demande est en cours de traitement avec l’établissement et ne peut plus être annulée en ligne. Écrivez-nous si vous avez besoin d’aide.¦La tua richiesta è in lavorazione con il locale e non può più essere annullata online. Scrivici se hai bisogno di aiuto.
Mesas VIP¦VIP tables¦VIP-Tische¦Tables VIP¦Tavoli VIP
Restaurantes¦Restaurants¦Restaurants¦Restaurants¦Ristoranti
Hoteles¦Hotels¦Hotels¦Hôtels¦Hotel
Coches¦Cars¦Autos¦Voitures¦Auto
Chófer¦Chauffeur¦Chauffeur¦Chauffeur¦Autista
Bienestar¦Wellness¦Wellness¦Bien-être¦Benessere
Actividades¦Activities¦Aktivitäten¦Activités¦Attività
Seguridad¦Security¦Sicherheit¦Sécurité¦Sicurezza
Tiendas de lujo¦Luxury boutiques¦Luxusboutiquen¦Boutiques de luxe¦Boutique di lusso
Vuelos privados¦Private jets¦Privatflüge¦Vols privés¦Voli privati
Toda la isla¦Whole island¦Ganze Insel¦Toute l'île¦Tutta l'isola
A domicilio¦At your place¦Bei Ihnen vor Ort¦À domicile¦A domicilio
Entrega en tu villa u hotel¦Delivered to your villa or hotel¦Lieferung an Villa oder Hotel¦Livrée à votre villa ou hôtel¦Consegna in villa o in hotel
Playa o villa¦Beach or villa¦Strand oder Villa¦Plage ou villa¦Spiaggia o villa
En tu villa¦At your villa¦In Ihrer Villa¦Dans votre villa¦Nella tua villa
Aeropuerto de Ibiza¦Ibiza Airport¦Flughafen Ibiza¦Aéroport d'Ibiza¦Aeroporto di Ibiza
Ibiza ciudad¦Ibiza Town¦Ibiza-Stadt¦Ibiza Ville¦Ibiza città
← Catálogo¦← Catalogue¦← Katalog¦← Catalogue¦← Catalogo
Servicio no disponible¦Service not available¦Angebot nicht verfügbar¦Service indisponible¦Servizio non disponibile
Cancelación¦Cancellation¦Stornierung¦Annulation¦Cancellazione
Reservar¦Book¦Buchen¦Réserver¦Prenota
Llegada¦Arrival¦Anreise¦Arrivée¦Arrivo
Salida¦Departure¦Abreise¦Départ¦Partenza
Fecha¦Date¦Datum¦Date¦Data
Hora¦Time¦Uhrzeit¦Heure¦Ora
Horas¦Hours¦Stunden¦Heures¦Ore
Personas¦Guests¦Personen¦Personnes¦Persone
Extras¦Extras¦Extras¦Extras¦Extra
Notas para el proveedor¦Notes for the provider¦Hinweise für den Anbieter¦Notes pour le prestataire¦Note per il fornitore
@Hora de llegada, alergias, ocasión especial…¦Arrival time, allergies, special occasion…¦Ankunftszeit, Allergien, besonderer Anlass…¦Heure d'arrivée, allergies, occasion spéciale…¦Orario di arrivo, allergie, occasione speciale…
Elige fecha para ver el precio.¦Choose a date to see the price.¦Wählen Sie ein Datum, um den Preis zu sehen.¦Choisissez une date pour voir le prix.¦Scegli una data per vedere il prezzo.
Elige llegada y salida.¦Choose arrival and departure.¦Wählen Sie An- und Abreise.¦Choisissez l'arrivée et le départ.¦Scegli arrivo e partenza.
Elige llegada y salida¦Choose arrival and departure¦Wählen Sie An- und Abreise¦Choisissez l'arrivée et le départ¦Scegli arrivo e partenza
Elige fecha y hora.¦Choose date and time.¦Wählen Sie Datum und Uhrzeit.¦Choisissez la date et l'heure.¦Scegli data e ora.
Elige fecha y hora¦Choose date and time¦Wählen Sie Datum und Uhrzeit¦Choisissez la date et l'heure¦Scegli data e ora
Solicitar reserva¦Request booking¦Buchung anfragen¦Demander la réservation¦Richiedi prenotazione
No se cobra nada ahora. El proveedor confirma disponibilidad y después te llega el pago.¦Nothing is charged now. The provider confirms availability and then you receive the payment request.¦Es wird jetzt nichts berechnet. Der Anbieter bestätigt die Verfügbarkeit, danach erhalten Sie die Zahlungsaufforderung.¦Rien n'est débité maintenant. Le prestataire confirme la disponibilité, puis vous recevez la demande de paiement.¦Non addebitiamo nulla ora. Il fornitore conferma la disponibilità e poi ricevi la richiesta di pagamento.
Reserva¦Booking¦Buchung¦Réservation¦Prenotazione
Total¦Total¦Gesamt¦Total¦Totale
Cancelación gratuita¦Free cancellation¦Kostenlose Stornierung¦Annulation gratuite¦Cancellazione gratuita
El viaje¦The trip¦Die Reise¦Le séjour¦Il viaggio
Adultos¦Adults¦Erwachsene¦Adultes¦Adulti
Niños¦Children¦Kinder¦Enfants¦Bambini
Presupuesto aproximado (€)¦Approximate budget (€)¦Ungefähres Budget (€)¦Budget approximatif (€)¦Budget indicativo (€)
Ocasión¦Occasion¦Anlass¦Occasion¦Occasione
Vacaciones¦Holiday¦Urlaub¦Vacances¦Vacanza
Cumpleaños¦Birthday¦Geburtstag¦Anniversaire¦Compleanno
Aniversario o luna de miel¦Anniversary or honeymoon¦Jahrestag oder Flitterwochen¦Anniversaire de mariage ou lune de miel¦Anniversario o luna di miele
Boda¦Wedding¦Hochzeit¦Mariage¦Matrimonio
Despedida¦Hen or stag party¦Junggesellenabschied¦Enterrement de vie de célibataire¦Addio al celibato o nubilato
Viaje de empresa¦Company trip¦Firmenreise¦Voyage d'entreprise¦Viaggio aziendale
Otra¦Other¦Anderer¦Autre¦Altro
Mi cuenta¦My account¦Mein Konto¦Mon compte¦Il mio account
Pagos¦Payments¦Zahlungen¦Paiements¦Pagamenti
Saldo V Concierge¦V Concierge balance¦V-Concierge-Guthaben¦Solde V Concierge¦Saldo V Concierge
Favoritos¦Favourites¦Favoriten¦Favoris¦Preferiti
Mi concierge¦My concierge¦Mein Concierge¦Mon concierge¦Il mio concierge
Datos personales¦Personal details¦Persönliche Daten¦Données personnelles¦Dati personali
Notificaciones e idioma¦Notifications and language¦Benachrichtigungen und Sprache¦Notifications et langue¦Notifiche e lingua
Contraseña y seguridad¦Password and security¦Passwort und Sicherheit¦Mot de passe et sécurité¦Password e sicurezza
Invita a un amigo¦Invite a friend¦Freunde einladen¦Inviter un ami¦Invita un amico
Ayuda¦Help¦Hilfe¦Aide¦Aiuto
Reportar un error¦Report a problem¦Fehler melden¦Signaler un problème¦Segnala un errore
Privacidad y datos¦Privacy and data¦Datenschutz und Daten¦Confidentialité et données¦Privacy e dati
Privacidad¦Privacy¦Datenschutz¦Confidentialité¦Privacy
Política de privacidad¦Privacy policy¦Datenschutzerklärung¦Politique de confidentialité¦Informativa sulla privacy
Eliminar mi cuenta¦Delete my account¦Mein Konto löschen¦Supprimer mon compte¦Elimina il mio account
Activa los avisos y te diremos al momento cuándo se confirma una reserva, cuándo se paga o cuándo tienes un mensaje.¦Turn on notifications and we will tell you the moment a booking is confirmed, paid or you have a message.¦Aktivieren Sie Benachrichtigungen, und wir informieren Sie sofort, wenn eine Buchung bestätigt oder bezahlt ist oder Sie eine Nachricht haben.¦Activez les notifications et nous vous préviendrons dès qu'une réservation est confirmée ou payée, ou que vous avez un message.¦Attiva le notifiche e ti avviseremo subito quando una prenotazione è confermata o pagata, o quando hai un messaggio.
Activar avisos¦Turn on notifications¦Benachrichtigungen aktivieren¦Activer les notifications¦Attiva le notifiche
Ahora no¦Not now¦Jetzt nicht¦Pas maintenant¦Non ora
Desactivar avisos¦Turn off notifications¦Benachrichtigungen deaktivieren¦Désactiver les notifications¦Disattiva le notifiche
Avisos en este dispositivo¦Notifications on this device¦Benachrichtigungen auf diesem Gerät¦Notifications sur cet appareil¦Notifiche su questo dispositivo
Reserva confirmada, pago recibido, cancelaciones y mensajes de tu concierge o de nuestra oficina, al momento.¦Booking confirmed, payment received, cancellations and messages from your concierge or our office, instantly.¦Buchung bestätigt, Zahlung erhalten, Stornierungen und Nachrichten Ihres Concierge oder unseres Büros – sofort.¦Réservation confirmée, paiement reçu, annulations et messages de votre concierge ou de notre bureau, instantanément.¦Prenotazione confermata, pagamento ricevuto, cancellazioni e messaggi del tuo concierge o del nostro ufficio, all'istante.
Este navegador no admite avisos. En iPhone, añade primero V Concierge a la pantalla de inicio y ábrela desde ahí.¦This browser does not support notifications. On iPhone, first add V Concierge to your home screen and open it from there.¦Dieser Browser unterstützt keine Benachrichtigungen. Fügen Sie V Concierge auf dem iPhone zuerst zum Home-Bildschirm hinzu und öffnen Sie es von dort.¦Ce navigateur ne prend pas en charge les notifications. Sur iPhone, ajoutez d'abord V Concierge à l'écran d'accueil et ouvrez-le depuis là.¦Questo browser non supporta le notifiche. Su iPhone, aggiungi prima V Concierge alla schermata Home e aprilo da lì.
Los avisos están bloqueados para esta web. Actívalos en los ajustes del navegador o del móvil.¦Notifications are blocked for this site. Allow them in your browser or phone settings.¦Benachrichtigungen sind für diese Website blockiert. Erlauben Sie sie in den Browser- oder Handyeinstellungen.¦Les notifications sont bloquées pour ce site. Autorisez-les dans les réglages du navigateur ou du téléphone.¦Le notifiche sono bloccate per questo sito. Consentile nelle impostazioni del browser o del telefono.
Avisos activados en este dispositivo¦Notifications turned on for this device¦Benachrichtigungen auf diesem Gerät aktiviert¦Notifications activées sur cet appareil¦Notifiche attivate su questo dispositivo
Avisos desactivados en este dispositivo¦Notifications turned off for this device¦Benachrichtigungen auf diesem Gerät deaktiviert¦Notifications désactivées sur cet appareil¦Notifiche disattivate su questo dispositivo
Cerrar sesión¦Sign out¦Abmelden¦Se déconnecter¦Esci
@Mi cuenta¦My account¦Mein Konto¦Mon compte¦Il mio account
Hola¦Hello¦Hallo¦Bonjour¦Ciao
próximas reservas¦upcoming bookings¦anstehende Buchungen¦réservations à venir¦prossime prenotazioni
pagos pendientes¦pending payments¦offene Zahlungen¦paiements en attente¦pagamenti in sospeso
saldo V Concierge¦V Concierge balance¦V-Concierge-Guthaben¦solde V Concierge¦saldo V Concierge
sin membresía¦no membership¦keine Mitgliedschaft¦sans adhésion¦nessuna membership
Próximas reservas¦Upcoming bookings¦Anstehende Buchungen¦Réservations à venir¦Prossime prenotazioni
No tienes reservas próximas.¦You have no upcoming bookings.¦Sie haben keine anstehenden Buchungen.¦Vous n'avez pas de réservation à venir.¦Non hai prenotazioni in programma.
o¦or¦oder¦ou¦o
pide un plan a medida¦ask for a tailor-made plan¦fragen Sie einen maßgeschneiderten Plan an¦demandez un programme sur mesure¦chiedi un piano su misura
pagado¦paid¦bezahlt¦payé¦pagato
pendiente de pago¦awaiting payment¦Zahlung ausstehend¦en attente de paiement¦in attesa di pagamento
Importe¦Amount¦Betrag¦Montant¦Importo
Pagar¦Pay¦Bezahlen¦Payer¦Paga
Todavía no tienes pagos.¦You have no payments yet.¦Sie haben noch keine Zahlungen.¦Vous n'avez pas encore de paiement.¦Non hai ancora pagamenti.
Los pagos se hacen con Stripe: tarjeta (Visa, Mastercard, American Express), Apple Pay, Google Pay, PayPal, Link, Revolut Pay o Bizum. V Concierge no guarda los datos de tu tarjeta.¦Payments are made with Stripe: card (Visa, Mastercard, American Express), Apple Pay, Google Pay, PayPal, Link, Revolut Pay or Bizum. V Concierge does not store your card details.¦Zahlungen laufen über Stripe: Karte (Visa, Mastercard, American Express), Apple Pay, Google Pay, PayPal, Link, Revolut Pay oder Bizum. V Concierge speichert Ihre Kartendaten nicht.¦Les paiements passent par Stripe : carte (Visa, Mastercard, American Express), Apple Pay, Google Pay, PayPal, Link, Revolut Pay ou Bizum. V Concierge ne conserve pas vos données de carte.¦I pagamenti avvengono con Stripe: carta (Visa, Mastercard, American Express), Apple Pay, Google Pay, PayPal, Link, Revolut Pay o Bizum. V Concierge non conserva i dati della tua carta.
saldo disponible¦available balance¦verfügbares Guthaben¦solde disponible¦saldo disponibile
Cada reserva completada suma a tu saldo el porcentaje de tu membresía. Para usar tu saldo, abre una reserva pendiente de pago y pulsa «Usar mi saldo».¦Every completed booking adds your membership percentage to your balance. To use your balance, open a booking awaiting payment and press "Use my balance".¦Jede abgeschlossene Buchung schreibt Ihrem Guthaben den Prozentsatz Ihrer Mitgliedschaft gut. Um Ihr Guthaben zu nutzen, öffnen Sie eine Buchung, die auf Zahlung wartet, und tippen Sie auf „Mein Guthaben nutzen“.¦Chaque réservation terminée ajoute à votre solde le pourcentage de votre adhésion. Pour utiliser votre solde, ouvrez une réservation en attente de paiement et appuyez sur « Utiliser mon solde ».¦Ogni prenotazione completata aggiunge al tuo saldo la percentuale della tua membership. Per usare il saldo, apri una prenotazione in attesa di pagamento e premi «Usa il mio saldo».
Con una membresía, cada reserva completada suma a tu saldo entre el 2 % y el 5 %. Para usar tu saldo, abre una reserva pendiente de pago y pulsa «Usar mi saldo».¦With a membership, every completed booking adds 2% to 5% to your balance. To use your balance, open a booking awaiting payment and press "Use my balance".¦Mit einer Mitgliedschaft schreibt jede abgeschlossene Buchung Ihrem Guthaben 2 bis 5 % gut. Um Ihr Guthaben zu nutzen, öffnen Sie eine Buchung, die auf Zahlung wartet, und tippen Sie auf „Mein Guthaben nutzen“.¦Avec une adhésion, chaque réservation terminée ajoute entre 2 % et 5 % à votre solde. Pour utiliser votre solde, ouvrez une réservation en attente de paiement et appuyez sur « Utiliser mon solde ».¦Con una membership, ogni prenotazione completata aggiunge al tuo saldo dal 2% al 5%. Per usare il saldo, apri una prenotazione in attesa di pagamento e premi «Usa il mio saldo».
Ver membresías¦See memberships¦Mitgliedschaften ansehen¦Voir les adhésions¦Vedi le membership
Movimientos¦Transactions¦Bewegungen¦Mouvements¦Movimenti
Todavía no hay movimientos.¦No transactions yet.¦Noch keine Bewegungen.¦Pas encore de mouvements.¦Ancora nessun movimento.
Aún no tienes favoritos. Pulsa el corazón junto al nombre de cualquier servicio.¦No favourites yet. Tap the heart next to the name of any service.¦Noch keine Favoriten. Tippen Sie auf das Herz neben dem Namen eines Angebots.¦Aucun favori pour le moment. Touchez le cœur à côté du nom d'un service.¦Nessun preferito per ora. Tocca il cuore accanto al nome di un servizio.
Guardar en favoritos¦Save to favourites¦Zu Favoriten¦Ajouter aux favoris¦Salva nei preferiti
♥ En favoritos¦♥ In favourites¦♥ In Favoriten¦♥ Dans vos favoris¦♥ Nei preferiti
Guardado en favoritos¦Saved to favourites¦Zu Favoriten hinzugefügt¦Ajouté aux favoris¦Salvato nei preferiti
Quitado de favoritos¦Removed from favourites¦Aus Favoriten entfernt¦Retiré des favoris¦Rimosso dai preferiti
Quitar de favoritos¦Remove from favourites¦Aus Favoriten entfernen¦Retirer des favoris¦Rimuovi dai preferiti
@Quitar de favoritos¦Remove from favourites¦Aus Favoriten entfernen¦Retirer des favoris¦Rimuovi dai preferiti
@Guardar en favoritos¦Save to favourites¦Zu Favoriten¦Ajouter aux favoris¦Salva nei preferiti
WhatsApp:¦WhatsApp:¦WhatsApp:¦WhatsApp :¦WhatsApp:
Email:¦Email:¦E-Mail:¦E-mail :¦Email:
Tu mensaje¦Your message¦Ihre Nachricht¦Votre message¦Il tuo messaggio
@¿En qué podemos ayudarte?¦How can we help?¦Wie können wir helfen?¦Comment pouvons-nous vous aider ?¦Come possiamo aiutarti?
Enviar a mi concierge¦Send to my concierge¦An meinen Concierge senden¦Envoyer à mon concierge¦Invia al mio concierge
Email de la cuenta¦Account email¦Konto-E-Mail¦E-mail du compte¦Email dell'account
Cambiar email¦Change email¦E-Mail ändern¦Changer d'e-mail¦Cambia email
Te enviaremos un enlace al email nuevo para confirmarlo.¦We'll send a link to the new email to confirm it.¦Wir senden einen Bestätigungslink an die neue E-Mail.¦Nous enverrons un lien de confirmation à la nouvelle adresse.¦Invieremo un link di conferma alla nuova email.
Revisa tu email nuevo para confirmar el cambio¦Check your new email to confirm the change¦Prüfen Sie Ihre neue E-Mail, um die Änderung zu bestätigen¦Consultez votre nouvelle adresse pour confirmer le changement¦Controlla la nuova email per confermare la modifica
Avisos por email de mis reservas y pagos¦Email updates about my bookings and payments¦E-Mail-Hinweise zu meinen Buchungen und Zahlungen¦Avis par e-mail sur mes réservations et paiements¦Avvisi via email su prenotazioni e pagamenti
Quiero recibir ofertas, last minute y novedades¦I want to receive offers, last-minute deals and news¦Ich möchte Angebote, Last-Minute-Deals und Neuigkeiten erhalten¦Je souhaite recevoir des offres, des dernières minutes et des nouveautés¦Voglio ricevere offerte, last minute e novità
Preferencias guardadas¦Preferences saved¦Einstellungen gespeichert¦Préférences enregistrées¦Preferenze salvate
Repite la contraseña¦Repeat the password¦Passwort wiederholen¦Répétez le mot de passe¦Ripeti la password
Cambiar contraseña¦Change password¦Passwort ändern¦Changer le mot de passe¦Cambia password
Sesiones¦Sessions¦Sitzungen¦Sessions¦Sessioni
Si has entrado desde un dispositivo que ya no usas, cierra la sesión en todos.¦If you've signed in on a device you no longer use, sign out everywhere.¦Wenn Sie sich auf einem Gerät angemeldet haben, das Sie nicht mehr nutzen, melden Sie sich überall ab.¦Si vous vous êtes connecté depuis un appareil que vous n'utilisez plus, déconnectez-vous partout.¦Se hai effettuato l'accesso da un dispositivo che non usi più, esci da tutti.
Cerrar sesión en todos los dispositivos¦Sign out of all devices¦Auf allen Geräten abmelden¦Se déconnecter de tous les appareils¦Esci da tutti i dispositivi
Las contraseñas no coinciden¦The passwords don't match¦Die Passwörter stimmen nicht überein¦Les mots de passe ne correspondent pas¦Le password non coincidono
Comparte tu enlace. Cuando tus amigos se registren con él, quedarán asociados a tu cuenta y tu concierge te tendrá en cuenta para regalos y ventajas.¦Share your link. When friends sign up with it, they're linked to your account and your concierge will keep you in mind for gifts and perks.¦Teilen Sie Ihren Link. Wer sich darüber registriert, wird Ihrem Konto zugeordnet, und Ihr Concierge berücksichtigt Sie für Geschenke und Vorteile.¦Partagez votre lien. Les amis qui s'inscrivent avec lui sont associés à votre compte et votre concierge pensera à vous pour des cadeaux et avantages.¦Condividi il tuo link. Gli amici che si registrano con esso vengono associati al tuo account e il tuo concierge ti terrà presente per regali e vantaggi.
Tu enlace¦Your link¦Ihr Link¦Votre lien¦Il tuo link
Copiar enlace¦Copy link¦Link kopieren¦Copier le lien¦Copia link
Enlace copiado¦Link copied¦Link kopiert¦Lien copié¦Link copiato
amigos registrados¦friends signed up¦registrierte Freunde¦amis inscrits¦amici registrati
¿Cuándo se cobra una reserva?¦When is a booking charged?¦Wann wird eine Buchung berechnet?¦Quand une réservation est-elle débitée ?¦Quando viene addebitata una prenotazione?
Nada se cobra al pedirla. Cuando el proveedor la confirma, te aparece el botón «Pagar» en la reserva y te avisamos por email.¦Nothing is charged when you request it. Once the provider confirms, a "Pay" button appears on the booking and we let you know by email.¦Bei der Anfrage wird nichts berechnet. Sobald der Anbieter bestätigt, erscheint bei der Buchung die Schaltfläche „Bezahlen“ und wir informieren Sie per E-Mail.¦Rien n'est débité lors de la demande. Dès que le prestataire confirme, un bouton « Payer » apparaît sur la réservation et nous vous prévenons par e-mail.¦Non si addebita nulla alla richiesta. Quando il fornitore conferma, nella prenotazione compare il pulsante «Paga» e ti avvisiamo via email.
Otro cliente ha pagado antes esta fecha¦Another client paid first for this date¦Ein anderer Kunde hat dieses Datum zuerst bezahlt¦Un autre client a payé cette date avant vous¦Un altro cliente ha pagato prima questa data
No se te ha cobrado nada. Te proponemos opciones parecidas que siguen libres esas fechas.¦You have not been charged. Here are similar options still available on those dates.¦Dir wurde nichts berechnet. Hier sind ähnliche Angebote, die an diesen Tagen noch frei sind.¦Vous n’avez pas été débité. Voici des options similaires encore libres à ces dates.¦Non ti è stato addebitato nulla. Ecco opzioni simili ancora libere in quelle date.
Buscando alternativas…¦Looking for alternatives…¦Wir suchen Alternativen…¦Recherche d’alternatives…¦Cerchiamo alternative…
Hablar con mi concierge¦Talk to my concierge¦Mit meinem Concierge sprechen¦Parler à mon concierge¦Parla con il mio concierge
Ahora mismo no hay otra opción libre esas fechas. Tu concierge te busca una alternativa.¦There is no other option available on those dates right now. Your concierge will find you an alternative.¦Im Moment ist an diesen Tagen keine andere Option frei. Dein Concierge sucht dir eine Alternative.¦Aucune autre option n’est libre à ces dates pour le moment. Votre concierge vous trouvera une alternative.¦Al momento non c’è un’altra opzione libera in quelle date. Il tuo concierge ti troverà un’alternativa.
La página de pago se mantiene abierta 5 minutos.¦The payment page stays open for 5 minutes.¦Die Zahlungsseite bleibt 5 Minuten geöffnet.¦La page de paiement reste ouverte 5 minutes.¦La pagina di pagamento resta aperta 5 minuti.
Para asegurar la plaza es necesario realizar el pago lo antes posible. Hasta que no se paga, la plaza sigue libre: si otro cliente paga antes, podrías perder la reserva.¦To secure your place, please pay as soon as possible. Until it is paid, the place is still available: if another client pays first, you could lose the booking.¦Um den Platz zu sichern, bezahle bitte so bald wie möglich. Solange nicht bezahlt ist, bleibt der Platz frei: Wenn ein anderer Kunde zuerst bezahlt, könntest du die Buchung verlieren.¦Pour garantir votre place, payez le plus tôt possible. Tant que le paiement n’est pas fait, la place reste disponible : si un autre client paie avant vous, vous pourriez perdre la réservation.¦Per assicurarti il posto, paga il prima possibile. Finché non è pagato, il posto resta libero: se un altro cliente paga prima, potresti perdere la prenotazione.
¿Queda asegurada mi reserva cuando el proveedor la confirma?¦Is my booking secured once the provider confirms it?¦Ist meine Buchung gesichert, sobald der Anbieter sie bestätigt?¦Ma réservation est-elle garantie dès que le prestataire la confirme ?¦La mia prenotazione è garantita quando il fornitore la conferma?
Si faltan más de 30 días, la fecha queda guardada para ti hasta que falte un mes para el servicio. A partir de ese momento, y en las reservas para dentro de menos de un mes, la plaza solo se asegura con el pago: si otro cliente paga antes la misma fecha, tu reserva se cancela sin ningún coste. Por eso te avisamos al momento y te recordamos el pago.¦If it is more than 30 days away, the date is held for you until one month before the service. From then on, and for bookings less than a month away, the place is only secured by payment: if another client pays first for the same date, your booking is cancelled at no cost. That is why we notify you straight away and remind you to pay.¦Wenn es noch mehr als 30 Tage sind, bleibt das Datum bis einen Monat vor der Leistung für dich reserviert. Ab dann, und bei Buchungen in weniger als einem Monat, sichert nur die Zahlung den Platz: Bezahlt ein anderer Kunde zuerst für dasselbe Datum, wird deine Buchung kostenlos storniert. Deshalb benachrichtigen wir dich sofort und erinnern dich an die Zahlung.¦S’il reste plus de 30 jours, la date vous est réservée jusqu’à un mois avant le service. Ensuite, et pour les réservations à moins d’un mois, seul le paiement garantit la place : si un autre client paie avant vous pour la même date, votre réservation est annulée sans frais. C’est pourquoi nous vous prévenons tout de suite et vous rappelons de payer.¦Se mancano più di 30 giorni, la data resta riservata per te fino a un mese prima del servizio. Da quel momento, e per le prenotazioni a meno di un mese, solo il pagamento assicura il posto: se un altro cliente paga prima per la stessa data, la tua prenotazione viene annullata senza alcun costo. Per questo ti avvisiamo subito e ti ricordiamo di pagare.
¿Puedo cancelar?¦Can I cancel?¦Kann ich stornieren?¦Puis-je annuler ?¦Posso cancellare?
Si cancelas y te corresponde una devolución, puedes recibirla en tu saldo V Concierge sin gastos (se usa en cualquier reserva y no se reembolsa en dinero) o en tu medio de pago, descontando el gasto de la devolución: lo que nos cobra la entidad de pago por esa operación.¦If you cancel and are due a refund, you can receive it as V Concierge balance at no cost (usable on any booking, not refundable as cash) or to your payment method, minus the refund fee: what the payment provider charges us for that transaction.¦Wenn Sie stornieren und Ihnen eine Erstattung zusteht, können Sie sie kostenlos als V Concierge Guthaben erhalten (für jede Buchung nutzbar, nicht in Geld auszahlbar) oder auf Ihr Zahlungsmittel, abzüglich der Erstattungsgebühr: das, was uns der Zahlungsdienstleister für diesen Vorgang berechnet.¦Si vous annulez et avez droit à un remboursement, vous pouvez le recevoir sans frais sur votre solde V Concierge (utilisable sur toute réservation, non remboursable en argent) ou sur votre moyen de paiement, déduction faite des frais de remboursement : ce que nous facture l'établissement de paiement pour cette opération.¦Se cancelli e ti spetta un rimborso, puoi riceverlo senza costi sul tuo saldo V Concierge (utilizzabile per qualsiasi prenotazione, non rimborsabile in denaro) o sul tuo metodo di pagamento, al netto del costo del rimborso: quanto ci addebita l'istituto di pagamento per quell'operazione.
Devuelto a tu saldo V Concierge, sin gastos¦Returned to your V Concierge balance, no fee¦Ihrem V Concierge Guthaben gutgeschrieben, ohne Gebühr¦Reversé sur votre solde V Concierge, sans frais¦Restituito sul tuo saldo V Concierge, senza costi
Gasto de devolución descontado¦Refund fee deducted¦Erstattungsgebühr abgezogen¦Frais de remboursement déduits¦Costo del rimborso detratto
Gasto de devolución a cargo del proveedor¦Refund fee paid by the provider¦Erstattungsgebühr trägt der Anbieter¦Frais de remboursement à la charge du prestataire¦Costo del rimborso a carico del fornitore
Gasto de devolución a cargo de V Concierge¦Refund fee paid by V Concierge¦Erstattungsgebühr trägt V Concierge¦Frais de remboursement à la charge de V Concierge¦Costo del rimborso a carico di V Concierge
¿Cómo quieres recibir la devolución?¦How would you like to receive your refund?¦Wie möchten Sie die Erstattung erhalten?¦Comment souhaitez-vous recevoir le remboursement ?¦Come vuoi ricevere il rimborso?
Calculando…¦Calculating…¦Wird berechnet…¦Calcul en cours…¦Calcolo in corso…
Cancelar y devolver a mi saldo¦Cancel and refund to my balance¦Stornieren und auf mein Guthaben erstatten¦Annuler et rembourser sur mon solde¦Cancella e rimborsa sul mio saldo
Cancelar y devolver a mi tarjeta¦Cancel and refund to my card¦Stornieren und auf meine Karte erstatten¦Annuler et rembourser sur ma carte¦Cancella e rimborsa sulla mia carta
Devolver a mi saldo¦Refund to my balance¦Auf mein Guthaben erstatten¦Rembourser sur mon solde¦Rimborsa sul mio saldo
Devolver a mi tarjeta¦Refund to my card¦Auf meine Karte erstatten¦Rembourser sur ma carte¦Rimborsa sulla mia carta
Devuelto a tu saldo V Concierge¦Returned to your V Concierge balance¦Ihrem V Concierge Guthaben gutgeschrieben¦Reversé sur votre solde V Concierge¦Restituito sul tuo saldo V Concierge
A tu saldo V Concierge¦To your V Concierge balance¦Auf Ihr V Concierge Guthaben¦Sur votre solde V Concierge¦Sul tuo saldo V Concierge
sin gastos¦no fee¦ohne Gebühr¦sans frais¦senza costi
El saldo de una devolución se usa en cualquier reserva y no se reembolsa en dinero.¦Balance from a refund can be used on any booking and is not refundable as cash.¦Guthaben aus einer Erstattung kann für jede Buchung genutzt werden und wird nicht in Geld ausgezahlt.¦Le solde issu d'un remboursement s'utilise sur toute réservation et n'est pas remboursable en argent.¦Il saldo di un rimborso si usa per qualsiasi prenotazione e non è rimborsabile in denaro.
A tu tarjeta¦To your card¦Auf Ihre Karte¦Sur votre carte¦Sulla tua carta
gasto de devolución¦refund fee¦Erstattungsgebühr¦frais de remboursement¦costo del rimborso
aproximado¦approximate¦ungefähr¦approximatif¦approssimativo
Es lo que nos cobra la entidad de pago por devolver el dinero.¦This is what the payment provider charges us to return the money.¦Das berechnet uns der Zahlungsdienstleister für die Rückzahlung.¦C'est ce que nous facture l'établissement de paiement pour rendre l'argent.¦È quanto ci addebita l'istituto di pagamento per restituire il denaro.
¿Cómo recibo la devolución si cancelo?¦How do I get my refund if I cancel?¦Wie erhalte ich meine Erstattung, wenn ich storniere?¦Comment suis-je remboursé si j'annule ?¦Come ricevo il rimborso se cancello?
Puedes elegir: en tu saldo V Concierge, sin gastos (se usa en cualquier reserva y no se reembolsa en dinero), o en tu tarjeta o medio de pago, descontando el gasto de la devolución, que es lo que nos cobra la entidad de pago por esa operación. Si cancela el proveedor o V Concierge, te devolvemos todo sin gastos.¦You can choose: as V Concierge balance, at no cost (usable on any booking, not refundable as cash), or to your card or payment method, minus the refund fee, which is what the payment provider charges us for that transaction. If the provider or V Concierge cancels, you get everything back at no cost.¦Sie können wählen: als V Concierge Guthaben, kostenlos (für jede Buchung nutzbar, nicht in Geld auszahlbar), oder auf Ihre Karte bzw. Ihr Zahlungsmittel, abzüglich der Erstattungsgebühr, die uns der Zahlungsdienstleister für diesen Vorgang berechnet. Storniert der Anbieter oder V Concierge, erstatten wir alles ohne Kosten.¦Vous pouvez choisir : sur votre solde V Concierge, sans frais (utilisable sur toute réservation, non remboursable en argent), ou sur votre carte ou moyen de paiement, déduction faite des frais de remboursement, c'est-à-dire ce que nous facture l'établissement de paiement pour cette opération. Si le prestataire ou V Concierge annule, nous remboursons tout sans frais.¦Puoi scegliere: sul tuo saldo V Concierge, senza costi (utilizzabile per qualsiasi prenotazione, non rimborsabile in denaro), oppure sulla tua carta o metodo di pagamento, al netto del costo del rimborso, cioè quanto ci addebita l'istituto di pagamento per quell'operazione. Se cancella il fornitore o V Concierge, ti rimborsiamo tutto senza costi.
Servicio con fecha fija: no tiene derecho de desistimiento de 14 días (art. 103 l del TRLGDCU). Si cancelas, se aplica la política de cancelación de esta reserva.¦Fixed-date service: there is no 14-day right of withdrawal (art. 103 l, Spanish Consumer Law). If you cancel, this booking's cancellation policy applies.¦Leistung mit festem Datum: kein 14-tägiges Widerrufsrecht (Art. 103 l, spanisches Verbraucherschutzgesetz). Bei Stornierung gelten die Stornierungsbedingungen dieser Buchung.¦Service à date fixe : pas de droit de rétractation de 14 jours (art. 103 l, loi espagnole sur la consommation). Si vous annulez, la politique d'annulation de cette réservation s'applique.¦Servizio a data fissa: non è previsto il diritto di recesso di 14 giorni (art. 103 l, legge spagnola sui consumatori). Se cancelli, si applica la politica di cancellazione di questa prenotazione.
Transporte de pasajeros con fecha fija: no tiene derecho de desistimiento de 14 días (art. 93 del TRLGDCU). Si cancelas, se aplica la política de cancelación de esta reserva.¦Fixed-date passenger transport: there is no 14-day right of withdrawal (art. 93, Spanish Consumer Law). If you cancel, this booking's cancellation policy applies.¦Personenbeförderung mit festem Datum: kein 14-tägiges Widerrufsrecht (Art. 93, spanisches Verbraucherschutzgesetz). Bei Stornierung gelten die Stornierungsbedingungen dieser Buchung.¦Transport de passagers à date fixe : pas de droit de rétractation de 14 jours (art. 93, loi espagnole sur la consommation). Si vous annulez, la politique d'annulation de cette réservation s'applique.¦Trasporto passeggeri a data fissa: non è previsto il diritto di recesso di 14 giorni (art. 93, legge spagnola sui consumatori). Se cancelli, si applica la politica di cancellazione di questa prenotazione.
Tienes 14 días de derecho de desistimiento desde la reserva. Si pides que el servicio se preste antes y se presta por completo, pierdes ese derecho (art. 103 a del TRLGDCU).¦You have a 14-day right of withdrawal from the booking. If you ask for the service to be provided earlier and it is fully provided, you lose that right (art. 103 a, Spanish Consumer Law).¦Sie haben ab der Buchung ein 14-tägiges Widerrufsrecht. Wenn Sie verlangen, dass die Leistung früher erbracht wird, und sie vollständig erbracht ist, verlieren Sie dieses Recht (Art. 103 a, spanisches Verbraucherschutzgesetz).¦Vous disposez d'un droit de rétractation de 14 jours à compter de la réservation. Si vous demandez que le service soit fourni avant et qu'il est entièrement fourni, vous perdez ce droit (art. 103 a, loi espagnole sur la consommation).¦Hai 14 giorni di diritto di recesso dalla prenotazione. Se chiedi che il servizio venga prestato prima e viene prestato completamente, perdi questo diritto (art. 103 a, legge spagnola sui consumatori).
He leído y acepto las condiciones de reserva y la política de cancelación de este servicio.¦I have read and accept the booking terms and the cancellation policy of this service.¦Ich habe die Buchungsbedingungen und die Stornierungsbedingungen dieser Leistung gelesen und akzeptiere sie.¦J'ai lu et j'accepte les conditions de réservation et la politique d'annulation de ce service.¦Ho letto e accetto le condizioni di prenotazione e la politica di cancellazione di questo servizio.
Pido que el servicio se preste en la fecha elegida y sé que, una vez prestado por completo, pierdo el derecho de desistimiento.¦I ask for the service to be provided on the chosen date and understand that, once fully provided, I lose the right of withdrawal.¦Ich verlange, dass die Leistung am gewählten Datum erbracht wird, und weiß, dass ich nach vollständiger Erbringung mein Widerrufsrecht verliere.¦Je demande que le service soit fourni à la date choisie et je sais qu'une fois entièrement fourni, je perds le droit de rétractation.¦Chiedo che il servizio venga prestato nella data scelta e so che, una volta prestato completamente, perdo il diritto di recesso.
Pago seguro en la pasarela de nuestro banco (Redsys): tarjeta o Bizum.¦Secure payment on our bank's gateway (Redsys): card or Bizum.¦Sichere Zahlung über das Zahlungssystem unserer Bank (Redsys): Karte oder Bizum.¦Paiement sécurisé sur la passerelle de notre banque (Redsys) : carte ou Bizum.¦Pagamento sicuro sul gateway della nostra banca (Redsys): carta o Bizum.
Condiciones de reserva¦Booking terms¦Buchungsbedingungen¦Conditions de réservation¦Condizioni di prenotazione
Condiciones generales de reserva¦General booking terms¦Allgemeine Buchungsbedingungen¦Conditions générales de réservation¦Condizioni generali di prenotazione
Destacado¦Featured¦Hervorgehoben¦À la une¦In evidenza
Pon tus anuncios los primeros¦Put your listings first¦Ihre Anzeigen ganz oben¦Placez vos annonces en tête¦Metti i tuoi annunci per primi
Un anuncio destacado aparece el primero del catálogo y de su categoría, con la marca «Destacado», durante un mes.¦A featured listing appears first in the catalogue and in its category, with the “Featured” label, for one month.¦Eine hervorgehobene Anzeige erscheint einen Monat lang ganz oben im Katalog und in ihrer Kategorie, mit dem Hinweis „Hervorgehoben“.¦Une annonce à la une apparaît en tête du catalogue et de sa catégorie, avec la mention « À la une », pendant un mois.¦Un annuncio in evidenza appare per primo nel catalogo e nella sua categoria, con l'etichetta «In evidenza», per un mese.
+ IVA¦+ VAT¦+ MwSt.¦+ TVA¦+ IVA
con IVA¦incl. VAT¦inkl. MwSt.¦TTC¦IVA inclusa
por anuncio y mes. Pago con tarjeta; la factura te llega a tu panel.¦per listing per month. Card payment; the invoice arrives in your dashboard.¦pro Anzeige und Monat. Zahlung per Karte; die Rechnung erhalten Sie in Ihrem Bereich.¦par annonce et par mois. Paiement par carte ; la facture arrive dans votre espace.¦per annuncio al mese. Pagamento con carta; la fattura arriva nel tuo pannello.
Si el anuncio ya está destacado, el mes nuevo empieza cuando termina el actual. No se renueva solo.¦If the listing is already featured, the new month starts when the current one ends. It does not renew automatically.¦Ist die Anzeige bereits hervorgehoben, beginnt der neue Monat, wenn der aktuelle endet. Keine automatische Verlängerung.¦Si l'annonce est déjà à la une, le nouveau mois commence à la fin de l'actuel. Pas de renouvellement automatique.¦Se l'annuncio è già in evidenza, il nuovo mese inizia quando finisce quello attuale. Non si rinnova da solo.
Ampliar 1 mes¦Extend 1 month¦Um 1 Monat verlängern¦Prolonger d'1 mois¦Estendi di 1 mese
Destacar¦Feature¦Hervorheben¦Mettre à la une¦Metti in evidenza
Publícalo para destacarlo¦Publish it to feature it¦Zum Hervorheben veröffentlichen¦Publiez-le pour le mettre à la une¦Pubblicalo per metterlo in evidenza
hasta¦until¦bis¦jusqu'au¦fino al
Destacados pagados¦Paid featured listings¦Bezahlte Hervorhebungen¦Mises à la une payées¦Evidenze pagate
Ver en Liquidaciones¦See in Payouts¦In Abrechnungen ansehen¦Voir dans Règlements¦Vedi in Liquidazioni
En preparación¦Being prepared¦In Vorbereitung¦En préparation¦In preparazione
Pago recibido: tu anuncio ya está destacado¦Payment received: your listing is now featured¦Zahlung erhalten: Ihre Anzeige ist jetzt hervorgehoben¦Paiement reçu : votre annonce est à la une¦Pagamento ricevuto: il tuo annuncio è in evidenza
¿Tu empresa también ofrece servicios?¦Does your company also offer services?¦Bietet Ihr Unternehmen auch Leistungen an?¦Votre entreprise propose-t-elle aussi des services ?¦La tua azienda offre anche servizi?
Si tu hotel tiene spa, restaurante, traslados o actividades, publícalos en V Concierge y llega a nuestros clientes. Con un anuncio destacado, tu servicio sale el primero del catálogo y de su categoría durante un mes.¦If your hotel has a spa, restaurant, transfers or activities, list them on V Concierge and reach our clients. With a featured listing, your service appears first in the catalogue and in its category for one month.¦Wenn Ihr Hotel ein Spa, ein Restaurant, Transfers oder Aktivitäten hat, veröffentlichen Sie sie bei V Concierge und erreichen Sie unsere Kunden. Mit einer hervorgehobenen Anzeige steht Ihre Leistung einen Monat lang ganz oben im Katalog und in ihrer Kategorie.¦Si votre hôtel a un spa, un restaurant, des transferts ou des activités, publiez-les sur V Concierge et touchez nos clients. Avec une annonce à la une, votre service apparaît en tête du catalogue et de sa catégorie pendant un mois.¦Se il tuo hotel ha spa, ristorante, transfer o attività, pubblicali su V Concierge e raggiungi i nostri clienti. Con un annuncio in evidenza, il tuo servizio appare per primo nel catalogo e nella sua categoria per un mese.
por anuncio y mes. Publicar un servicio no tiene coste fijo: V Concierge cobra su comisión solo por las reservas.¦per listing per month. Listing a service has no fixed cost: V Concierge only charges its commission on bookings.¦pro Anzeige und Monat. Das Veröffentlichen einer Leistung hat keine Fixkosten: V Concierge berechnet nur seine Provision auf Buchungen.¦par annonce et par mois. Publier un service n'a pas de coût fixe : V Concierge ne prélève sa commission que sur les réservations.¦per annuncio al mese. Pubblicare un servizio non ha costi fissi: V Concierge addebita la sua commissione solo sulle prenotazioni.
Destacar mis servicios¦Feature my services¦Meine Leistungen hervorheben¦Mettre mes services à la une¦Metti in evidenza i miei servizi
Publicar mis servicios¦List my services¦Meine Leistungen veröffentlichen¦Publier mes services¦Pubblica i miei servizi
Lo que necesites · V Black¦Anything you need · V Black¦Alles, was Sie brauchen · V Black¦Tout ce dont vous avez besoin · V Black¦Tutto ciò che ti serve · V Black
Conocer V Black¦Discover V Black¦V Black entdecken¦Découvrir V Black¦Scopri V Black
Cuéntanoslo con todo el detalle que quieras¦Tell us in as much detail as you like¦Erzählen Sie uns so ausführlich, wie Sie möchten¦Racontez-nous avec autant de détails que vous le souhaitez¦Raccontacelo con tutti i dettagli che vuoi
Escribe a tu concierge por chat o WhatsApp.¦Write to your concierge by chat or WhatsApp.¦Schreiben Sie Ihrem Concierge per Chat oder WhatsApp.¦Écrivez à votre concierge par chat ou WhatsApp.¦Scrivi al tuo concierge via chat o WhatsApp.
Esta noche, el sábado a las 21 h…¦Tonight, Saturday at 9 pm…¦Heute Abend, Samstag um 21 Uhr…¦Ce soir, samedi à 21 h…¦Stasera, sabato alle 21…
Este servicio es solo para los miembros V Black, que entran por invitación. Incluye además un concierge personal, 2 traslados al mes y un 5 % de crédito en cada reserva.¦This service is only for V Black members, who join by invitation. It also includes a personal concierge, 2 transfers a month and 5% credit on every booking.¦Dieser Service ist nur für V Black-Mitglieder, die auf Einladung beitreten. Dazu gehören außerdem ein persönlicher Concierge, 2 Transfers pro Monat und 5 % Guthaben auf jede Buchung.¦Ce service est réservé aux membres V Black, qui entrent sur invitation. Il comprend aussi un concierge personnel, 2 transferts par mois et 5 % de crédit sur chaque réservation.¦Questo servizio è riservato ai membri V Black, che entrano su invito. Include anche un concierge personale, 2 transfer al mese e il 5 % di credito su ogni prenotazione.
Exclusivo V Black¦V Black exclusive¦Exklusiv für V Black¦Exclusif V Black¦Esclusivo V Black
Hasta 10.000 €¦Up to €10,000¦Bis 10.000 €¦Jusqu'à 10 000 €¦Fino a 10.000 €
Hasta 2.000 €¦Up to €2,000¦Bis 2.000 €¦Jusqu'à 2 000 €¦Fino a 2.000 €
Hasta 500 €¦Up to €500¦Bis 500 €¦Jusqu'à 500 €¦Fino a 500 €
Lo que necesites¦Anything you need¦Alles, was Sie brauchen¦Tout ce dont vous avez besoin¦Tutto ciò che ti serve
Mi villa, Ibiza ciudad, Formentera…¦My villa, Ibiza town, Formentera…¦Meine Villa, Ibiza-Stadt, Formentera…¦Ma villa, Ibiza ville, Formentera…¦La mia villa, Ibiza città, Formentera…
Más de 10.000 €¦Over €10,000¦Über 10.000 €¦Plus de 10 000 €¦Oltre 10.000 €
Normal¦Normal¦Normal¦Normale¦Normale
Petición enviada. Tu concierge ya está en ello.¦Request sent. Your concierge is already on it.¦Anfrage gesendet. Ihr Concierge kümmert sich bereits darum.¦Demande envoyée. Votre concierge s'en occupe déjà.¦Richiesta inviata. Il tuo concierge ci sta già lavorando.
Presupuesto orientativo¦Approximate budget¦Ungefähres Budget¦Budget indicatif¦Budget indicativo
Sin límite / a valorar¦No limit / to be discussed¦Ohne Limit / nach Absprache¦Sans limite / à discuter¦Senza limite / da valutare
Todavía no has pedido nada. Pide lo primero.¦You haven't asked for anything yet. Ask for your first thing.¦Sie haben noch nichts angefragt. Stellen Sie Ihre erste Anfrage.¦Vous n'avez encore rien demandé. Faites votre première demande.¦Non hai ancora chiesto nulla. Fai la tua prima richiesta.
Tu concierge te contesta con una propuesta. No se cobra nada hasta que la aceptes. Lo que dependa de terceros (disponibilidad, permisos, normas del lugar) se intenta, pero no siempre se puede garantizar.¦Your concierge replies with a proposal. Nothing is charged until you accept it. Anything that depends on third parties (availability, permits, venue rules) will be attempted but can't always be guaranteed.¦Ihr Concierge antwortet mit einem Angebot. Es wird nichts berechnet, bis Sie es annehmen. Was von Dritten abhängt (Verfügbarkeit, Genehmigungen, Regeln vor Ort), wird versucht, kann aber nicht immer garantiert werden.¦Votre concierge vous répond avec une proposition. Rien n'est facturé tant que vous ne l'acceptez pas. Ce qui dépend de tiers (disponibilité, autorisations, règles du lieu) sera tenté, mais ne peut pas toujours être garanti.¦Il tuo concierge risponde con una proposta. Non si addebita nulla finché non la accetti. Ciò che dipende da terzi (disponibilità, permessi, regole del luogo) viene tentato, ma non sempre si può garantire.
Una mesa en el restaurante que no tiene sitio, un regalo a medianoche, un médico en la villa, un helicóptero a Formentera o algo que nadie te ha sabido conseguir. Pídelo y tu concierge hará todo lo posible por resolverlo, a cualquier hora.¦A table at the restaurant with no availability, a gift at midnight, a doctor at the villa, a helicopter to Formentera or something nobody else could get for you. Ask, and your concierge will do everything possible to make it happen, at any hour.¦Ein Tisch im ausgebuchten Restaurant, ein Geschenk um Mitternacht, ein Arzt in der Villa, ein Helikopter nach Formentera oder etwas, das Ihnen niemand besorgen konnte. Fragen Sie, und Ihr Concierge tut alles, um es möglich zu machen – zu jeder Stunde.¦Une table dans le restaurant complet, un cadeau à minuit, un médecin à la villa, un hélicoptère pour Formentera ou ce que personne n'a su vous trouver. Demandez, et votre concierge fera tout son possible pour y parvenir, à toute heure.¦Un tavolo nel ristorante senza posto, un regalo a mezzanotte, un medico in villa, un elicottero per Formentera o qualcosa che nessuno è riuscito a procurarti. Chiedi, e il tuo concierge farà tutto il possibile per riuscirci, a qualsiasi ora.
Urgente: lo necesito lo antes posible¦Urgent: I need it as soon as possible¦Dringend: Ich brauche es so schnell wie möglich¦Urgent : j'en ai besoin au plus vite¦Urgente: mi serve il prima possibile
¿Dónde?¦Where?¦Wo?¦Où ?¦Dove?
¿Para cuándo?¦When?¦Wann?¦Pour quand ?¦Per quando?
¿Prefieres hablarlo?¦Prefer to talk it through?¦Lieber persönlich besprechen?¦Vous préférez en parler ?¦Preferisci parlarne?
¿Qué necesitas?¦What do you need?¦Was brauchen Sie?¦De quoi avez-vous besoin ?¦Di cosa hai bisogno?
Planes¦Plans¦Pläne¦Plans¦Piani
¿No sabes por dónde empezar?¦Not sure where to start?¦Sie wissen nicht, wo Sie anfangen sollen?¦Vous ne savez pas par où commencer ?¦Non sai da dove iniziare?
Planes pensados por nuestros concierges. Elige uno y nos ocupamos de todo: reservas, traslados y horarios.¦Plans designed by our concierges. Pick one and we take care of everything: bookings, transfers and timings.¦Von unseren Concierges entworfene Pläne. Wählen Sie einen aus und wir kümmern uns um alles: Buchungen, Transfers und Zeiten.¦Des plans imaginés par nos concierges. Choisissez-en un et nous nous occupons de tout : réservations, transferts et horaires.¦Piani ideati dai nostri concierge. Scegline uno e pensiamo a tutto: prenotazioni, transfer e orari.
Ver todos los planes¦See all plans¦Alle Pläne ansehen¦Voir tous les plans¦Vedi tutti i piani
Formentera¦Formentera¦Formentera¦Formentera¦Formentera
Discotecas¦Clubs¦Clubs¦Discothèques¦Discoteche
Fiestas de día¦Day parties¦Tagespartys¦Fêtes de jour¦Feste di giorno
Beach clubs¦Beach clubs¦Beach Clubs¦Beach clubs¦Beach club
Fiestas privadas¦Private parties¦Private Partys¦Fêtes privées¦Feste private
Coches de lujo¦Luxury cars¦Luxusautos¦Voitures de luxe¦Auto di lusso
paradas¦stops¦Stationen¦étapes¦tappe
Días y noches pensados por nuestros concierges: playa, barco, cena y fiesta, en el orden justo. Elige uno, dinos la fecha y nos ocupamos de todas las reservas y los traslados. Si quieres cambiar algo, lo adaptamos.¦Days and nights designed by our concierges: beach, boat, dinner and party, in just the right order. Pick one, tell us the date and we handle every booking and transfer. If you want to change anything, we adapt it.¦Tage und Nächte, entworfen von unseren Concierges: Strand, Boot, Dinner und Party in genau der richtigen Reihenfolge. Wählen Sie einen Plan, nennen Sie uns das Datum, und wir kümmern uns um alle Buchungen und Transfers. Möchten Sie etwas ändern, passen wir es an.¦Des journées et des nuits imaginées par nos concierges : plage, bateau, dîner et fête, dans le bon ordre. Choisissez-en un, donnez-nous la date et nous gérons toutes les réservations et les transferts. Si vous voulez changer quelque chose, nous l'adaptons.¦Giorni e notti ideati dai nostri concierge: spiaggia, barca, cena e festa, nell'ordine giusto. Scegline uno, dicci la data e ci occupiamo di tutte le prenotazioni e i transfer. Se vuoi cambiare qualcosa, lo adattiamo.
No hay planes en esta sección.¦There are no plans in this section.¦In diesem Bereich gibt es keine Pläne.¦Aucun plan dans cette section.¦Non ci sono piani in questa sezione.
¿Buscas otra cosa?¦Looking for something else?¦Suchen Sie etwas anderes?¦Vous cherchez autre chose ?¦Cerchi altro?
Diseñamos tu estancia a medida¦We design your stay to measure¦Wir gestalten Ihren Aufenthalt nach Maß¦Nous concevons votre séjour sur mesure¦Progettiamo il tuo soggiorno su misura
Plan no encontrado¦Plan not found¦Plan nicht gefunden¦Plan introuvable¦Piano non trovato
Temporada¦Season¦Saison¦Saison¦Stagione
Los horarios son orientativos y dependen de la disponibilidad de cada sitio. Tu concierge te confirma cada reserva y el precio final antes de pagar.¦Times are a guide and depend on each venue's availability. Your concierge confirms every booking and the final price before you pay.¦Die Zeiten sind Richtwerte und hängen von der Verfügbarkeit ab. Ihr Concierge bestätigt jede Buchung und den Endpreis, bevor Sie zahlen.¦Les horaires sont indicatifs et dépendent des disponibilités. Votre concierge confirme chaque réservation et le prix final avant le paiement.¦Gli orari sono indicativi e dipendono dalla disponibilità. Il tuo concierge conferma ogni prenotazione e il prezzo finale prima del pagamento.
Quiero este plan¦I want this plan¦Diesen Plan möchte ich¦Je veux ce plan¦Voglio questo piano
¿Algo que debamos saber?¦Anything we should know?¦Sollten wir etwas wissen?¦Quelque chose à savoir ?¦Qualcosa da sapere?
Ocasión, gustos, cambios en el plan, presupuesto…¦Occasion, tastes, changes to the plan, budget…¦Anlass, Vorlieben, Änderungen am Plan, Budget…¦Occasion, goûts, changements, budget…¦Occasione, gusti, modifiche al piano, budget…
Pedir este plan¦Request this plan¦Diesen Plan anfragen¦Demander ce plan¦Richiedi questo piano
No se cobra nada ahora. Te enviamos una propuesta con el precio de todo y la pagas solo si te convence.¦Nothing is charged now. We send you a proposal with the price of everything and you only pay if you like it.¦Jetzt wird nichts berechnet. Wir senden Ihnen ein Angebot mit dem Preis für alles, und Sie zahlen nur, wenn es Ihnen gefällt.¦Rien n'est facturé maintenant. Nous vous envoyons une proposition avec le prix de tout et vous ne payez que si elle vous plaît.¦Ora non si addebita nulla. Ti inviamo una proposta con il prezzo di tutto e paghi solo se ti convince.
Plan pedido¦Plan requested¦Plan angefragt¦Plan demandé¦Piano richiesto
Tu concierge está comprobando la disponibilidad de cada sitio y te enviará una propuesta con el precio de todo.¦Your concierge is checking availability at each venue and will send you a proposal with the price of everything.¦Ihr Concierge prüft die Verfügbarkeit an jedem Ort und sendet Ihnen ein Angebot mit dem Preis für alles.¦Votre concierge vérifie les disponibilités de chaque lieu et vous enverra une proposition avec le prix de tout.¦Il tuo concierge sta verificando la disponibilità di ogni luogo e ti invierà una proposta con il prezzo di tutto.
Ver más planes¦See more plans¦Weitere Pläne ansehen¦Voir plus de plans¦Vedi altri piani
← Planes¦← Plans¦← Pläne¦← Plans¦← Piani
Tipos de plan¦Plan types¦Planarten¦Types de plan¦Tipi di piano
Siéntete libre de pedir cualquier cosa.¦Feel free to ask for anything.¦Fragen Sie ruhig nach allem.¦N'hésitez pas à demander n'importe quoi.¦Sentiti libero di chiedere qualsiasi cosa.
Tu concierge hará todo lo posible por ayudarte, con confidencialidad absoluta.¦Your concierge will do everything possible to help you, in absolute confidence.¦Ihr Concierge tut alles, um Ihnen zu helfen – in absoluter Vertraulichkeit.¦Votre concierge fera tout son possible pour vous aider, en toute confidentialité.¦Il tuo concierge farà tutto il possibile per aiutarti, con assoluta riservatezza.
Orden de atención: V Black, V Privé y V Corporate, V Select y, después, clientes sin suscripción. Dentro de cada grupo, lo urgente y lo más antiguo primero.¦Order of attention: V Black, V Privé and V Corporate, V Select, then clients without a membership. Within each group, urgent and oldest first.¦Bearbeitungsreihenfolge: V Black, V Privé und V Corporate, V Select, danach Kunden ohne Mitgliedschaft. Innerhalb jeder Gruppe zuerst Dringendes und Ältestes.¦Ordre de traitement : V Black, V Privé et V Corporate, V Select, puis les clients sans abonnement. Dans chaque groupe, l'urgent et le plus ancien d'abord.¦Ordine di gestione: V Black, V Privé e V Corporate, V Select e poi i clienti senza abbonamento. In ogni gruppo, prima l'urgente e il più vecchio.
Orden de atención: V Black, V Privé y V Corporate, V Select y, después, clientes sin suscripción.¦Order of attention: V Black, V Privé and V Corporate, V Select, then clients without a membership.¦Bearbeitungsreihenfolge: V Black, V Privé und V Corporate, V Select, danach Kunden ohne Mitgliedschaft.¦Ordre de traitement : V Black, V Privé et V Corporate, V Select, puis les clients sans abonnement.¦Ordine di gestione: V Black, V Privé e V Corporate, V Select e poi i clienti senza abbonamento.
¿Quién recibe tu petición?¦Who receives your request?¦Wer erhält Ihre Anfrage?¦Qui reçoit votre demande ?¦Chi riceve la tua richiesta?
Mi concierge y la oficina, para que te atiendan aunque tu concierge no esté disponible¦My concierge and the office, so you're looked after even if your concierge is unavailable¦Mein Concierge und das Büro, damit Sie betreut werden, auch wenn Ihr Concierge nicht verfügbar ist¦Mon concierge et le bureau, pour être pris en charge même si mon concierge n'est pas disponible¦Il mio concierge e l'ufficio, per essere seguito anche se il concierge non è disponibile
Solo mi concierge: la oficina no verá lo que pides¦Only my concierge: the office won't see what you ask for¦Nur mein Concierge: Das Büro sieht nicht, worum Sie bitten¦Seulement mon concierge : le bureau ne verra pas ce que vous demandez¦Solo il mio concierge: l'ufficio non vedrà cosa chiedi
Si todavía no tienes concierge asignado, la recibe la oficina.¦If you don't have an assigned concierge yet, the office receives it.¦Wenn Ihnen noch kein Concierge zugewiesen ist, erhält sie das Büro.¦Si vous n'avez pas encore de concierge attitré, c'est le bureau qui la reçoit.¦Se non hai ancora un concierge assegnato, la riceve l'ufficio.
Solo mi concierge¦Only my concierge¦Nur mein Concierge¦Seulement mon concierge¦Solo il mio concierge
Privada: solo tú¦Private: only you¦Privat: nur Sie¦Privée : vous seul¦Privata: solo tu
Naturaleza y deporte¦Nature & sport¦Natur und Sport¦Nature et sport¦Natura e sport
Solo mi concierge: el equipo de la oficina no verá lo que pides¦Only my concierge: the office team won't see what you ask for¦Nur mein Concierge: Das Büroteam sieht nicht, worum Sie bitten¦Seulement mon concierge : l'équipe du bureau ne verra pas ce que vous demandez¦Solo il mio concierge: il team dell'ufficio non vedrà cosa chiedi
Si todavía no tienes concierge asignado, la recibe la oficina. La dirección de V Concierge puede revisar todas las peticiones para garantizar la calidad y la seguridad del servicio.¦If you don't have an assigned concierge yet, the office receives it. V Concierge management may review all requests to ensure the quality and safety of the service.¦Wenn Ihnen noch kein Concierge zugewiesen ist, erhält sie das Büro. Die Geschäftsleitung von V Concierge kann alle Anfragen prüfen, um Qualität und Sicherheit des Service zu gewährleisten.¦Si vous n'avez pas encore de concierge attitré, c'est le bureau qui la reçoit. La direction de V Concierge peut consulter toutes les demandes pour garantir la qualité et la sécurité du service.¦Se non hai ancora un concierge assegnato, la riceve l'ufficio. La direzione di V Concierge può esaminare tutte le richieste per garantire la qualità e la sicurezza del servizio.
Privada · solo concierge¦Private · concierge only¦Privat · nur Concierge¦Privée · concierge uniquement¦Privata · solo concierge
Tiendas y moda¦Shops and fashion¦Shops und Mode¦Boutiques et mode¦Negozi e moda
Aventura¦Adventure¦Abenteuer¦Aventure¦Avventura
En familia¦With family¦Mit Familie¦En famille¦In famiglia
Romántico¦Romantic¦Romantisch¦Romantique¦Romantico
De noviembre a marzo, Ibiza cambia de ritmo: pueblos tranquilos, almendros en flor, mercados de Navidad, fiestas de pueblo y restaurantes con chimenea.¦From November to March, Ibiza changes pace: quiet villages, almond blossom, Christmas markets, village fiestas and restaurants with a fireplace.¦Von November bis März ändert Ibiza seinen Rhythmus: ruhige Dörfer, Mandelblüte, Weihnachtsmärkte, Dorffeste und Restaurants mit Kamin.¦De novembre à mars, Ibiza change de rythme : villages paisibles, amandiers en fleurs, marchés de Noël, fêtes de village et restaurants au coin du feu.¦Da novembre a marzo Ibiza cambia ritmo: paesi tranquilli, mandorli in fiore, mercatini di Natale, feste di paese e ristoranti con il camino.
Planes de invierno¦Winter plans¦Winterpläne¦Escapades d'hiver¦Piani invernali
El carrito admite hasta 30 servicios¦The cart holds up to 30 services¦Der Warenkorb fasst bis zu 30 Services¦Le panier accepte jusqu'à 30 services¦Il carrello accetta fino a 30 servizi
Pagar todo¦Pay for everything¦Alles bezahlen¦Tout payer¦Paga tutto
Un solo pago para todo el carrito.¦One payment for the whole cart.¦Eine Zahlung für den ganzen Warenkorb.¦Un seul paiement pour tout le panier.¦Un solo pagamento per tutto il carrello.
Estamos esperando que los proveedores confirmen la disponibilidad. Cuando todos confirmen te avisaremos y pagarás todo de una vez. Si alguno no puede, se quita del total.¦We're waiting for the providers to confirm availability. When they all confirm, we'll let you know and you'll pay for everything at once. If one can't, it is taken off the total.¦Wir warten auf die Verfügbarkeitsbestätigung der Anbieter. Sobald alle bestätigt haben, melden wir uns und Sie zahlen alles auf einmal. Kann einer nicht, wird er von der Summe abgezogen.¦Nous attendons que les prestataires confirment leur disponibilité. Quand tous auront confirmé, nous vous préviendrons et vous paierez tout en une fois. Si l'un ne peut pas, il est retiré du total.¦Stiamo aspettando che i fornitori confermino la disponibilità. Quando tutti avranno confermato ti avviseremo e pagherai tutto in una volta. Se uno non può, viene tolto dal totale.
Esperando confirmación¦Awaiting confirmation¦Warten auf Bestätigung¦En attente de confirmation¦In attesa di conferma
Reservas enviadas¦Bookings sent¦Buchungen gesendet¦Réservations envoyées¦Prenotazioni inviate
Reservas enviadas. Te avisaremos cuando los proveedores confirmen.¦Bookings sent. We'll let you know when the providers confirm.¦Buchungen gesendet. Wir melden uns, sobald die Anbieter bestätigen.¦Réservations envoyées. Nous vous préviendrons quand les prestataires confirmeront.¦Prenotazioni inviate. Ti avviseremo quando i fornitori confermeranno.
Ver planes¦See plans¦Pläne ansehen¦Voir les escapades¦Vedi i piani
Explorar servicios¦Explore services¦Services entdecken¦Explorer les services¦Esplora i servizi
Tu carrito está vacío¦Your cart is empty¦Ihr Warenkorb ist leer¦Votre panier est vide¦Il tuo carrello è vuoto
Tu carrito está vacío.¦Your cart is empty.¦Ihr Warenkorb ist leer.¦Votre panier est vide.¦Il tuo carrello è vuoto.
Quita o cambia los servicios con error para continuar.¦Remove or change the services with an error to continue.¦Entfernen oder ändern Sie die fehlerhaften Services, um fortzufahren.¦Retirez ou modifiez les services en erreur pour continuer.¦Rimuovi o modifica i servizi con errore per continuare.
Si todos los servicios son de reserva inmediata, pasas al pago ahora mismo. Si alguno necesita la confirmación del proveedor, te avisamos cuando todos confirmen y pagas todo de una vez.¦If every service is instant booking, you go straight to payment. If any needs the provider's confirmation, we'll let you know when they have all confirmed and you pay for everything at once.¦Sind alle Services sofort buchbar, geht es direkt zur Zahlung. Braucht einer die Bestätigung des Anbieters, informieren wir Sie, sobald alle bestätigt haben, und Sie zahlen alles auf einmal.¦Si tous les services sont en réservation immédiate, vous passez au paiement tout de suite. Si l'un d'eux nécessite la confirmation du prestataire, nous vous prévenons quand tous ont confirmé et vous payez tout en une fois.¦Se tutti i servizi sono a prenotazione immediata, passi subito al pagamento. Se qualcuno richiede la conferma del fornitore, ti avvisiamo quando tutti hanno confermato e paghi tutto in una volta.
Reservar todo¦Book everything¦Alles buchen¦Tout réserver¦Prenota tutto
y la política de cancelación de cada servicio.¦and each service's cancellation policy.¦und die Stornobedingungen jedes Services gelesen und akzeptiert.¦et la politique d'annulation de chaque service.¦e la politica di cancellazione di ogni servizio.
condiciones de reserva¦booking terms¦Buchungsbedingungen¦conditions de réservation¦condizioni di prenotazione
He leído y acepto las¦I have read and accept the¦Ich habe die¦J'ai lu et j'accepte les¦Ho letto e accetto le
Los códigos promocionales y descuentos se aplican al confirmar. El total definitivo puede variar ligeramente.¦Promo codes and discounts are applied when you confirm. The final total may vary slightly.¦Aktionscodes und Rabatte werden bei der Bestätigung angewendet. Die Endsumme kann leicht abweichen.¦Les codes promo et remises s'appliquent à la confirmation. Le total final peut légèrement varier.¦Codici promozionali e sconti si applicano alla conferma. Il totale finale può variare leggermente.
Total estimado¦Estimated total¦Geschätzte Summe¦Total estimé¦Totale stimato
Carritos ya enviados¦Carts already sent¦Bereits gesendete Warenkörbe¦Paniers déjà envoyés¦Carrelli già inviati
Mi carrito¦My cart¦Mein Warenkorb¦Mon panier¦Il mio carrello
Tu carrito¦Your cart¦Ihr Warenkorb¦Votre panier¦Il tuo carrello
Con el carrito reúnes varios servicios y los pagas todos de una vez.¦With the cart you can gather several services and pay for them all at once.¦Mit dem Warenkorb sammeln Sie mehrere Services und bezahlen alles auf einmal.¦Avec le panier, réunissez plusieurs services et payez-les en une seule fois.¦Con il carrello riunisci più servizi e li paghi tutti in una volta.
Añadido al carrito¦Added to cart¦Zum Warenkorb hinzugefügt¦Ajouté au panier¦Aggiunto al carrello
Añadir al carrito¦Add to cart¦In den Warenkorb¦Ajouter au panier¦Aggiungi al carrello
Carrito¦Cart¦Warenkorb¦Panier¦Carrello
Ahora mismo otro cliente está pagando esta fecha. Inténtalo de nuevo en unos minutos.¦Another guest is paying for this date right now. Please try again in a few minutes.¦Gerade bezahlt ein anderer Gast dieses Datum. Bitte versuchen Sie es in ein paar Minuten erneut.¦Un autre client est en train de payer cette date. Réessayez dans quelques minutes.¦Un altro cliente sta pagando questa data proprio ora. Riprova tra qualche minuto.
Tarjeta (Visa, Mastercard, American Express), Apple Pay, Google Pay y Bizum, según tu dispositivo y tu banco. El pago es seguro y cifrado, y V Concierge no guarda los datos de tu tarjeta.¦Card (Visa, Mastercard, American Express), Apple Pay, Google Pay and Bizum, depending on your device and bank. Payment is secure and encrypted, and V Concierge does not store your card details.¦Karte (Visa, Mastercard, American Express), Apple Pay, Google Pay und Bizum, je nach Gerät und Bank. Die Zahlung ist sicher und verschlüsselt, und V Concierge speichert Ihre Kartendaten nicht.¦Carte (Visa, Mastercard, American Express), Apple Pay, Google Pay et Bizum, selon votre appareil et votre banque. Le paiement est sécurisé et chiffré, et V Concierge ne conserve pas les données de votre carte.¦Carta (Visa, Mastercard, American Express), Apple Pay, Google Pay e Bizum, a seconda del dispositivo e della banca. Il pagamento è sicuro e crittografato e V Concierge non conserva i dati della tua carta.
Cuando una reserva esté pendiente de pago, ábrela y pulsa «Usar mi saldo». Si el saldo cubre el total, la reserva queda pagada; si no, pagas el resto con tarjeta o Bizum.¦When a booking is awaiting payment, open it and tap "Use my balance". If your balance covers the total, the booking is paid; if not, you pay the rest by card or Bizum.¦Wenn eine Buchung auf Zahlung wartet, öffnen Sie sie und tippen Sie auf „Mein Guthaben verwenden“. Deckt das Guthaben den Betrag, ist die Buchung bezahlt; sonst zahlen Sie den Rest per Karte oder Bizum.¦Quand une réservation attend le paiement, ouvrez-la et touchez « Utiliser mon solde ». Si le solde couvre le total, la réservation est payée ; sinon, vous payez le reste par carte ou Bizum.¦Quando una prenotazione è in attesa di pagamento, aprila e tocca «Usa il mio saldo». Se il saldo copre il totale, la prenotazione è pagata; altrimenti paghi il resto con carta o Bizum.
Métodos de pago¦Payment methods¦Zahlungsmethoden¦Moyens de paiement¦Metodi di pagamento
Pago seguro y cifrado. V Concierge no guarda los datos de tu tarjeta.¦Secure, encrypted payment. V Concierge does not store your card details.¦Sichere, verschlüsselte Zahlung. V Concierge speichert Ihre Kartendaten nicht.¦Paiement sécurisé et chiffré. V Concierge ne conserve pas les données de votre carte.¦Pagamento sicuro e crittografato. V Concierge non conserva i dati della tua carta.
Pagas ahora los servicios de reserva inmediata. Los que necesitan la confirmación del proveedor quedan retenidos en tu tarjeta, sin cobrarse, y solo se cobran cuando el proveedor confirma. Si no confirma, la retención se libera.¦You pay now for instant-booking services. Those that need the provider's confirmation are held on your card, not charged, and are only charged once the provider confirms. If they don't confirm, the hold is released.¦Sofort buchbare Leistungen bezahlen Sie jetzt. Leistungen, die eine Bestätigung des Anbieters brauchen, werden auf Ihrer Karte reserviert, nicht belastet, und erst nach der Bestätigung abgebucht. Bestätigt der Anbieter nicht, wird die Reservierung freigegeben.¦Vous payez maintenant les services à réservation immédiate. Ceux qui nécessitent la confirmation du prestataire sont bloqués sur votre carte, sans être débités, et ne sont débités qu'après sa confirmation. S'il ne confirme pas, le blocage est levé.¦Paghi ora i servizi a prenotazione immediata. Quelli che richiedono la conferma del fornitore vengono bloccati sulla tua carta, senza addebito, e si addebitano solo quando il fornitore conferma. Se non conferma, il blocco viene rilasciato.
No se pudo reservar:¦Could not be booked:¦Konnte nicht gebucht werden:¦Réservation impossible :¦Non è stato possibile prenotare:
No se ha podido reservar ningún servicio. Revisa los avisos del carrito.¦None of the services could be booked. Check the notes in your cart.¦Keine Leistung konnte gebucht werden. Prüfen Sie die Hinweise im Warenkorb.¦Aucun service n'a pu être réservé. Consultez les avis du panier.¦Nessun servizio è stato prenotato. Controlla gli avvisi del carrello.
No se ha podido reservar¦Could not be booked¦Buchung nicht möglich¦Réservation impossible¦Prenotazione non riuscita
Algunos servicios no se han podido reservar y siguen en tu carrito.¦Some services could not be booked and are still in your cart.¦Einige Leistungen konnten nicht gebucht werden und sind noch im Warenkorb.¦Certains services n'ont pas pu être réservés et restent dans votre panier.¦Alcuni servizi non sono stati prenotati e restano nel carrello.
Te avisaremos cuando los proveedores confirmen.¦We'll let you know when the providers confirm.¦Wir benachrichtigen Sie, sobald die Anbieter bestätigen.¦Nous vous préviendrons dès que les prestataires confirmeront.¦Ti avviseremo quando i fornitori confermeranno.
Te avisaremos cuando los proveedores confirmen para que pagues.¦We'll let you know when the providers confirm so you can pay.¦Wir benachrichtigen Sie, sobald die Anbieter bestätigen, damit Sie bezahlen können.¦Nous vous préviendrons dès que les prestataires confirmeront pour que vous puissiez payer.¦Ti avviseremo quando i fornitori confermeranno, così potrai pagare.
Importe retenido en tu tarjeta, sin cobrar:¦Amount held on your card, not charged:¦Auf Ihrer Karte reservierter, nicht belasteter Betrag:¦Montant bloqué sur votre carte, non débité :¦Importo bloccato sulla tua carta, non addebitato:
Se cobra solo lo que confirme cada proveedor; lo que no confirme se libera.¦Only what each provider confirms is charged; anything not confirmed is released.¦Abgebucht wird nur, was jeder Anbieter bestätigt; der Rest wird freigegeben.¦Seul ce que chaque prestataire confirme est débité ; le reste est libéré.¦Si addebita solo ciò che ogni fornitore conferma; il resto viene rilasciato.
Lo que espera la confirmación del proveedor no se ha retenido en tu tarjeta: te avisaremos cuando confirme para que lo pagues.¦What is awaiting the provider's confirmation has not been held on your card: we'll let you know when they confirm so you can pay.¦Was noch auf die Bestätigung des Anbieters wartet, wurde nicht auf Ihrer Karte reserviert: Wir benachrichtigen Sie nach der Bestätigung, damit Sie bezahlen können.¦Ce qui attend la confirmation du prestataire n'a pas été bloqué sur votre carte : nous vous préviendrons à sa confirmation pour que vous payiez.¦Ciò che attende la conferma del fornitore non è stato bloccato sulla tua carta: ti avviseremo alla conferma per il pagamento.
Estamos esperando que los proveedores confirmen la disponibilidad. Si alguno no puede, se quita del total.¦We're waiting for the providers to confirm availability. If any can't, it's removed from the total.¦Wir warten auf die Bestätigung der Verfügbarkeit durch die Anbieter. Kann einer nicht, wird er vom Gesamtbetrag abgezogen.¦Nous attendons que les prestataires confirment la disponibilité. Si l'un ne peut pas, il est retiré du total.¦Stiamo aspettando che i fornitori confermino la disponibilità. Se qualcuno non può, viene tolto dal totale.
retenido¦held¦reserviert¦bloqué¦bloccato
A pagar ahora¦To pay now¦Jetzt zu zahlen¦À payer maintenant¦Da pagare ora
Se retiene en tu tarjeta hasta que confirme el proveedor¦Held on your card until the provider confirms¦Auf Ihrer Karte reserviert, bis der Anbieter bestätigt¦Bloqué sur votre carte jusqu'à la confirmation du prestataire¦Bloccato sulla tua carta fino alla conferma del fornitore
Retener¦Hold¦Reservieren¦Bloquer¦Blocca
Pagar el viaje¦Pay for the trip¦Reise bezahlen¦Payer le voyage¦Paga il viaggio
Todo el día¦All day¦Ganztägig¦Toute la journée¦Tutto il giorno
Estancia¦Stay¦Aufenthalt¦Séjour¦Soggiorno
Día 1¦Day 1¦Tag 1¦Jour 1¦Giorno 1
Día 2¦Day 2¦Tag 2¦Jour 2¦Giorno 2
Día 3¦Day 3¦Tag 3¦Jour 3¦Giorno 3
Día 1, tarde¦Day 1, afternoon¦Tag 1, Nachmittag¦Jour 1, après-midi¦Giorno 1, pomeriggio
Día 2, tarde¦Day 2, afternoon¦Tag 2, Nachmittag¦Jour 2, après-midi¦Giorno 2, pomeriggio
Día 1, noche¦Day 1, evening¦Tag 1, Abend¦Jour 1, soir¦Giorno 1, sera
Día 2, noche¦Day 2, evening¦Tag 2, Abend¦Jour 2, soir¦Giorno 2, sera
Día 2, 19:00¦Day 2, 7 pm¦Tag 2, 19:00¦Jour 2, 19 h¦Giorno 2, 19:00
Todo el retiro¦Throughout the retreat¦Während des gesamten Retreats¦Pendant tout le séjour¦Per tutto il ritiro
Mañanas¦Mornings¦Vormittags¦Matins¦Mattine
Tardes¦Afternoons¦Nachmittags¦Après-midi¦Pomeriggi
Noches¦Evenings¦Abends¦Soirées¦Serate
Cada mañana¦Every morning¦Jeden Morgen¦Chaque matin¦Ogni mattina
Cada tarde¦Every afternoon¦Jeden Nachmittag¦Chaque après-midi¦Ogni pomeriggio
Todo el viaje¦Throughout the trip¦Während der ganzen Reise¦Pendant tout le voyage¦Per tutto il viaggio
Toda la estancia¦Throughout the stay¦Während des gesamten Aufenthalts¦Pendant tout le séjour¦Per tutto il soggiorno
Espacio¦Venue¦Location¦Lieu¦Location
Invitados¦Guests¦Gäste¦Invités¦Ospiti
Ida y vuelta¦Both ways¦Hin und zurück¦Aller-retour¦Andata e ritorno
Aún no tienes favoritos. Pulsa el corazón junto al nombre de cualquier servicio o plan.¦You have no favourites yet. Tap the heart next to any service or plan.¦Sie haben noch keine Favoriten. Tippen Sie auf das Herz neben einer Leistung oder einem Plan.¦Vous n'avez pas encore de favoris. Touchez le cœur à côté d'un service ou d'un plan.¦Non hai ancora preferiti. Tocca il cuore accanto a un servizio o a un piano.
¿Cómo quieres reservarlo?¦How would you like to book it?¦Wie möchten Sie buchen?¦Comment souhaitez-vous réserver ?¦Come vuoi prenotarlo?
Reservar solo este servicio¦Book just this service¦Nur diese Leistung buchen¦Réserver uniquement ce service¦Prenota solo questo servizio
Se envía ahora al proveedor. No se cobra nada hasta que confirme la disponibilidad.¦Sent to the provider now. Nothing is charged until they confirm availability.¦Wird jetzt an den Anbieter gesendet. Es wird nichts berechnet, bis er die Verfügbarkeit bestätigt.¦Envoyé maintenant au prestataire. Rien n'est débité avant sa confirmation de disponibilité.¦Viene inviato ora al fornitore. Non si addebita nulla finché non conferma la disponibilità.
Añadir al carrito y seguir eligiendo¦Add to cart and keep browsing¦In den Warenkorb und weiter auswählen¦Ajouter au panier et continuer¦Aggiungi al carrello e continua a scegliere
Todavía no se reserva: lo guardas y, cuando tengas todo, lo reservas desde el carrito con un solo pago.¦Not booked yet: you save it and, when you have everything, book it all from the cart with one payment.¦Noch nicht gebucht: Sie merken es vor und buchen alles zusammen im Warenkorb mit einer Zahlung.¦Pas encore réservé : vous le gardez et, quand tout est prêt, vous réservez depuis le panier en un seul paiement.¦Non ancora prenotato: lo salvi e, quando hai tutto, prenoti dal carrello con un solo pagamento.
Elige una de las dos opciones: si lo añades al carrito, no hace falta reservarlo aquí.¦Choose one of the two: if you add it to the cart, you don't need to book it here.¦Wählen Sie eine der beiden Optionen: Im Warenkorb müssen Sie es hier nicht buchen.¦Choisissez l'une des deux options : si vous l'ajoutez au panier, inutile de le réserver ici.¦Scegli una delle due opzioni: se lo aggiungi al carrello, non serve prenotarlo qui.
Este servicio ya está en tu carrito¦This service is already in your cart¦Diese Leistung ist bereits in Ihrem Warenkorb¦Ce service est déjà dans votre panier¦Questo servizio è già nel tuo carrello
(todavía sin reservar).¦(not booked yet).¦(noch nicht gebucht).¦(pas encore réservé).¦(non ancora prenotato).
Ir al carrito¦Go to cart¦Zum Warenkorb¦Aller au panier¦Vai al carrello
para reservarlo junto a lo demás. Si lo reservas aquí, lo quitamos del carrito.¦to book it with everything else. If you book it here, we'll remove it from the cart.¦um es mit allem anderen zu buchen. Buchen Sie es hier, entfernen wir es aus dem Warenkorb.¦pour le réserver avec le reste. Si vous le réservez ici, nous le retirons du panier.¦per prenotarlo con il resto. Se lo prenoti qui, lo togliamo dal carrello.
Añadido al carrito. Todavía no está reservado.¦Added to cart. Not booked yet.¦Zum Warenkorb hinzugefügt. Noch nicht gebucht.¦Ajouté au panier. Pas encore réservé.¦Aggiunto al carrello. Non ancora prenotato.
Mi viaje¦My trip¦Meine Reise¦Mon voyage¦Il mio viaggio
Tus vacaciones, día a día¦Your holiday, day by day¦Ihr Urlaub, Tag für Tag¦Vos vacances, jour après jour¦Le tue vacanze, giorno per giorno
Tus reservas y entradas se colocan solas en cada día. Añade vuelos, hotel, traslados, restaurantes o notas, compártelo con quien viaja contigo y llévalo a tu calendario.¦Your bookings and tickets fall into place on each day. Add flights, hotel, transfers, restaurants or notes, share it with your travel companions and add it to your calendar.¦Ihre Buchungen und Tickets erscheinen automatisch am richtigen Tag. Fügen Sie Flüge, Hotel, Transfers, Restaurants oder Notizen hinzu, teilen Sie die Reise und übernehmen Sie sie in Ihren Kalender.¦Vos réservations et billets se placent seuls sur chaque jour. Ajoutez vols, hôtel, transferts, restaurants ou notes, partagez-le avec vos compagnons de voyage et ajoutez-le à votre agenda.¦Prenotazioni e biglietti si collocano da soli in ogni giorno. Aggiungi voli, hotel, transfer, ristoranti o note, condividilo con chi viaggia con te e portalo nel calendario.
Planificar mi viaje¦Plan my trip¦Meine Reise planen¦Planifier mon voyage¦Pianifica il mio viaggio
Ideas para cada día¦Ideas for each day¦Ideen für jeden Tag¦Des idées pour chaque jour¦Idee per ogni giorno
Llegada · traslado a la villa¦Arrival · transfer to the villa¦Ankunft · Transfer zur Villa¦Arrivée · transfert à la villa¦Arrivo · transfer alla villa
21:00 · cena en Dalt Vila¦9 pm · dinner in Dalt Vila¦21:00 · Abendessen in Dalt Vila¦21 h · dîner à Dalt Vila¦21:00 · cena a Dalt Vila
10:30 · barco a Formentera¦10:30 am · boat to Formentera¦10:30 · Boot nach Formentera¦10 h 30 · bateau pour Formentera¦10:30 · barca per Formentera
23:30 · mesa VIP¦11:30 pm · VIP table¦23:30 · VIP-Tisch¦23 h 30 · table VIP¦23:30 · tavolo VIP
Yoga frente a Es Vedrà¦Yoga facing Es Vedrà¦Yoga mit Blick auf Es Vedrà¦Yoga face à Es Vedrà¦Yoga di fronte a Es Vedrà
Vuelta a casa¦Home again¦Heimreise¦Retour à la maison¦Rientro a casa
Añadir a mi viaje¦Add to my trip¦Zu meiner Reise hinzufügen¦Ajouter à mon voyage¦Aggiungi al mio viaggio
+ Nuevo viaje¦+ New trip¦+ Neue Reise¦+ Nouveau voyage¦+ Nuovo viaggio
Primer día¦First day¦Erster Tag¦Premier jour¦Primo giorno
Añadido a tu viaje¦Added to your trip¦Zu Ihrer Reise hinzugefügt¦Ajouté à votre voyage¦Aggiunto al tuo viaggio
Ver mi viaje¦See my trip¦Meine Reise ansehen¦Voir mon voyage¦Vedi il mio viaggio
Planes en familia¦Family plans¦Pläne für Familien¦Plans en famille¦Piani in famiglia
Ver los¦See all¦Alle¦Voir les¦Vedi tutti i
Pensados para viajar con niños: aguas tranquilas, monitores titulados, horarios cómodos y canguro para que también tengáis vuestra noche.¦Designed for travelling with children: calm waters, qualified instructors, easy timings and a nanny so you can have your evening too.¦Für Reisen mit Kindern gedacht: ruhiges Wasser, ausgebildete Betreuer, entspannte Zeiten und ein Babysitter, damit auch Sie Ihren Abend haben.¦Pensés pour voyager avec des enfants : eaux calmes, moniteurs diplômés, horaires confortables et une nounou pour que vous ayez aussi votre soirée.¦Pensati per viaggiare con bambini: acque tranquille, istruttori qualificati, orari comodi e una tata perché anche voi abbiate la vostra serata.
Solo para organizarte: no se reserva nada.¦Just to organise your days: nothing is booked.¦Nur zur Planung: Es wird nichts gebucht.¦Juste pour vous organiser : rien n'est réservé.¦Solo per organizzarti: non si prenota nulla.
Tu elección para esta parada¦Your choice for this stop¦Ihre Wahl für diesen Halt¦Votre choix pour cette étape¦La tua scelta per questa tappa
Que lo organice mi concierge¦Let my concierge arrange it¦Mein Concierge soll es organisieren¦Mon concierge s'en occupe¦Lo organizza il mio concierge
Quitar esta parada¦Remove this stop¦Diesen Halt entfernen¦Retirer cette étape¦Rimuovi questa tappa
Todo el plan¦Whole plan¦Ganzer Plan¦Tout le plan¦Tutto il piano
Revisa cada día: puedes cambiar el proveedor de cualquier parada, dejarla en manos de tu concierge o quitarla antes de pedir el plan.¦Check each day: you can change the provider of any stop, leave it to your concierge or remove it before requesting the plan.¦Prüfen Sie jeden Tag: Sie können den Anbieter jedes Halts ändern, ihn Ihrem Concierge überlassen oder ihn entfernen, bevor Sie den Plan anfragen.¦Vérifiez chaque jour : vous pouvez changer le prestataire de n'importe quelle étape, la confier à votre concierge ou la retirer avant de demander le plan.¦Controlla ogni giorno: puoi cambiare il fornitore di qualsiasi tappa, affidarla al tuo concierge o toglierla prima di richiedere il piano.
Puedes cambiar el proveedor de cualquier parada, dejarla en manos de tu concierge o quitarla antes de pedir el plan.¦You can change the provider of any stop, leave it to your concierge or remove it before requesting the plan.¦Sie können den Anbieter jedes Halts ändern, ihn Ihrem Concierge überlassen oder ihn entfernen, bevor Sie den Plan anfragen.¦Vous pouvez changer le prestataire de n'importe quelle étape, la confier à votre concierge ou la retirer avant de demander le plan.¦Puoi cambiare il fornitore di qualsiasi tappa, affidarla al tuo concierge o toglierla prima di richiedere il piano.
Día libre. Pide lo que quieras en «¿Algo que debamos saber?» o añádelo desde Explorar.¦Free day. Ask for anything in “Anything we should know?” or add it from Explore.¦Freier Tag. Wünsche unter „Sollten wir etwas wissen?“ angeben oder über Entdecken hinzufügen.¦Journée libre. Demandez ce que vous voulez dans « Quelque chose à savoir ? » ou ajoutez-le depuis Explorer.¦Giorno libero. Chiedi ciò che vuoi in «C'è qualcosa che dovremmo sapere?» o aggiungilo da Esplora.
Día 4¦Day 4¦Tag 4¦Jour 4¦Giorno 4
Día 5¦Day 5¦Tag 5¦Jour 5¦Giorno 5
Día 6¦Day 6¦Tag 6¦Jour 6¦Giorno 6
Día 7¦Day 7¦Tag 7¦Jour 7¦Giorno 7
Día 8¦Day 8¦Tag 8¦Jour 8¦Giorno 8
Día 9¦Day 9¦Tag 9¦Jour 9¦Giorno 9
Día 10¦Day 10¦Tag 10¦Jour 10¦Giorno 10
Día 11¦Day 11¦Tag 11¦Jour 11¦Giorno 11
Día 12¦Day 12¦Tag 12¦Jour 12¦Giorno 12
Día 13¦Day 13¦Tag 13¦Jour 13¦Giorno 13
Día 14¦Day 14¦Tag 14¦Jour 14¦Giorno 14
Toda la estancia¦Whole stay¦Gesamter Aufenthalt¦Tout le séjour¦Tutto il soggiorno
Durante el día¦During the day¦Im Laufe des Tages¦Pendant la journée¦Durante il giorno
Este establecimiento solo acepta reservas de agencias. Tu concierge lo reserva por ti en nombre de V Concierge y te confirma la disponibilidad y el precio antes de pagar.¦This venue only accepts bookings from agencies. Your concierge books it for you on behalf of V Concierge and confirms availability and price before you pay.¦Dieses Lokal nimmt nur Buchungen von Agenturen an. Ihr Concierge bucht für Sie im Namen von V Concierge und bestätigt Verfügbarkeit und Preis, bevor Sie bezahlen.¦Cet établissement n'accepte que les réservations d'agences. Votre concierge réserve pour vous au nom de V Concierge et vous confirme la disponibilité et le prix avant le paiement.¦Questo locale accetta solo prenotazioni da agenzie. Il tuo concierge prenota per te a nome di V Concierge e ti conferma disponibilità e prezzo prima del pagamento.
Pedir a mi concierge¦Ask my concierge¦Meinen Concierge fragen¦Demander à mon concierge¦Chiedi al mio concierge
Este establecimiento gestiona sus reservas en su web oficial. Reservando desde nuestro enlace, tu reserva queda vinculada a V Concierge y tu concierge puede ayudarte si lo necesitas.¦This venue handles its bookings on its official website. Book through our link so your booking is linked to V Concierge and your concierge can help if you need it.¦Dieses Lokal verwaltet seine Buchungen auf der offiziellen Website. Wenn Sie über unseren Link buchen, ist Ihre Buchung mit V Concierge verknüpft und Ihr Concierge kann Ihnen bei Bedarf helfen.¦Cet établissement gère ses réservations sur son site officiel. En réservant via notre lien, votre réservation est liée à V Concierge et votre concierge peut vous aider si besoin.¦Questo locale gestisce le prenotazioni sul suo sito ufficiale. Prenotando dal nostro link, la tua prenotazione resta collegata a V Concierge e il tuo concierge può aiutarti se serve.
Código V Concierge¦V Concierge code¦V Concierge-Code¦Code V Concierge¦Codice V Concierge
(si la web te lo pide, escríbelo)¦(enter it if the website asks for it)¦(eingeben, falls die Website danach fragt)¦(saisissez-le si le site le demande)¦(inseriscilo se il sito lo chiede)
Reservar en la web oficial¦Book on the official website¦Auf der offiziellen Website buchen¦Réserver sur le site officiel¦Prenota sul sito ufficiale
Se abre en una pestaña nueva.¦Opens in a new tab.¦Öffnet sich in einem neuen Tab.¦S'ouvre dans un nouvel onglet.¦Si apre in una nuova scheda.
Prefiero que lo reserve mi concierge¦I'd rather my concierge booked it¦Lieber soll mein Concierge buchen¦Je préfère que mon concierge réserve¦Preferisco che prenoti il mio concierge
Pedido a tu concierge¦Sent to your concierge¦An Ihren Concierge gesendet¦Envoyé à votre concierge¦Inviato al tuo concierge
Tu concierge lo reserva en nombre de V Concierge y te confirma la disponibilidad y el precio antes de pagar.¦Your concierge books it on behalf of V Concierge and confirms availability and price before you pay.¦Ihr Concierge bucht im Namen von V Concierge und bestätigt Verfügbarkeit und Preis, bevor Sie bezahlen.¦Votre concierge réserve au nom de V Concierge et vous confirme la disponibilité et le prix avant le paiement.¦Il tuo concierge prenota a nome di V Concierge e ti conferma disponibilità e prezzo prima del pagamento.
Lo reserva tu concierge¦Booked by your concierge¦Bucht Ihr Concierge¦Réservé par votre concierge¦Lo prenota il tuo concierge
como agencia, en nombre de V Concierge¦as an agency, on behalf of V Concierge¦als Agentur im Namen von V Concierge¦en tant qu'agence, au nom de V Concierge¦come agenzia, a nome di V Concierge
Este plan dura¦This plan lasts¦Dieser Plan dauert¦Ce plan dure¦Questo piano dura
días: las paradas se reparten desde el día que elijas.¦days: the stops are spread from the day you choose.¦Tage: Die Stationen werden ab dem gewählten Tag verteilt.¦jours : les étapes sont réparties à partir du jour choisi.¦giorni: le tappe si distribuiscono dal giorno che scegli.
Pon el nombre y las fechas del viaje¦Add the trip's name and dates¦Name und Daten der Reise angeben¦Indiquez le nom et les dates du voyage¦Inserisci nome e date del viaggio
Pasa sus paradas a tu planificador, día a día. No reserva nada.¦Puts its stops into your planner, day by day. Nothing is booked.¦Überträgt die Stationen Tag für Tag in Ihren Planer. Es wird nichts gebucht.¦Place ses étapes dans votre planificateur, jour par jour. Rien n'est réservé.¦Porta le tappe nel tuo planner, giorno per giorno. Non si prenota nulla.
Para organizar tus días. No reserva nada.¦To organise your days. Nothing is booked.¦Zur Planung Ihrer Tage. Es wird nichts gebucht.¦Pour organiser vos journées. Rien n'est réservé.¦Per organizzare le tue giornate. Non si prenota nulla.
Al aterrizar¦On landing¦Bei der Landung¦À l'atterrissage¦All'atterraggio
Antes¦Before¦Vorher¦Avant¦Prima
Cada mediodía¦Every midday¦Jeden Mittag¦Chaque midi¦Ogni mezzogiorno
Cada noche¦Every night¦Jeden Abend¦Chaque soir¦Ogni sera
Cuando quieras¦Whenever you like¦Wann Sie möchten¦Quand vous voulez¦Quando vuoi
Después¦After¦Danach¦Après¦Dopo
Domingo¦Sunday¦Sonntag¦Dimanche¦Domenica
El día¦On the day¦Am Tag¦Le jour J¦Il giorno
Lunes¦Monday¦Montag¦Lundi¦Lunedì
Mañana¦Morning¦Vormittag¦Matin¦Mattina
Meses antes¦Months before¦Monate vorher¦Des mois avant¦Mesi prima
Noche 1¦Night 1¦Abend 1¦Soir 1¦Sera 1
Noche 2¦Night 2¦Abend 2¦Soir 2¦Sera 2
Noche 3¦Night 3¦Abend 3¦Soir 3¦Sera 3
Primera noche¦First night¦Erster Abend¦Premier soir¦Prima sera
Sábado¦Saturday¦Samstag¦Samedi¦Sabato
Toda la noche¦All night¦Die ganze Nacht¦Toute la nuit¦Tutta la notte
Viernes¦Friday¦Freitag¦Vendredi¦Venerdì
Importe retenido en tu tarjeta¦Amount held on your card¦Betrag auf Ihrer Karte reserviert¦Montant bloqué sur votre carte¦Importo trattenuto sulla tua carta
Importe retenido en la tarjeta del cliente¦Amount held on the client's card¦Betrag auf der Karte des Kunden reserviert¦Montant bloqué sur la carte du client¦Importo trattenuto sulla carta del cliente
Retenido:¦Held:¦Reserviert:¦Bloqué :¦Trattenuto:
No es un cobro: se cobra solo cuando el proveedor confirma y, si no confirma, se libera sin coste.¦It is not a charge: it is only charged when the provider confirms, and if they don't, it is released at no cost.¦Das ist keine Abbuchung: Belastet wird erst, wenn der Anbieter bestätigt; bestätigt er nicht, wird der Betrag kostenlos freigegeben.¦Ce n'est pas un paiement : le montant n'est débité que si le prestataire confirme ; sinon, il est libéré sans frais.¦Non è un addebito: viene addebitato solo quando il fornitore conferma e, se non conferma, viene sbloccato senza costi.
Asegura tu reserva mientras el proveedor confirma¦Secure your booking while the provider confirms¦Sichern Sie Ihre Buchung, während der Anbieter bestätigt¦Sécurisez votre réservation pendant que le prestataire confirme¦Assicura la tua prenotazione mentre il fornitore conferma
Retenemos¦We hold¦Wir reservieren¦Nous bloquons¦Tratteniamo
en tu tarjeta, sin cobrarlos. Si el proveedor confirma, se cobran al momento y la reserva queda pagada sin que tengas que hacer nada más. Si no confirma o cancelas, la retención se libera.¦on your card without charging it. If the provider confirms, it is charged at once and your booking is paid with nothing more to do. If they don't confirm or you cancel, the hold is released.¦auf Ihrer Karte, ohne abzubuchen. Bestätigt der Anbieter, wird sofort abgebucht und Ihre Buchung ist bezahlt, ohne dass Sie noch etwas tun müssen. Bestätigt er nicht oder stornieren Sie, wird die Reservierung freigegeben.¦sur votre carte, sans le débiter. Si le prestataire confirme, il est débité aussitôt et votre réservation est payée sans autre démarche. S'il ne confirme pas ou si vous annulez, le blocage est levé.¦sulla tua carta, senza addebitarlo. Se il fornitore conferma, viene addebitato subito e la prenotazione risulta pagata senza che tu debba fare altro. Se non conferma o annulli, l'importo viene sbloccato.
Se admiten tarjeta, Apple Pay, Google Pay, PayPal y Link. Si prefieres pagar después, no hagas nada: te avisaremos cuando confirme.¦Card, Apple Pay, Google Pay, PayPal and Link are accepted. If you'd rather pay later, do nothing: we'll let you know when they confirm.¦Karte, Apple Pay, Google Pay, PayPal und Link werden akzeptiert. Wenn Sie lieber später zahlen, tun Sie nichts: Wir melden uns, sobald bestätigt ist.¦Carte, Apple Pay, Google Pay, PayPal et Link sont acceptés. Si vous préférez payer plus tard, ne faites rien : nous vous préviendrons dès la confirmation.¦Si accettano carta, Apple Pay, Google Pay, PayPal e Link. Se preferisci pagare dopo, non fare nulla: ti avviseremo quando conferma.
en mi tarjeta¦on my card¦auf meiner Karte¦sur ma carte¦sulla mia carta
Importe retenido en tu tarjeta: se cobrará solo si el proveedor confirma¦Amount held on your card: it will only be charged if the provider confirms¦Betrag auf Ihrer Karte reserviert: Abgebucht wird nur, wenn der Anbieter bestätigt¦Montant bloqué sur votre carte : il ne sera débité que si le prestataire confirme¦Importo trattenuto sulla tua carta: verrà addebitato solo se il fornitore conferma
Al guardar, el nombre, la descripción y los extras se traducen solos a los otros 13 idiomas de la web. Si cambias el texto, se vuelven a traducir.¦When you save, the name, description and extras are translated automatically into the site's other 13 languages. If you change the text, they are translated again.¦Beim Speichern werden Name, Beschreibung und Extras automatisch in die 13 weiteren Sprachen der Website übersetzt. Wenn Sie den Text ändern, wird neu übersetzt.¦À l'enregistrement, le nom, la description et les extras sont traduits automatiquement dans les 13 autres langues du site. Si vous modifiez le texte, ils sont retraduits.¦Al salvataggio, nome, descrizione ed extra vengono tradotti automaticamente nelle altre 13 lingue del sito. Se modifichi il testo, vengono tradotti di nuovo.
Tu itinerario¦Your itinerary¦Ihr Reiseplan¦Votre itinéraire¦Il tuo itinerario
En el carrito¦In your cart¦Im Warenkorb¦Dans le panier¦Nel carrello
Reservar lo del carrito¦Book what's in your cart¦Warenkorb buchen¦Réserver le panier¦Prenota il carrello
Lo que has reservado y lo que tienes en el carrito, por orden de fecha y hora. Se actualiza solo.¦What you have booked and what is in your cart, in order of date and time. It updates automatically.¦Ihre Buchungen und Ihr Warenkorb, nach Datum und Uhrzeit geordnet. Wird automatisch aktualisiert.¦Vos réservations et votre panier, par ordre de date et d'heure. Mis à jour automatiquement.¦Le tue prenotazioni e il tuo carrello, in ordine di data e ora. Si aggiorna da solo.
Aún no tienes nada reservado ni en el carrito. Lo que reserves o añadas al carrito aparecerá aquí, por orden de fecha y hora.¦You have nothing booked or in your cart yet. Whatever you book or add to your cart will appear here, in order of date and time.¦Sie haben noch nichts gebucht und nichts im Warenkorb. Was Sie buchen oder in den Warenkorb legen, erscheint hier, nach Datum und Uhrzeit geordnet.¦Vous n'avez encore rien réservé ni rien dans votre panier. Ce que vous réservez ou ajoutez au panier apparaîtra ici, par ordre de date et d'heure.¦Non hai ancora prenotato nulla né aggiunto nulla al carrello. Ciò che prenoti o aggiungi al carrello apparirà qui, in ordine di data e ora.
Fotos y vídeo¦Photos and video¦Fotos und Video¦Photos et vidéo¦Foto e video
Añadir fotos o un vídeo¦Add photos or a video¦Fotos oder ein Video hinzufügen¦Ajouter des photos ou une vidéo¦Aggiungi foto o un video
Esta ficha tiene vídeo: pulsa en la imagen para verlo.¦This listing has a video: tap the image to watch it.¦Dieses Angebot hat ein Video: Tippen Sie auf das Bild, um es anzusehen.¦Cette fiche a une vidéo : touchez l'image pour la voir.¦Questa scheda ha un video: tocca l'immagine per guardarlo.
Subiendo el vídeo…¦Uploading the video…¦Video wird hochgeladen…¦Envoi de la vidéo…¦Caricamento del video…
Este servicio ya tiene un vídeo. Quita el anterior para subir otro.¦This service already has a video. Remove it to upload another.¦Diese Leistung hat bereits ein Video. Entfernen Sie es, um ein anderes hochzuladen.¦Ce service a déjà une vidéo. Retirez-la pour en ajouter une autre.¦Questo servizio ha già un video. Rimuovilo per caricarne un altro.
Fotos: JPG, PNG o WebP, hasta 8 MB. Vídeo: uno por servicio, MP4 o MOV, hasta 60 segundos y 50 MB. El vídeo sale en la ficha con la primera foto de portada y solo se descarga si el cliente lo reproduce. Si grabas con iPhone, usa el formato «Más compatible» (Ajustes › Cámara › Formatos).¦Photos: JPG, PNG or WebP, up to 8 MB. Video: one per service, MP4 or MOV, up to 60 seconds and 50 MB. The video appears on the listing with the first photo as its cover and only downloads if the client plays it. If you film on an iPhone, use the «Most Compatible» format (Settings › Camera › Formats).¦Fotos: JPG, PNG oder WebP, bis 8 MB. Video: eines pro Leistung, MP4 oder MOV, bis 60 Sekunden und 50 MB. Das Video erscheint im Angebot mit dem ersten Foto als Titelbild und wird nur geladen, wenn der Kunde es abspielt. Wenn Sie mit dem iPhone filmen, wählen Sie das Format «Maximale Kompatibilität» (Einstellungen › Kamera › Formate).¦Photos : JPG, PNG ou WebP, jusqu'à 8 Mo. Vidéo : une par service, MP4 ou MOV, jusqu'à 60 secondes et 50 Mo. La vidéo apparaît sur la fiche avec la première photo en couverture et ne se télécharge que si le client la lance. Si vous filmez avec un iPhone, choisissez le format « Le plus compatible » (Réglages › Appareil photo › Formats).¦Foto: JPG, PNG o WebP, fino a 8 MB. Video: uno per servizio, MP4 o MOV, fino a 60 secondi e 50 MB. Il video appare nella scheda con la prima foto come copertina e si scarica solo se il cliente lo avvia. Se registri con iPhone, usa il formato «Più compatibile» (Impostazioni › Fotocamera › Formati).
Vídeo¦Video¦Video¦Vidéo¦Video
Hasta 15 días. Después puedes añadir días o semanas desde el viaje.¦Up to 15 days. You can add more days or weeks from the trip later.¦Bis zu 15 Tage. Später können Sie in der Reise Tage oder Wochen hinzufügen.¦Jusqu'à 15 jours. Vous pourrez ensuite ajouter des jours ou des semaines depuis le voyage.¦Fino a 15 giorni. Poi puoi aggiungere giorni o settimane dal viaggio.
Crea el viaje con 15 días como máximo. Después puedes añadir días o semanas desde el viaje.¦Create the trip with 15 days at most. You can add more days or weeks from the trip later.¦Erstellen Sie die Reise mit höchstens 15 Tagen. Später können Sie Tage oder Wochen hinzufügen.¦Créez le voyage avec 15 jours maximum. Vous pourrez ensuite ajouter des jours ou des semaines.¦Crea il viaggio con al massimo 15 giorni. Poi puoi aggiungere giorni o settimane.
Añadir al final del viaje:¦Add to the end of the trip:¦Am Ende der Reise hinzufügen:¦Ajouter à la fin du voyage :¦Aggiungi alla fine del viaggio:
+1 semana¦+1 week¦+1 Woche¦+1 semaine¦+1 settimana
+2 semanas¦+2 weeks¦+2 Wochen¦+2 semaines¦+2 settimane
Ver los días siguientes¦See the following days¦Die nächsten Tage ansehen¦Voir les jours suivants¦Vedi i giorni successivi
Añadido 1 día al viaje¦1 day added to the trip¦1 Tag zur Reise hinzugefügt¦1 jour ajouté au voyage¦1 giorno aggiunto al viaggio
Añadida 1 semana al viaje¦1 week added to the trip¦1 Woche zur Reise hinzugefügt¦1 semaine ajoutée au voyage¦1 settimana aggiunta al viaggio
Añadidas 2 semanas al viaje¦2 weeks added to the trip¦2 Wochen zur Reise hinzugefügt¦2 semaines ajoutées au voyage¦2 settimane aggiunte al viaggio
Visitas¦Visits¦Besuche¦Visites¦Visite
visitas hoy¦visits today¦Besuche heute¦visites aujourd'hui¦visite oggi
últimos 7 días¦last 7 days¦letzte 7 Tage¦7 derniers jours¦ultimi 7 giorni
últimos 30 días¦last 30 days¦letzte 30 Tage¦30 derniers jours¦ultimi 30 giorni
visitantes únicos (30 días)¦unique visitors (30 days)¦Einzelbesucher (30 Tage)¦visiteurs uniques (30 jours)¦visitatori unici (30 giorni)
reservas (30 días)¦bookings (30 days)¦Buchungen (30 Tage)¦réservations (30 jours)¦prenotazioni (30 giorni)
de visitantes que reservan¦of visitors who book¦der Besucher buchen¦des visiteurs réservent¦dei visitatori prenota
Por servicio¦By service¦Nach Leistung¦Par service¦Per servizio
7 días¦7 days¦7 Tage¦7 jours¦7 giorni
30 días¦30 days¦30 Tage¦30 jours¦30 giorni
Únicos (30 días)¦Unique (30 days)¦Einzelbesucher (30 Tage)¦Uniques (30 jours)¦Unici (30 giorni)
Reservas (30 días)¦Bookings (30 days)¦Buchungen (30 Tage)¦Réservations (30 jours)¦Prenotazioni (30 giorni)
Por meses¦By month¦Nach Monaten¦Par mois¦Per mese
Visitantes únicos (suma por días)¦Unique visitors (sum of days)¦Einzelbesucher (Summe der Tage)¦Visiteurs uniques (somme des jours)¦Visitatori unici (somma dei giorni)
Todavía no hay servicios.¦There are no services yet.¦Noch keine Leistungen.¦Pas encore de services.¦Ancora nessun servizio.
Visitas a las fichas de tus servicios en la web y la app. Un visitante único es la misma persona aunque abra la ficha varias veces el mismo día. No cuentan los robots ni las visitas de tu equipo.¦Visits to your service listings on the website and the app. A unique visitor is the same person even if they open the listing several times on the same day. Bots and visits from your team are not counted.¦Besuche Ihrer Angebotsseiten auf der Website und in der App. Ein Einzelbesucher ist dieselbe Person, auch wenn sie die Seite am selben Tag mehrmals öffnet. Bots und Besuche Ihres Teams werden nicht gezählt.¦Visites des fiches de vos services sur le site et l'application. Un visiteur unique est la même personne, même si elle ouvre la fiche plusieurs fois le même jour. Les robots et les visites de votre équipe ne sont pas comptés.¦Visite alle schede dei tuoi servizi sul sito e nell'app. Un visitatore unico è la stessa persona anche se apre la scheda più volte nello stesso giorno. Non si contano i bot né le visite del tuo team.
Destacar un servicio lo pone entre los primeros del catálogo y de su categoría: puedes hacerlo en Servicios.¦Featuring a service puts it among the first in the catalogue and its category: you can do it in Services.¦Eine hervorgehobene Leistung erscheint ganz oben im Katalog und in ihrer Kategorie: Das geht unter Leistungen.¦Mettre un service en avant le place parmi les premiers du catalogue et de sa catégorie : faites-le dans Services.¦Mettere in evidenza un servizio lo porta tra i primi del catalogo e della sua categoria: puoi farlo in Servizi.
Un anuncio destacado aparece el primero del catálogo y de su categoría, con la marca «Destacado», durante los días que elijas.¦A featured listing appears first in the catalogue and its category, with the «Featured» badge, for the days you choose.¦Eine hervorgehobene Anzeige erscheint mit dem Abzeichen «Hervorgehoben» an erster Stelle im Katalog und in ihrer Kategorie, für die Tage, die Sie wählen.¦Une annonce mise en avant apparaît en premier dans le catalogue et sa catégorie, avec le badge « En vedette », pendant les jours que vous choisissez.¦Un annuncio in evidenza appare per primo nel catalogo e nella sua categoria, con il marchio «In evidenza», per i giorni che scegli.
Por días¦By the day¦Pro Tag¦À la journée¦A giorni
Por semanas¦By the week¦Pro Woche¦À la semaine¦A settimane
+ IVA por día¦+ VAT per day¦+ MwSt. pro Tag¦+ TVA par jour¦+ IVA al giorno
+ IVA por semana¦+ VAT per week¦+ MwSt. pro Woche¦+ TVA par semaine¦+ IVA a settimana
+ IVA por mes¦+ VAT per month¦+ MwSt. pro Monat¦+ TVA par mois¦+ IVA al mese
Pago con tarjeta; la factura te llega a tu panel. Si el anuncio ya está destacado, el periodo nuevo empieza cuando termina el actual. No se renueva solo.¦Card payment; the invoice arrives in your panel. If the listing is already featured, the new period starts when the current one ends. It does not renew automatically.¦Zahlung per Karte; die Rechnung erhalten Sie in Ihrem Bereich. Ist die Anzeige bereits hervorgehoben, beginnt der neue Zeitraum nach dem aktuellen. Keine automatische Verlängerung.¦Paiement par carte ; la facture arrive dans votre espace. Si l'annonce est déjà en vedette, la nouvelle période commence à la fin de l'actuelle. Pas de renouvellement automatique.¦Pagamento con carta; la fattura arriva nel tuo pannello. Se l'annuncio è già in evidenza, il nuovo periodo inizia quando finisce quello attuale. Non si rinnova da solo.
Ampliar¦Extend¦Verlängern¦Prolonger¦Estendi
Semanas¦Weeks¦Wochen¦Semaines¦Settimane
Meses¦Months¦Monate¦Mois¦Mesi
por anuncio y mes, o por días y semanas. Publicar un servicio no tiene coste fijo: V Concierge cobra su comisión solo por las reservas.¦per listing and month, or by the day or week. Publishing a service has no fixed cost: V Concierge only charges its commission on bookings.¦pro Anzeige und Monat, oder pro Tag und Woche. Eine Leistung zu veröffentlichen kostet nichts Festes: V Concierge berechnet seine Provision nur für Buchungen.¦par annonce et par mois, ou à la journée et à la semaine. Publier un service n'a aucun coût fixe : V Concierge ne prend sa commission que sur les réservations.¦per annuncio e mese, oppure a giorni e settimane. Pubblicare un servizio non ha costi fissi: V Concierge applica la sua commissione solo sulle prenotazioni.
Con un anuncio destacado, tu servicio sale el primero del catálogo y de su categoría durante los días que elijas.¦With a featured listing, your service appears first in the catalogue and its category for the days you choose.¦Mit einer hervorgehobenen Anzeige erscheint Ihre Leistung an den gewählten Tagen ganz oben im Katalog und in ihrer Kategorie.¦Avec une annonce en vedette, votre service apparaît en premier dans le catalogue et sa catégorie pendant les jours que vous choisissez.¦Con un annuncio in evidenza, il tuo servizio appare per primo nel catalogo e nella sua categoria per i giorni che scegli.
Web en construcción¦Website under construction¦Website im Aufbau¦Site en construction¦Sito in costruzione
Estamos terminando de preparar V Concierge. La empresa está en proceso de constitución:¦We are putting the finishing touches to V Concierge. The company is being incorporated:¦Wir stellen V Concierge gerade fertig. Das Unternehmen befindet sich in Gründung:¦Nous finalisons V Concierge. La société est en cours de constitution :¦Stiamo ultimando V Concierge. La società è in fase di costituzione:
todavía no aceptamos pagos¦we cannot accept payments yet¦wir können noch keine Zahlungen annehmen¦nous n'acceptons pas encore de paiements¦non accettiamo ancora pagamenti
. La web puede contener errores y faltan algunos datos pendientes de registro, como los datos de la empresa en las políticas y condiciones.¦. The website may contain errors and some details are still pending registration, such as the company details in the policies and terms.¦. Die Website kann Fehler enthalten, und einige Angaben stehen noch aus, etwa die Unternehmensdaten in den Richtlinien und Bedingungen.¦. Le site peut contenir des erreurs et certaines informations sont en attente d'enregistrement, comme les coordonnées de la société dans les politiques et conditions.¦. Il sito può contenere errori e mancano alcuni dati in attesa di registrazione, come i dati della società nelle politiche e condizioni.
Si quieres un presupuesto a medida o tienes cualquier consulta, escríbenos y te respondemos personalmente:¦If you would like a tailor-made quote or have any question, write to us and we will reply personally:¦Wenn Sie ein individuelles Angebot wünschen oder eine Frage haben, schreiben Sie uns, wir antworten persönlich:¦Pour un devis sur mesure ou toute question, écrivez-nous et nous vous répondrons personnellement :¦Se desideri un preventivo su misura o hai qualsiasi domanda, scrivici e ti risponderemo personalmente:
Todavía no aceptamos pagos: V Concierge está en proceso de constitución. Escríbenos por WhatsApp o email y te ayudamos con tu reserva.¦We cannot accept payments yet: V Concierge is being incorporated. Write to us on WhatsApp or by email and we will help you with your booking.¦Wir können noch keine Zahlungen annehmen: V Concierge befindet sich in Gründung. Schreiben Sie uns per WhatsApp oder E-Mail, wir helfen Ihnen bei Ihrer Buchung.¦Nous n'acceptons pas encore de paiements : V Concierge est en cours de constitution. Écrivez-nous sur WhatsApp ou par e-mail et nous vous aiderons pour votre réservation.¦Non accettiamo ancora pagamenti: V Concierge è in fase di costituzione. Scrivici su WhatsApp o per email e ti aiutiamo con la prenotazione.
Zona VIP¦VIP area¦VIP-Bereich¦Espace VIP¦Area VIP
Mesa VIP¦VIP table¦VIP-Tisch¦Table VIP¦Tavolo VIP
Cama balinesa¦Balinese bed¦Balinesenbett¦Lit balinais¦Letto balinese
No, gracias¦No, thanks¦Nein, danke¦Non, merci¦No, grazie
Entradas y mesas VIP¦Tickets and VIP tables¦Tickets und VIP-Tische¦Billets et tables VIP¦Biglietti e tavoli VIP
Reservar cama o mesa¦Book a bed or table¦Bett oder Tisch reservieren¦Réserver un lit ou une table¦Prenota letto o tavolo
Tu noche: entradas y mesas VIP¦Your night: tickets and VIP tables¦Ihre Nacht: Tickets und VIP-Tische¦Votre soirée : billets et tables VIP¦La tua serata: biglietti e tavoli VIP
Elige qué quieres en cada club. Lo reservamos junto con el resto del plan y te confirmamos precio y disponibilidad antes de pagar.¦Choose what you want at each club. We book it with the rest of the plan and confirm price and availability before you pay.¦Wählen Sie, was Sie in jedem Club möchten. Wir buchen es mit dem Rest des Plans und bestätigen Preis und Verfügbarkeit vor der Zahlung.¦Choisissez ce que vous voulez dans chaque club. Nous le réservons avec le reste du plan et confirmons prix et disponibilité avant le paiement.¦Scegli cosa vuoi in ogni club. Lo prenotiamo con il resto del piano e confermiamo prezzo e disponibilità prima del pagamento.
Presupuesto para la mesa (consumo mínimo)¦Table budget (minimum spend)¦Budget für den Tisch (Mindestverzehr)¦Budget pour la table (consommation minimum)¦Budget per il tavolo (consumo minimo)
Hasta 1.000 €¦Up to €1,000¦Bis 1.000 €¦Jusqu'à 1 000 €¦Fino a 1.000 €
De 1.000 a 3.000 €¦€1,000 to €3,000¦1.000 bis 3.000 €¦De 1 000 à 3 000 €¦Da 1.000 a 3.000 €
De 3.000 a 6.000 €¦€3,000 to €6,000¦3.000 bis 6.000 €¦De 3 000 à 6 000 €¦Da 3.000 a 6.000 €
Más de 6.000 €¦Over €6,000¦Über 6.000 €¦Plus de 6 000 €¦Oltre 6.000 €
Llegada a Ibiza¦Arrival in Ibiza¦Ankunft auf Ibiza¦Arrivée à Ibiza¦Arrivo a Ibiza
Quiero que mi concierge me reciba en el aeropuerto¦I would like my concierge to meet me at the airport¦Mein Concierge soll mich am Flughafen empfangen¦Je souhaite que mon concierge m'accueille à l'aéroport¦Vorrei che il mio concierge mi accogliesse in aeroporto
Tu concierge te espera a la salida con tu nombre, te ayuda con el equipaje y te acompaña al coche hasta tu alojamiento.¦Your concierge waits for you at arrivals with your name, helps with your luggage and takes you to the car to your accommodation.¦Ihr Concierge erwartet Sie am Ausgang mit Ihrem Namen, hilft mit dem Gepäck und begleitet Sie zum Wagen bis zu Ihrer Unterkunft.¦Votre concierge vous attend à la sortie avec votre nom, vous aide avec vos bagages et vous accompagne jusqu'à la voiture vers votre logement.¦Il tuo concierge ti aspetta all'uscita con il tuo nome, ti aiuta con i bagagli e ti accompagna all'auto fino al tuo alloggio.
Número de vuelo¦Flight number¦Flugnummer¦Numéro de vol¦Numero di volo
Aeropuerto¦Airport¦Flughafen¦Aéroport¦Aeroporto
Personas que llegan¦People arriving¦Ankommende Personen¦Personnes qui arrivent¦Persone in arrivo
Aeropuerto de Ibiza (IBZ)¦Ibiza Airport (IBZ)¦Flughafen Ibiza (IBZ)¦Aéroport d'Ibiza (IBZ)¦Aeroporto di Ibiza (IBZ)
Terminal de aviación privada (FBO) de Ibiza¦Ibiza private aviation terminal (FBO)¦Privatflugterminal (FBO) Ibiza¦Terminal d'aviation privée (FBO) d'Ibiza¦Terminal per l'aviazione privata (FBO) di Ibiza
Puerto de Ibiza¦Port of Ibiza¦Hafen von Ibiza¦Port d'Ibiza¦Porto di Ibiza
Incluido en tu membresía¦Included in your membership¦In Ihrer Mitgliedschaft enthalten¦Inclus dans votre adhésion¦Incluso nella tua membership
Se suma a la propuesta del plan.¦Added to your plan proposal.¦Wird zum Angebot für den Plan hinzugefügt.¦Ajouté à la proposition du plan.¦Si aggiunge alla proposta del piano.
Reserva directa¦Direct booking¦Direktbuchung¦Réservation directe¦Prenotazione diretta
reserva inmediata¦instant booking¦Sofortbuchung¦réservation immédiate¦prenotazione immediata
confirma el establecimiento¦confirmed by the venue¦Bestätigung durch das Lokal¦confirmée par l'établissement¦conferma il locale
Reserva directa con nuestros proveedores¦Direct booking with our partners¦Direktbuchung bei unseren Partnern¦Réservation directe auprès de nos partenaires¦Prenotazione diretta con i nostri partner
Estos establecimientos trabajan con V Concierge. Al pedir el plan les enviamos la reserva automáticamente:¦These venues work with V Concierge. When you request the plan, we send them the booking automatically:¦Diese Lokale arbeiten mit V Concierge. Wenn Sie den Plan anfragen, senden wir ihnen die Buchung automatisch:¦Ces établissements travaillent avec V Concierge. Lorsque vous demandez le plan, nous leur envoyons la réservation automatiquement :¦Questi locali lavorano con V Concierge. Quando richiedi il piano, inviamo loro la prenotazione in automatico:
reserva inmediata: se paga al momento¦instant booking: paid right away¦Sofortbuchung: sofort bezahlt¦réservation immédiate : payée tout de suite¦prenotazione immediata: si paga subito
se retiene en tu tarjeta hasta que el establecimiento confirma¦held on your card until the venue confirms¦wird auf Ihrer Karte reserviert, bis das Lokal bestätigt¦bloqué sur votre carte jusqu'à la confirmation de l'établissement¦bloccato sulla tua carta finché il locale conferma
Los servicios de reserva inmediata se pagan al momento. Los que necesitan la confirmación del establecimiento se retienen en tu tarjeta, sin cobrarse, y solo se cobran cuando el establecimiento confirma; si no confirma, la retención se libera. Las paradas que no reservamos directamente las organiza tu concierge, que te confirma cada una y su precio antes de pagar.¦Instant-booking services are paid straight away. Those that need the venue's confirmation are held on your card without being charged, and are only charged once the venue confirms; if it doesn't, the hold is released. Your concierge arranges the stops we don't book directly and confirms each one and its price before you pay.¦Dienste mit Sofortbuchung werden sofort bezahlt. Dienste, die eine Bestätigung des Anbieters brauchen, werden auf Ihrer Karte reserviert, ohne abgebucht zu werden, und erst nach der Bestätigung belastet; ohne Bestätigung wird die Reservierung freigegeben. Die Halte, die wir nicht direkt buchen, organisiert Ihr Concierge und bestätigt Ihnen jeden einzelnen samt Preis, bevor Sie bezahlen.¦Les services à réservation immédiate sont payés tout de suite. Ceux qui nécessitent la confirmation de l'établissement sont bloqués sur votre carte sans être débités, et ne sont débités qu'une fois confirmés ; sans confirmation, le blocage est levé. Votre concierge organise les étapes que nous ne réservons pas directement et vous confirme chacune avec son prix avant le paiement.¦I servizi a prenotazione immediata si pagano subito. Quelli che richiedono la conferma della struttura vengono bloccati sulla tua carta senza addebito e si addebitano solo quando la struttura conferma; se non conferma, il blocco viene rilasciato. Le tappe che non prenotiamo direttamente le organizza il tuo concierge, che ti conferma ognuna e il suo prezzo prima del pagamento.
Inicia sesión para reservarlo directamente.¦Sign in to book it directly.¦Melden Sie sich an, um direkt zu buchen.¦Connectez-vous pour réserver directement.¦Accedi per prenotarlo direttamente.
Algunos servicios no se han podido reservar: tu concierge se ocupa de ellos.¦Some services could not be booked: your concierge will take care of them.¦Einige Leistungen konnten nicht gebucht werden: Ihr Concierge kümmert sich darum.¦Certains services n'ont pas pu être réservés : votre concierge s'en occupe.¦Alcuni servizi non sono stati prenotati: se ne occupa il tuo concierge.
Reservar ya estos¦Book these¦Jetzt buchen:¦Réserver ces¦Prenota ora questi
Ajustes de tu plan¦Changes to your plan¦Anpassungen Ihres Plans¦Ajustements de votre plan¦Modifiche al tuo piano
Otro establecimiento de las mismas características, a la misma hora:¦Another venue of the same kind, at the same time:¦Ein anderes Lokal derselben Art, zur selben Zeit:¦Un autre établissement du même type, à la même heure :¦Un altro locale dello stesso tipo, alla stessa ora:
Otra hora el mismo día:¦Another time the same day:¦Eine andere Uhrzeit am selben Tag:¦Une autre heure le même jour :¦Un altro orario lo stesso giorno:
Que mi concierge me lo confirme¦Let my concierge confirm it¦Mein Concierge soll es bestätigen¦Que mon concierge me le confirme¦Me lo confermi il mio concierge
Hablamos con el establecimiento y te confirmamos durante el día siguiente.¦We'll speak to the venue and confirm by the next day.¦Wir sprechen mit dem Lokal und bestätigen bis zum nächsten Tag.¦Nous contactons l'établissement et vous confirmons dans la journée de demain.¦Parliamo con il locale e ti confermiamo entro il giorno dopo.
No hay otra opción libre ahora mismo: hablamos con el establecimiento y te confirmamos durante el día siguiente.¦No other option is free right now: we'll speak to the venue and confirm by the next day.¦Gerade ist keine andere Option frei: Wir sprechen mit dem Lokal und bestätigen bis zum nächsten Tag.¦Aucune autre option n'est libre pour l'instant : nous contactons l'établissement et vous confirmons dans la journée de demain.¦Al momento non ci sono altre opzioni libere: parliamo con il locale e ti confermiamo entro il giorno dopo.
Tu concierge habla con el establecimiento y te lo confirma durante el día siguiente.¦Your concierge will speak to the venue and confirm by the next day.¦Ihr Concierge spricht mit dem Lokal und bestätigt bis zum nächsten Tag.¦Votre concierge contacte l'établissement et vous le confirme dans la journée de demain.¦Il tuo concierge parla con il locale e te lo conferma entro il giorno dopo.
Reserva enviada.¦Booking sent.¦Buchung gesendet.¦Réservation envoyée.¦Prenotazione inviata.
El establecimiento no puede atenderte a esa hora.¦The venue can't take you at that time.¦Das Lokal kann Sie zu dieser Uhrzeit nicht empfangen.¦L'établissement ne peut pas vous accueillir à cette heure.¦Il locale non può accoglierti a quell'ora.
Tu plan está en marcha¦Your plan is under way¦Ihr Plan läuft¦Votre plan est lancé¦Il tuo piano è avviato
Referencia de la solicitud¦Request reference¦Anfragereferenz¦Référence de la demande¦Riferimento della richiesta
no estaba disponible a esa hora. Lo hemos reservado en¦was not available at that time. We have booked it at¦war zu dieser Zeit nicht verfügbar. Wir haben gebucht bei¦n'était pas disponible à cette heure. Nous l'avons réservé chez¦non era disponibile a quell'ora. L'abbiamo prenotato presso
un establecimiento de las mismas características.¦a venue of the same kind.¦ein Lokal derselben Art.¦un établissement du même type.¦un locale dello stesso tipo.
Continuar al pago¦Continue to payment¦Weiter zur Zahlung¦Continuer vers le paiement¦Continua al pagamento
Ver mi plan¦View my plan¦Meinen Plan ansehen¦Voir mon plan¦Vedi il mio piano
Otro establecimiento de las mismas características, a la misma hora. Solo lo reservamos si lo eliges:¦Another venue of the same kind, at the same time. We only book it if you choose it:¦Ein anderes Lokal derselben Art, zur selben Zeit. Wir buchen es nur, wenn Sie es wählen:¦Un autre établissement du même type, à la même heure. Nous ne le réservons que si vous le choisissez :¦Un altro locale dello stesso tipo, alla stessa ora. Lo prenotiamo solo se lo scegli:
Otra hora el mismo día. Solo la reservamos si la eliges:¦Another time the same day. We only book it if you choose it:¦Eine andere Uhrzeit am selben Tag. Wir buchen sie nur, wenn Sie sie wählen:¦Une autre heure le même jour. Nous ne la réservons que si vous la choisissez :¦Un altro orario lo stesso giorno. Lo prenotiamo solo se lo scegli:
Hora de inicio¦Start time¦Beginn¦Heure de début¦Orario di inizio
Empieza siempre a las¦Always starts at¦Beginnt immer um¦Commence toujours à¦Inizia sempre alle
Horas de salida¦Departure times¦Abfahrtszeiten¦Heures de départ¦Orari di partenza
La hora la fija el proveedor por programación.¦The time is set by the provider's schedule.¦Die Uhrzeit legt der Anbieter nach Programm fest.¦L'heure est fixée par le programme du prestataire.¦L'orario è fissato dal programma del fornitore.
Hora de inicio fija por programación (el cliente no elige la hora)¦Fixed start time by schedule (the client does not choose the time)¦Feste Startzeit laut Programm (der Kunde wählt keine Uhrzeit)¦Heure de début fixe selon le programme (le client ne choisit pas l'heure)¦Orario di inizio fisso da programma (il cliente non sceglie l'ora)
Horas de inicio (separadas por comas)¦Start times (comma-separated)¦Startzeiten (durch Kommas getrennt)¦Heures de début (séparées par des virgules)¦Orari di inizio (separati da virgole)
Para salidas de barco, excursiones, cenas con espectáculo… Con una sola hora, el servicio empieza siempre a esa hora; con varias, el cliente elige una de ellas. Sin marcar, el cliente elige la hora dentro del horario de reserva.¦For boat departures, excursions, dinner shows… With one time, the service always starts then; with several, the client picks one. Unticked, the client chooses the time within the booking hours.¦Für Bootsabfahrten, Ausflüge, Dinnershows… Mit einer Uhrzeit beginnt der Service immer dann; mit mehreren wählt der Kunde eine davon. Ohne Haken wählt der Kunde die Uhrzeit innerhalb der Buchungszeiten.¦Pour les départs en bateau, excursions, dîners-spectacles… Avec une seule heure, le service commence toujours à cette heure ; avec plusieurs, le client en choisit une. Sans cocher, le client choisit l'heure dans les horaires de réservation.¦Per partenze in barca, escursioni, cene con spettacolo… Con un solo orario il servizio inizia sempre a quell'ora; con più orari il cliente ne sceglie uno. Senza spunta, il cliente sceglie l'ora negli orari di prenotazione.
Escribe al menos una hora de inicio, por ejemplo 10:00¦Enter at least one start time, e.g. 10:00¦Geben Sie mindestens eine Startzeit ein, z. B. 10:00¦Indiquez au moins une heure de début, par ex. 10:00¦Inserisci almeno un orario di inizio, ad es. 10:00
Mientras la reserva esté solicitada o pendiente de pago, puedes cancelarla desde la propia reserva. Si ya está pagada, se aplica la política de cancelación del servicio: escríbenos y lo gestionamos.¦While a booking is requested or awaiting payment, you can cancel it from the booking itself. If it's already paid, the service's cancellation policy applies: write to us and we'll handle it.¦Solange die Buchung angefragt ist oder auf Zahlung wartet, können Sie sie direkt stornieren. Ist sie bereits bezahlt, gelten die Stornierungsbedingungen der Leistung: Schreiben Sie uns, wir kümmern uns darum.¦Tant que la réservation est demandée ou en attente de paiement, vous pouvez l'annuler depuis la réservation. Si elle est déjà payée, la politique d'annulation du service s'applique : écrivez-nous et nous nous en occupons.¦Finché la prenotazione è richiesta o in attesa di pagamento, puoi cancellarla dalla prenotazione stessa. Se è già pagata, si applica la politica di cancellazione del servizio: scrivici e ce ne occupiamo.
¿Qué es Last minute?¦What is Last minute?¦Was ist Last minute?¦Qu'est-ce que Last minute ?¦Che cos'è Last minute?
Huecos libres y trayectos en vacío que los proveedores publican a precio especial, con fechas y precio cerrados.¦Free slots and empty legs that providers publish at a special price, with fixed dates and price.¦Freie Termine und Leerfahrten, die Anbieter zum Sonderpreis veröffentlichen, mit festen Daten und Preisen.¦Créneaux libres et trajets à vide publiés par les prestataires à prix spécial, avec dates et prix fixes.¦Disponibilità libere e tratte a vuoto pubblicate dai fornitori a prezzo speciale, con date e prezzo fissi.
¿Cómo uso mi saldo V Concierge?¦How do I use my V Concierge balance?¦Wie nutze ich mein V-Concierge-Guthaben?¦Comment utiliser mon solde V Concierge ?¦Come uso il mio saldo V Concierge?
Indícalo en las notas de la reserva o pídeselo a tu concierge y lo descontamos del pago.¦Mention it in the booking notes or ask your concierge and we'll deduct it from the payment.¦Vermerken Sie es in den Buchungshinweisen oder sagen Sie es Ihrem Concierge; wir ziehen es von der Zahlung ab.¦Indiquez-le dans les notes de la réservation ou demandez-le à votre concierge et nous le déduisons du paiement.¦Indicalo nelle note della prenotazione o chiedilo al tuo concierge e lo scaliamo dal pagamento.
¿Qué métodos de pago aceptáis?¦Which payment methods do you accept?¦Welche Zahlungsmethoden akzeptieren Sie?¦Quels moyens de paiement acceptez-vous ?¦Quali metodi di pagamento accettate?
Tarjeta (Visa, Mastercard, American Express), Apple Pay, Google Pay, PayPal, Link, Revolut Pay y Bizum, a través de Stripe.¦Card (Visa, Mastercard, American Express), Apple Pay, Google Pay, PayPal, Link, Revolut Pay and Bizum, through Stripe.¦Karte (Visa, Mastercard, American Express), Apple Pay, Google Pay, PayPal, Link, Revolut Pay und Bizum über Stripe.¦Carte (Visa, Mastercard, American Express), Apple Pay, Google Pay, PayPal, Link, Revolut Pay et Bizum, via Stripe.¦Carta (Visa, Mastercard, American Express), Apple Pay, Google Pay, PayPal, Link, Revolut Pay e Bizum, tramite Stripe.
¿No encuentras la respuesta?¦Can't find the answer?¦Keine Antwort gefunden?¦Vous ne trouvez pas la réponse ?¦Non trovi la risposta?
Escribe a tu concierge¦Write to your concierge¦Schreiben Sie Ihrem Concierge¦Écrivez à votre concierge¦Scrivi al tuo concierge
¿Qué ha pasado?¦What happened?¦Was ist passiert?¦Que s'est-il passé ?¦Che cosa è successo?
@Qué estabas haciendo, qué esperabas y qué ha ocurrido¦What you were doing, what you expected and what happened¦Was Sie getan haben, was Sie erwartet haben und was passiert ist¦Ce que vous faisiez, ce que vous attendiez et ce qui s'est passé¦Cosa stavi facendo, cosa ti aspettavi e cosa è successo
Gracias. Lo revisamos enseguida.¦Thank you. We'll look into it right away.¦Danke. Wir sehen uns das sofort an.¦Merci. Nous regardons cela tout de suite.¦Grazie. Lo verifichiamo subito.
Usamos tus datos solo para gestionar tus reservas, pagos y membresía. Puedes descargar una copia o pedir que borremos tu cuenta.¦We only use your data to manage your bookings, payments and membership. You can download a copy or ask us to delete your account.¦Wir nutzen Ihre Daten nur für Buchungen, Zahlungen und Mitgliedschaft. Sie können eine Kopie herunterladen oder die Löschung Ihres Kontos verlangen.¦Nous utilisons vos données uniquement pour gérer vos réservations, paiements et adhésion. Vous pouvez en télécharger une copie ou demander la suppression de votre compte.¦Usiamo i tuoi dati solo per gestire prenotazioni, pagamenti e membership. Puoi scaricarne una copia o chiedere di cancellare il tuo account.
Descargar mis datos¦Download my data¦Meine Daten herunterladen¦Télécharger mes données¦Scarica i miei dati
Solicitar borrado de mi cuenta¦Request deletion of my account¦Löschung meines Kontos beantragen¦Demander la suppression de mon compte¦Richiedi la cancellazione del mio account
Solicitud enviada. Te confirmamos el borrado por email.¦Request sent. We'll confirm the deletion by email.¦Anfrage gesendet. Wir bestätigen die Löschung per E-Mail.¦Demande envoyée. Nous vous confirmerons la suppression par e-mail.¦Richiesta inviata. Ti confermeremo la cancellazione via email.
Reserva confirmada: falta el pago¦Booking confirmed: payment pending¦Buchung bestätigt: Zahlung ausstehend¦Réservation confirmée : paiement en attente¦Prenotazione confermata: manca il pagamento
Pago seguro con Stripe: tarjeta (Visa, Mastercard, American Express), Apple Pay, Google Pay, PayPal, Link, Revolut Pay o Bizum, según tu dispositivo y tu banco.¦Secure payment with Stripe: card (Visa, Mastercard, American Express), Apple Pay, Google Pay, PayPal, Link, Revolut Pay or Bizum, depending on your device and bank.¦Sichere Zahlung mit Stripe: Karte (Visa, Mastercard, American Express), Apple Pay, Google Pay, PayPal, Link, Revolut Pay oder Bizum, je nach Gerät und Bank.¦Paiement sécurisé avec Stripe : carte (Visa, Mastercard, American Express), Apple Pay, Google Pay, PayPal, Link, Revolut Pay ou Bizum, selon votre appareil et votre banque.¦Pagamento sicuro con Stripe: carta (Visa, Mastercard, American Express), Apple Pay, Google Pay, PayPal, Link, Revolut Pay o Bizum, secondo il tuo dispositivo e la tua banca.
Pago recibido. Gracias: tu reserva está pagada.¦Payment received. Thank you: your booking is paid.¦Zahlung erhalten. Danke: Ihre Buchung ist bezahlt.¦Paiement reçu. Merci : votre réservation est réglée.¦Pagamento ricevuto. Grazie: la tua prenotazione è pagata.
Pago recibido. Lo confirmamos en unos segundos.¦Payment received. We'll confirm it in a few seconds.¦Zahlung erhalten. Wir bestätigen sie in wenigen Sekunden.¦Paiement reçu. Nous le confirmons dans quelques secondes.¦Pagamento ricevuto. Lo confermiamo tra pochi secondi.
Pago cancelado. Puedes intentarlo de nuevo cuando quieras.¦Payment cancelled. You can try again whenever you like.¦Zahlung abgebrochen. Sie können es jederzeit erneut versuchen.¦Paiement annulé. Vous pouvez réessayer quand vous voulez.¦Pagamento annullato. Puoi riprovare quando vuoi.
No se ha podido abrir el pago¦The payment page could not be opened¦Die Zahlungsseite konnte nicht geöffnet werden¦Impossible d'ouvrir la page de paiement¦Impossibile aprire la pagina di pagamento
El pago con tarjeta todavía no está activado¦Card payment is not activated yet¦Die Kartenzahlung ist noch nicht aktiviert¦Le paiement par carte n'est pas encore activé¦Il pagamento con carta non è ancora attivo
Esta reserva no está pendiente de pago¦This booking is not awaiting payment¦Diese Buchung wartet nicht auf Zahlung¦Cette réservation n'est pas en attente de paiement¦Questa prenotazione non è in attesa di pagamento
Membresía¦Membership¦Mitgliedschaft¦Adhésion¦Membership
Membresías¦Memberships¦Mitgliedschaften¦Adhésions¦Membership
Membresía V Concierge¦V Concierge membership¦V Concierge Mitgliedschaft¦Adhésion V Concierge¦Membership V Concierge
Vuelo en vacío¦Empty-leg flight¦Leerflug¦Vol à vide¦Volo a vuoto
Trayecto en vacío¦Empty leg¦Leerfahrt¦Trajet à vide¦Tratta a vuoto
Ahora mismo no hay ofertas last minute. Los proveedores publican nuevas a menudo: vuelve pronto.¦There are no last-minute offers right now. Providers post new ones often: check back soon.¦Im Moment gibt es keine Last-Minute-Angebote. Die Anbieter stellen oft neue ein – schauen Sie bald wieder vorbei.¦Aucune offre de dernière minute pour le moment. Les prestataires en publient souvent : revenez bientôt.¦Al momento non ci sono offerte last minute. I fornitori ne pubblicano spesso: torna presto.
Esta oferta ya no está disponible¦This offer is no longer available¦Dieses Angebot ist nicht mehr verfügbar¦Cette offre n'est plus disponible¦Questa offerta non è più disponibile
Ver otras ofertas¦See other offers¦Weitere Angebote ansehen¦Voir d'autres offres¦Vedi altre offerte
Precio habitual¦Usual price¦Regulärer Preis¦Prix habituel¦Prezzo abituale
Reservar ahora¦Book now¦Jetzt buchen¦Réserver maintenant¦Prenota ora
Fechas y precio cerrados: el proveedor ya ha aprobado la oferta. Después te enviamos el enlace de pago.¦Dates and price are fixed: the provider has already approved the offer. We'll then send you the payment link.¦Daten und Preis sind fest: Der Anbieter hat das Angebot bereits freigegeben. Danach senden wir Ihnen den Zahlungslink.¦Dates et prix fixes : le prestataire a déjà validé l'offre. Nous vous enverrons ensuite le lien de paiement.¦Date e prezzo fissi: il fornitore ha già approvato l'offerta. Poi ti inviamo il link di pagamento.
@Periodo¦Billing period¦Zeitraum¦Période¦Periodo
Periodo¦Billing period¦Zeitraum¦Période¦Periodo
Mensual¦Monthly¦Monatlich¦Mensuel¦Mensile
Anual¦Yearly¦Jährlich¦Annuel¦Annuale
2 meses gratis¦2 months free¦2 Monate gratis¦2 mois offerts¦2 mesi gratis
Empresas¦Companies¦Unternehmen¦Entreprises¦Aziende
Por invitación¦By invitation¦Auf Einladung¦Sur invitation¦Su invito
Particulares¦Individuals¦Privatkunden¦Particuliers¦Privati
Concierge personal y atención prioritaria¦Personal concierge and priority service¦Persönlicher Concierge und bevorzugter Service¦Concierge personnel et service prioritaire¦Concierge personale e assistenza prioritaria
Solo por invitación¦By invitation only¦Nur auf Einladung¦Sur invitation uniquement¦Solo su invito
Solicitar invitación¦Request an invitation¦Einladung anfragen¦Demander une invitation¦Richiedi un invito
Hacerme miembro¦Become a member¦Mitglied werden¦Devenir membre¦Diventa membro
Tu membresía¦Your membership¦Ihre Mitgliedschaft¦Votre adhésion¦La tua membership
Hemos recibido tu solicitud. Te escribimos para activarla y enviarte el pago.¦We've received your request. We'll write to you to activate it and send you the payment.¦Wir haben Ihre Anfrage erhalten und melden uns zur Aktivierung und Zahlung.¦Nous avons reçu votre demande. Nous vous écrivons pour l'activer et vous envoyer le paiement.¦Abbiamo ricevuto la tua richiesta. Ti scriviamo per attivarla e inviarti il pagamento.
Retirar solicitud¦Withdraw request¦Anfrage zurückziehen¦Retirer la demande¦Ritira la richiesta
saldo de crédito¦credit balance¦Guthaben¦solde de crédit¦saldo di credito
de cada reserva completada¦of every completed booking¦jeder abgeschlossenen Buchung¦de chaque réservation terminée¦di ogni prenotazione completata
traslados disponibles¦transfers available¦verfügbare Transfers¦transferts disponibles¦transfer disponibili
renovación¦renewal¦Verlängerung¦renouvellement¦rinnovo
Pedir un traslado incluido¦Request an included transfer¦Inklusiven Transfer anfragen¦Demander un transfert inclus¦Richiedi un transfer incluso
@Aeropuerto de Ibiza¦Ibiza Airport¦Flughafen Ibiza¦Aéroport d'Ibiza¦Aeroporto di Ibiza
@Tu villa u hotel¦Your villa or hotel¦Ihre Villa oder Ihr Hotel¦Votre villa ou hôtel¦La tua villa o hotel
Notas¦Notes¦Hinweise¦Notes¦Note
@Número de vuelo, equipaje, silla de niño…¦Flight number, luggage, child seat…¦Flugnummer, Gepäck, Kindersitz…¦Numéro de vol, bagages, siège enfant…¦Numero di volo, bagagli, seggiolino…
Pedir traslado¦Request transfer¦Transfer anfragen¦Demander le transfert¦Richiedi transfer
Movimientos de crédito¦Credit history¦Guthabenbewegungen¦Mouvements de crédit¦Movimenti di credito
Para cambiar de plan o darte de baja, escríbenos y lo gestionamos.¦To change plan or cancel, write to us and we'll take care of it.¦Für einen Planwechsel oder eine Kündigung schreiben Sie uns, wir kümmern uns darum.¦Pour changer de formule ou résilier, écrivez-nous et nous nous en occupons.¦Per cambiare piano o disdire, scrivici e ce ne occupiamo noi.
Plazas¦Seats¦Plätze¦Places¦Posti
Cuéntanos por qué te interesa¦Tell us why you're interested¦Erzählen Sie uns, warum Sie interessiert sind¦Dites-nous pourquoi cela vous intéresse¦Raccontaci perché ti interessa
Comentarios¦Comments¦Anmerkungen¦Commentaires¦Commenti
Acepto que V Concierge me contacte para activar la membresía y enviarme el pago.¦I agree that V Concierge may contact me to activate the membership and send me the payment.¦Ich bin einverstanden, dass V Concierge mich zur Aktivierung und Zahlung kontaktiert.¦J'accepte que V Concierge me contacte pour activer l'adhésion et m'envoyer le paiement.¦Accetto che V Concierge mi contatti per attivare la membership e inviarmi il pagamento.
No se cobra nada ahora. Te escribimos para confirmarla y enviarte el pago.¦Nothing is charged now. We'll write to you to confirm it and send you the payment.¦Es wird jetzt nichts berechnet. Wir melden uns zur Bestätigung und Zahlung.¦Rien n'est débité maintenant. Nous vous écrivons pour la confirmer et vous envoyer le paiement.¦Non addebitiamo nulla ora. Ti scriviamo per confermarla e inviarti il pagamento.
Solicitud de invitación enviada¦Invitation request sent¦Einladungsanfrage gesendet¦Demande d'invitation envoyée¦Richiesta di invito inviata
Solicitud retirada¦Request withdrawn¦Anfrage zurückgezogen¦Demande retirée¦Richiesta ritirata
Rechazada¦Declined¦Abgelehnt¦Refusée¦Rifiutata
Regalo de V Concierge¦Gift from V Concierge¦Geschenk von V Concierge¦Cadeau de V Concierge¦Regalo di V Concierge
Ajuste de V Concierge¦Adjustment by V Concierge¦Anpassung durch V Concierge¦Ajustement par V Concierge¦Rettifica di V Concierge
Necesitas una membresía activa¦You need an active membership¦Sie brauchen eine aktive Mitgliedschaft¦Il vous faut une adhésion active¦Serve una membership attiva
Ya has usado los traslados incluidos en este periodo¦You've already used the transfers included in this period¦Sie haben die inklusiven Transfers für diesen Zeitraum bereits genutzt¦Vous avez déjà utilisé les transferts inclus pour cette période¦Hai già usato i transfer inclusi in questo periodo
Inicia sesión¦Please sign in¦Bitte anmelden¦Connectez-vous¦Accedi
Publica huecos libres o vuelos en vacío a precio especial. Aparecen en la sección Last minute de la web hasta la fecha límite o hasta que se reservan. Al publicar, apruebas las fechas y el precio: la reserva entra directamente como confirmada.¦Publish free slots or empty legs at a special price. They appear in the website's Last minute section until the deadline or until they're booked. By publishing you approve the dates and price: the booking comes in already confirmed.¦Veröffentlichen Sie freie Termine oder Leerfahrten zum Sonderpreis. Sie erscheinen im Bereich Last minute bis zur Frist oder bis zur Buchung. Mit der Veröffentlichung geben Sie Daten und Preis frei: Die Buchung kommt direkt bestätigt herein.¦Publiez des créneaux libres ou des trajets à vide à prix spécial. Ils apparaissent dans la rubrique Last minute jusqu'à la date limite ou jusqu'à leur réservation. En publiant, vous validez dates et prix : la réservation arrive déjà confirmée.¦Pubblica disponibilità libere o tratte a vuoto a prezzo speciale. Compaiono nella sezione Last minute fino alla scadenza o finché non vengono prenotate. Pubblicando approvi date e prezzo: la prenotazione arriva già confermata.
Oferta¦Offer¦Angebot¦Offre¦Offerta
Visible hasta¦Visible until¦Sichtbar bis¦Visible jusqu'au¦Visibile fino al
Retirar¦Withdraw¦Zurückziehen¦Retirer¦Ritira
Volver a publicar¦Publish again¦Erneut veröffentlichen¦Republier¦Ripubblica
Ver reserva¦View booking¦Buchung ansehen¦Voir la réservation¦Vedi prenotazione
Reservada¦Booked¦Gebucht¦Réservée¦Prenotata
Retirada¦Withdrawn¦Zurückgezogen¦Retirée¦Ritirata
Caducada¦Expired¦Abgelaufen¦Expirée¦Scaduta
Todavía no has publicado ofertas last minute.¦You haven't published any last-minute offers yet.¦Sie haben noch keine Last-Minute-Angebote veröffentlicht.¦Vous n'avez pas encore publié d'offre de dernière minute.¦Non hai ancora pubblicato offerte last minute.
Publicar oferta last minute¦Publish a last-minute offer¦Last-Minute-Angebot veröffentlichen¦Publier une offre de dernière minute¦Pubblica un'offerta last minute
Tipo¦Type¦Art¦Type¦Tipo
Oferta (hueco libre)¦Offer (free slot)¦Angebot (freier Termin)¦Offre (créneau libre)¦Offerta (disponibilità libera)
Vuelo o trayecto en vacío¦Empty-leg flight or trip¦Leerflug oder Leerfahrt¦Vol ou trajet à vide¦Volo o tratta a vuoto
Origen (solo trayectos)¦Origin (trips only)¦Start (nur Fahrten)¦Départ (trajets uniquement)¦Partenza (solo tratte)
Destino (solo trayectos)¦Destination (trips only)¦Ziel (nur Fahrten)¦Arrivée (trajets uniquement)¦Destinazione (solo tratte)
Empieza¦Starts¦Beginn¦Début¦Inizio
Termina¦Ends¦Ende¦Fin¦Fine
Precio total (€)¦Total price (€)¦Gesamtpreis (€)¦Prix total (€)¦Prezzo totale (€)
Precio habitual (€)¦Usual price (€)¦Regulärer Preis (€)¦Prix habituel (€)¦Prezzo abituale (€)
Visible hasta (fecha)¦Visible until (date)¦Sichtbar bis (Datum)¦Visible jusqu'au (date)¦Visibile fino al (data)
Nota para el cliente (español)¦Note for the client (Spanish)¦Hinweis für den Kunden (Spanisch)¦Note pour le client (espagnol)¦Nota per il cliente (spagnolo)
Nota para el cliente (inglés)¦Note for the client (English)¦Hinweis für den Kunden (Englisch)¦Note pour le client (anglais)¦Nota per il cliente (inglese)
@Incluye combustible y tasas; plazas para 8 personas¦Fuel and taxes included; seats for 8 people¦Inklusive Treibstoff und Gebühren; Plätze für 8 Personen¦Carburant et taxes inclus ; places pour 8 personnes¦Carburante e tasse inclusi; posti per 8 persone
Publicar oferta¦Publish offer¦Angebot veröffentlichen¦Publier l'offre¦Pubblica offerta
Las ofertas de servicios no publicados no se ven en la web hasta que publiquemos el servicio.¦Offers for unpublished services won't show on the website until we publish the service.¦Angebote für nicht veröffentlichte Leistungen erscheinen erst, wenn wir die Leistung veröffentlichen.¦Les offres de services non publiés n'apparaissent pas tant que nous n'avons pas publié le service.¦Le offerte di servizi non pubblicati non compaiono finché non pubblichiamo il servizio.
La oferta debe terminar después de empezar¦The offer must end after it starts¦Das Angebot muss nach dem Beginn enden¦L'offre doit se terminer après son début¦L'offerta deve finire dopo l'inizio
La fecha límite no puede ser posterior al final de la oferta¦The deadline can't be after the end of the offer¦Die Frist darf nicht nach dem Ende des Angebots liegen¦La date limite ne peut pas être après la fin de l'offre¦La scadenza non può essere dopo la fine dell'offerta
La fecha límite ya ha pasado¦The deadline has already passed¦Die Frist ist bereits abgelaufen¦La date limite est déjà passée¦La scadenza è già passata
Oferta publicada¦Offer published¦Angebot veröffentlicht¦Offre publiée¦Offerta pubblicata
Oferta retirada¦Offer withdrawn¦Angebot zurückgezogen¦Offre retirée¦Offerta ritirata
miembros activos¦active members¦aktive Mitglieder¦membres actifs¦membri attivi
solicitudes pendientes¦pending requests¦offene Anfragen¦demandes en attente¦richieste in attesa
ingreso mensual recurrente¦monthly recurring revenue¦monatlich wiederkehrender Umsatz¦revenu mensuel récurrent¦ricavi mensili ricorrenti
crédito en saldos¦credit in balances¦Guthaben auf Konten¦crédit sur les soldes¦credito nei saldi
Miembro¦Member¦Mitglied¦Membre¦Membro
Plan¦Plan¦Plan¦Formule¦Piano
Renovación¦Renewal¦Verlängerung¦Renouvellement¦Rinnovo
Saldo¦Balance¦Guthaben¦Solde¦Saldo
Activar¦Activate¦Aktivieren¦Activer¦Attiva
Regalar crédito¦Gift credit¦Guthaben schenken¦Offrir du crédit¦Regala credito
Dar de baja¦Cancel membership¦Kündigen¦Résilier¦Disdici
@Crédito a regalar¦Credit to gift¦Zu schenkendes Guthaben¦Crédit à offrir¦Credito da regalare
Todavía no hay miembros.¦No members yet.¦Noch keine Mitglieder.¦Pas encore de membres.¦Ancora nessun membro.
Planes y precios¦Plans and prices¦Pläne und Preise¦Formules et prix¦Piani e prezzi
Mensual (€)¦Monthly (€)¦Monatlich (€)¦Mensuel (€)¦Mensile (€)
Anual (€)¦Yearly (€)¦Jährlich (€)¦Annuel (€)¦Annuale (€)
Crédito %¦Credit %¦Guthaben %¦Crédit %¦Credito %
Traslados¦Transfers¦Transfers¦Transferts¦Transfer
al mes¦per month¦pro Monat¦par mois¦al mese
al año¦per year¦pro Jahr¦par an¦all'anno
Membresía activada¦Membership activated¦Mitgliedschaft aktiviert¦Adhésion activée¦Membership attivata
Solicitud rechazada¦Request declined¦Anfrage abgelehnt¦Demande refusée¦Richiesta rifiutata
Pulsa otra vez para confirmar¦Press again to confirm¦Zum Bestätigen erneut drücken¦Appuyez à nouveau pour confirmer¦Premi di nuovo per confermare
Membresía dada de baja¦Membership cancelled¦Mitgliedschaft gekündigt¦Adhésion résiliée¦Membership disdetta
Indica el importe¦Enter the amount¦Betrag angeben¦Indiquez le montant¦Indica l'importo
Crédito actualizado¦Credit updated¦Guthaben aktualisiert¦Crédit mis à jour¦Credito aggiornato
Plan guardado¦Plan saved¦Plan gespeichert¦Formule enregistrée¦Piano salvato
Escapada¦Short break¦Kurztrip¦Escapade¦Fuga
Escapada romántica¦Romantic getaway¦Romantischer Kurzurlaub¦Escapade romantique¦Fuga romantica
Aniversario¦Anniversary¦Jahrestag¦Anniversaire de couple¦Anniversario
Pedida de mano¦Marriage proposal¦Heiratsantrag¦Demande en mariage¦Proposta di matrimonio
Luna de miel¦Honeymoon¦Flitterwochen¦Lune de miel¦Luna di miele
Despedida de soltero/a¦Stag or hen party¦Junggesellenabschied¦Enterrement de vie de garçon ou de fille¦Addio al celibato o al nubilato
Viaje en familia¦Family trip¦Familienreise¦Voyage en famille¦Viaggio in famiglia
Viaje de empresa o incentivo¦Company trip or incentive¦Firmenreise oder Incentive¦Voyage d'entreprise ou incentive¦Viaggio aziendale o incentive
Evento privado¦Private event¦Private Veranstaltung¦Événement privé¦Evento privato
Otra ocasión¦Other occasion¦Anderer Anlass¦Autre occasion¦Altra occasione
Servicios extra¦Extra services¦Zusätzliche Leistungen¦Services supplémentaires¦Servizi extra
Vuelos (privados o comerciales)¦Flights (private or commercial)¦Flüge (privat oder Linie)¦Vols (privés ou commerciaux)¦Voli (privati o di linea)
Traslados aeropuerto¦Airport transfers¦Flughafentransfers¦Transferts aéroport¦Transfer aeroporto
Chef privado¦Private chef¦Privatkoch¦Chef privé¦Chef privato
Niñera o canguro¦Nanny or babysitter¦Nanny oder Babysitter¦Nounou ou baby-sitter¦Tata o babysitter
Personal shopper¦Personal shopper¦Personal Shopper¦Personal shopper¦Personal shopper
Fotógrafo o vídeo¦Photographer or videographer¦Fotograf oder Video¦Photographe ou vidéaste¦Fotografo o video
Decoración y flores¦Decoration and flowers¦Dekoration und Blumen¦Décoration et fleurs¦Decorazioni e fiori
DJ o música en directo¦DJ or live music¦DJ oder Livemusik¦DJ ou musique live¦DJ o musica dal vivo
Guía privado¦Private guide¦Privater Guide¦Guide privé¦Guida privata
Reservas difíciles (restaurantes, eventos)¦Hard-to-get bookings (restaurants, events)¦Schwer erhältliche Reservierungen (Restaurants, Events)¦Réservations difficiles (restaurants, événements)¦Prenotazioni difficili (ristoranti, eventi)
Médico o fisioterapeuta a domicilio¦Doctor or physiotherapist at your place¦Arzt oder Physiotherapeut vor Ort¦Médecin ou kiné à domicile¦Medico o fisioterapista a domicilio
Compra antes de llegar¦Grocery shopping before arrival¦Einkauf vor der Ankunft¦Courses avant l'arrivée¦Spesa prima dell'arrivo
Estilo del viaje¦Trip style¦Reisestil¦Style du séjour¦Stile del viaggio
Relax¦Relaxation¦Entspannung¦Détente¦Relax
Fiesta¦Party¦Party¦Fête¦Festa
Gastronomía¦Food and wine¦Gastronomie¦Gastronomie¦Gastronomia
Familiar¦Family¦Familie¦Famille¦Famiglia
Aventura y deporte¦Adventure and sport¦Abenteuer und Sport¦Aventure et sport¦Avventura e sport
Cultura¦Culture¦Kultur¦Culture¦Cultura
Lujo absoluto¦Ultimate luxury¦Absoluter Luxus¦Luxe absolu¦Lusso assoluto
Máxima discreción¦Utmost discretion¦Höchste Diskretion¦Discrétion absolue¦Massima discrezione
Qué necesitas¦What you need¦Was Sie brauchen¦Ce dont vous avez besoin¦Di cosa hai bisogno
Cuéntanos más¦Tell us more¦Erzählen Sie uns mehr¦Dites-nous en plus¦Raccontaci di più
@Estilo, zonas preferidas, fechas fijas, alergias, sorpresas…¦Style, preferred areas, fixed dates, allergies, surprises…¦Stil, bevorzugte Gegenden, feste Termine, Allergien, Überraschungen…¦Style, zones préférées, dates fixes, allergies, surprises…¦Stile, zone preferite, date fisse, allergie, sorprese…
Tus datos¦Your details¦Ihre Angaben¦Vos coordonnées¦I tuoi dati
Nombre¦Name¦Name¦Nom¦Nome
Email¦Email¦E-Mail¦E-mail¦Email
Teléfono o WhatsApp¦Phone or WhatsApp¦Telefon oder WhatsApp¦Téléphone ou WhatsApp¦Telefono o WhatsApp
Acepto que V Concierge use estos datos para preparar mi propuesta.¦I agree that V Concierge may use these details to prepare my proposal.¦Ich bin einverstanden, dass V Concierge diese Daten für mein Angebot verwendet.¦J'accepte que V Concierge utilise ces données pour préparer ma proposition.¦Accetto che V Concierge usi questi dati per preparare la mia proposta.
Enviar solicitud¦Send request¦Anfrage senden¦Envoyer la demande¦Invia richiesta
Solicitud enviada¦Request sent¦Anfrage gesendet¦Demande envoyée¦Richiesta inviata
Tu referencia es¦Your reference is¦Ihre Referenz lautet¦Votre référence est¦Il tuo riferimento è
Crear cuenta¦Create account¦Konto erstellen¦Créer un compte¦Crea un account
Recuperar contraseña¦Reset password¦Passwort zurücksetzen¦Réinitialiser le mot de passe¦Recupera la password
Nombre y apellidos¦Full name¦Vor- und Nachname¦Nom et prénom¦Nome e cognome
Teléfono¦Phone¦Telefon¦Téléphone¦Telefono
Contraseña¦Password¦Passwort¦Mot de passe¦Password
Acepto las condiciones y la política de privacidad.¦I accept the terms and the privacy policy.¦Ich akzeptiere die Bedingungen und die Datenschutzerklärung.¦J'accepte les conditions et la politique de confidentialité.¦Accetto le condizioni e l'informativa sulla privacy.
Enviar enlace¦Send link¦Link senden¦Envoyer le lien¦Invia link
¿No tienes cuenta?¦No account yet?¦Noch kein Konto?¦Pas encore de compte ?¦Non hai un account?
He olvidado la contraseña¦I forgot my password¦Passwort vergessen¦Mot de passe oublié¦Ho dimenticato la password
Ya tengo cuenta¦I already have an account¦Ich habe bereits ein Konto¦J'ai déjà un compte¦Ho già un account
Te hemos enviado un email para confirmar la cuenta. Ábrelo y vuelve aquí.¦We've sent you an email to confirm your account. Open it and come back here.¦Wir haben Ihnen eine E-Mail zur Bestätigung geschickt. Öffnen Sie sie und kehren Sie hierher zurück.¦Nous vous avons envoyé un e-mail de confirmation. Ouvrez-le puis revenez ici.¦Ti abbiamo inviato un'email per confermare l'account. Aprila e torna qui.
Si el email existe, te llegará un enlace para cambiar la contraseña.¦If the email exists, you'll receive a link to change your password.¦Falls die E-Mail existiert, erhalten Sie einen Link zum Ändern des Passworts.¦Si l'e-mail existe, vous recevrez un lien pour changer le mot de passe.¦Se l'email esiste, riceverai un link per cambiare la password.
Email o contraseña incorrectos.¦Incorrect email or password.¦E-Mail oder Passwort falsch.¦E-mail ou mot de passe incorrect.¦Email o password errati.
Nueva contraseña¦New password¦Neues Passwort¦Nouveau mot de passe¦Nuova password
Para cambiar la contraseña, abre el enlace que te hemos enviado por email. Si ha caducado,¦To change your password, open the link we emailed you. If it has expired,¦Um Ihr Passwort zu ändern, öffnen Sie den Link aus unserer E-Mail. Falls er abgelaufen ist,¦Pour changer votre mot de passe, ouvrez le lien reçu par e-mail. S'il a expiré,¦Per cambiare la password, apri il link che ti abbiamo inviato via email. Se è scaduto,
pide uno nuevo¦ask for a new one¦fordern Sie einen neuen an¦demandez-en un nouveau¦chiedine uno nuovo
Contraseña cambiada¦Password changed¦Passwort geändert¦Mot de passe modifié¦Password cambiata
El enlace no es válido o ha caducado. Pide uno nuevo.¦The link is invalid or has expired. Ask for a new one.¦Der Link ist ungültig oder abgelaufen. Fordern Sie einen neuen an.¦Le lien est invalide ou a expiré. Demandez-en un nouveau.¦Il link non è valido o è scaduto. Chiedine uno nuovo.
Todavía no tienes reservas.¦You don't have any bookings yet.¦Sie haben noch keine Buchungen.¦Vous n'avez pas encore de réservation.¦Non hai ancora prenotazioni.
Explora el catálogo¦Explore the catalogue¦Katalog entdecken¦Explorez le catalogue¦Esplora il catalogo
Referencia¦Reference¦Referenz¦Référence¦Riferimento
Servicio¦Service¦Leistung¦Service¦Servizio
Estado¦Status¦Status¦Statut¦Stato
Mis solicitudes¦My requests¦Meine Anfragen¦Mes demandes¦Le mie richieste
Detalle¦Details¦Details¦Détail¦Dettagli
← Volver¦← Back¦← Zurück¦← Retour¦← Indietro
Reserva no encontrada¦Booking not found¦Buchung nicht gefunden¦Réservation introuvable¦Prenotazione non trovata
Fechas¦Dates¦Daten¦Dates¦Date
Para el proveedor¦For the provider¦Für den Anbieter¦Pour le prestataire¦Per il fornitore
Cliente¦Client¦Kunde¦Client¦Cliente
Notas:¦Notes:¦Hinweise:¦Notes :¦Note:
Aceptar reserva¦Accept booking¦Buchung annehmen¦Accepter la réservation¦Accetta prenotazione
Rechazar¦Decline¦Ablehnen¦Refuser¦Rifiuta
Cancelar¦Cancel¦Stornieren¦Annuler¦Annulla
Marcar como completada¦Mark as completed¦Als erledigt markieren¦Marquer comme terminée¦Segna come completata
Cancelar mi reserva¦Cancel my booking¦Meine Buchung stornieren¦Annuler ma réservation¦Annulla la mia prenotazione
Cambiar estado (plataforma)¦Change status (platform)¦Status ändern (Plattform)¦Changer le statut (plateforme)¦Cambia stato (piattaforma)
Aplicar¦Apply¦Übernehmen¦Appliquer¦Applica
Historial¦History¦Verlauf¦Historique¦Cronologia
Mensajes¦Messages¦Nachrichten¦Messages¦Messaggi
Aún no hay mensajes.¦No messages yet.¦Noch keine Nachrichten.¦Pas encore de messages.¦Ancora nessun messaggio.
Escribe un mensaje¦Write a message¦Nachricht schreiben¦Écrire un message¦Scrivi un messaggio
Enviar¦Send¦Senden¦Envoyer¦Invia
El proveedor ha confirmado tu reserva. El pago con tarjeta se activa con la conexión a Stripe; hasta entonces te enviaremos el enlace de pago por email.¦The provider has confirmed your booking. We'll email you the payment link.¦Der Anbieter hat Ihre Buchung bestätigt. Wir senden Ihnen den Zahlungslink per E-Mail.¦Le prestataire a confirmé votre réservation. Nous vous enverrons le lien de paiement par e-mail.¦Il fornitore ha confermato la tua prenotazione. Ti invieremo il link di pagamento via email.
Estamos esperando la confirmación del proveedor. Te avisaremos en cuanto responda.¦We're waiting for the provider to confirm. We'll let you know as soon as they reply.¦Wir warten auf die Bestätigung des Anbieters und melden uns, sobald er antwortet.¦Nous attendons la confirmation du prestataire. Nous vous prévenons dès sa réponse.¦Stiamo aspettando la conferma del fornitore. Ti avviseremo appena risponde.
Reserva actualizada¦Booking updated¦Buchung aktualisiert¦Réservation mise à jour¦Prenotazione aggiornata
Reserva creada¦Booking created¦Buchung erstellt¦Réservation créée¦Prenotazione creata
Cancelada por el proveedor¦Cancelled by the provider¦Vom Anbieter storniert¦Annulée par le prestataire¦Annullata dal fornitore
Cancelada por el cliente¦Cancelled by the client¦Vom Kunden storniert¦Annulée par le client¦Annullata dal cliente
Cancelada por V Concierge¦Cancelled by V Concierge¦Von V Concierge storniert¦Annulée par V Concierge¦Annullata da V Concierge
Solicitada¦Requested¦Angefragt¦Demandée¦Richiesta
Pendiente de pago¦Awaiting payment¦Zahlung ausstehend¦En attente de paiement¦In attesa di pagamento
Pagada¦Paid¦Bezahlt¦Payée¦Pagata
Completada¦Completed¦Abgeschlossen¦Terminée¦Completata
Cancelada¦Cancelled¦Storniert¦Annulée¦Annullata
Reembolsada¦Refunded¦Erstattet¦Remboursée¦Rimborsata
Borrador¦Draft¦Entwurf¦Brouillon¦Bozza
En revisión¦In review¦In Prüfung¦En cours de révision¦In revisione
Publicado¦Published¦Veröffentlicht¦Publié¦Pubblicato
Archivado¦Archived¦Archiviert¦Archivé¦Archiviato
Pendiente¦Pending¦Ausstehend¦En attente¦In attesa
Activa¦Active¦Aktiv¦Active¦Attiva
Suspendida¦Suspended¦Gesperrt¦Suspendue¦Sospesa
Nueva¦New¦Neu¦Nouvelle¦Nuova
En gestión¦In progress¦In Bearbeitung¦En cours¦In lavorazione
Propuesta enviada¦Proposal sent¦Angebot gesendet¦Proposition envoyée¦Proposta inviata
Confirmada¦Confirmed¦Bestätigt¦Confirmée¦Confermata
Reservas¦Bookings¦Buchungen¦Réservations¦Prenotazioni
Servicios¦Services¦Leistungen¦Services¦Servizi
Empresa¦Company¦Unternehmen¦Entreprise¦Azienda
@Panel¦Panel¦Bereich¦Espace¦Area
Tu empresa está pendiente de aprobación. Ya puedes preparar tus servicios; los publicaremos cuando revisemos tus datos.¦Your company is pending approval. You can already prepare your services; we'll publish them once we've reviewed your details.¦Ihr Unternehmen wartet auf Freigabe. Sie können Ihre Leistungen schon vorbereiten; wir veröffentlichen sie nach Prüfung Ihrer Daten.¦Votre entreprise est en attente de validation. Vous pouvez déjà préparer vos services ; nous les publierons après vérification.¦La tua azienda è in attesa di approvazione. Puoi già preparare i servizi; li pubblicheremo dopo aver verificato i tuoi dati.
Tu empresa está suspendida. Escríbenos para reactivarla.¦Your company is suspended. Write to us to reactivate it.¦Ihr Unternehmen ist gesperrt. Schreiben Sie uns zur Reaktivierung.¦Votre entreprise est suspendue. Écrivez-nous pour la réactiver.¦La tua azienda è sospesa. Scrivici per riattivarla.
por confirmar¦to confirm¦zu bestätigen¦à confirmer¦da confermare
confirmadas en curso¦confirmed, in progress¦bestätigt, laufend¦confirmées en cours¦confermate in corso
vendido (pagado)¦sold (paid)¦verkauft (bezahlt)¦vendu (payé)¦venduto (pagato)
para tu empresa¦for your company¦für Ihr Unternehmen¦pour votre entreprise¦per la tua azienda
Para ti¦For you¦Für Sie¦Pour vous¦Per te
Añadir servicio¦Add service¦Leistung hinzufügen¦Ajouter un service¦Aggiungi servizio
Categoría¦Category¦Kategorie¦Catégorie¦Categoria
Precio¦Price¦Preis¦Prix¦Prezzo
Editar¦Edit¦Bearbeiten¦Modifier¦Modifica
Ver¦View¦Ansehen¦Voir¦Vedi
Aún no tienes servicios. Añade el primero.¦You have no services yet. Add the first one.¦Sie haben noch keine Leistungen. Fügen Sie die erste hinzu.¦Vous n'avez pas encore de service. Ajoutez le premier.¦Non hai ancora servizi. Aggiungi il primo.
← Servicios¦← Services¦← Leistungen¦← Services¦← Servizi
Editar servicio¦Edit service¦Leistung bearbeiten¦Modifier le service¦Modifica servizio
Nuevo servicio¦New service¦Neue Leistung¦Nouveau service¦Nuovo servizio
Ficha¦Listing¦Angebot¦Fiche¦Scheda
Nombre (español)¦Name (Spanish)¦Name (Spanisch)¦Nom (espagnol)¦Nome (spagnolo)
Nombre (inglés)¦Name (English)¦Name (Englisch)¦Nom (anglais)¦Nome (inglese)
Descripción (español)¦Description (Spanish)¦Beschreibung (Spanisch)¦Description (espagnol)¦Descrizione (spagnolo)
Descripción (inglés)¦Description (English)¦Beschreibung (Englisch)¦Description (anglais)¦Descrizione (inglese)
Zona o punto de encuentro¦Area or meeting point¦Gegend oder Treffpunkt¦Zone ou point de rendez-vous¦Zona o punto d'incontro
Precio y reserva¦Price and booking¦Preis und Buchung¦Prix et réservation¦Prezzo e prenotazione
Precio desde (€)¦Price from (€)¦Preis ab (€)¦Prix à partir de (€)¦Prezzo da (€)
Por¦Per¦Pro¦Par¦Per
Mínimo de unidades¦Minimum units¦Mindestmenge¦Unités minimum¦Unità minime
Capacidad máxima (personas)¦Maximum capacity (people)¦Maximale Personenzahl¦Capacité maximale (personnes)¦Capienza massima (persone)
Forma de reserva¦Booking type¦Buchungsart¦Type de réservation¦Tipo di prenotazione
Confirmo yo cada reserva¦I confirm each booking¦Ich bestätige jede Buchung¦Je confirme chaque réservation¦Confermo io ogni prenotazione
Reserva inmediata¦Instant booking¦Sofortbuchung¦Réservation immédiate¦Prenotazione immediata
Solo admite una reserva a la vez (villa, barco o coche concretos)¦Only one booking at a time (a specific villa, boat or car)¦Nur eine Buchung gleichzeitig (bestimmte Villa, Boot oder Auto)¦Une seule réservation à la fois (villa, bateau ou voiture précis)¦Una sola prenotazione alla volta (villa, barca o auto specifica)
Extras: uno por línea, «nombre | precio»¦Extras: one per line, "name | price"¦Extras: eines pro Zeile, „Name | Preis“¦Extras : un par ligne, « nom | prix »¦Extra: uno per riga, «nome | prezzo»
Política de cancelación¦Cancellation policy¦Stornierungsbedingungen¦Politique d'annulation¦Politica di cancellazione
@Gratis hasta 14 días antes; después, 50 %¦Free up to 14 days before; after that, 50%¦Kostenlos bis 14 Tage vorher; danach 50 %¦Gratuite jusqu'à 14 jours avant ; ensuite 50 %¦Gratuita fino a 14 giorni prima; poi 50%
Enviar a revisión¦Send for review¦Zur Prüfung senden¦Envoyer en révision¦Invia in revisione
Guardar¦Save¦Speichern¦Enregistrer¦Salva
Borrar servicio¦Delete service¦Leistung löschen¦Supprimer le service¦Elimina servizio
Pulsa otra vez para borrar¦Press again to delete¦Zum Löschen erneut drücken¦Appuyez à nouveau pour supprimer¦Premi di nuovo per eliminare
Fotos¦Photos¦Fotos¦Photos¦Foto
Sin fotos todavía.¦No photos yet.¦Noch keine Fotos.¦Pas encore de photos.¦Ancora nessuna foto.
Añadir fotos (JPG, PNG o WebP, hasta 8 MB)¦Add photos (JPG, PNG or WebP, up to 8 MB)¦Fotos hinzufügen (JPG, PNG oder WebP, bis 8 MB)¦Ajouter des photos (JPG, PNG ou WebP, 8 Mo max.)¦Aggiungi foto (JPG, PNG o WebP, fino a 8 MB)
@Quitar foto¦Remove photo¦Foto entfernen¦Retirer la photo¦Rimuovi foto
Precios por temporada¦Seasonal prices¦Saisonpreise¦Prix par saison¦Prezzi stagionali
Sin precios especiales: se usa el precio desde.¦No special prices: the "from" price is used.¦Keine Sonderpreise: Es gilt der Ab-Preis.¦Pas de prix spéciaux : le prix « à partir de » s'applique.¦Nessun prezzo speciale: si usa il prezzo base.
Desde¦From¦Von¦Du¦Dal
Hasta¦To¦Bis¦Au¦Al
Precio (€)¦Price (€)¦Preis (€)¦Prix (€)¦Prezzo (€)
@Temporada alta¦High season¦Hochsaison¦Haute saison¦Alta stagione
Añadir precio¦Add price¦Preis hinzufügen¦Ajouter un prix¦Aggiungi prezzo
Quitar¦Remove¦Entfernen¦Retirer¦Rimuovi
Calendario: fechas bloqueadas¦Calendar: blocked dates¦Kalender: gesperrte Daten¦Calendrier : dates bloquées¦Calendario: date bloccate
No hay fechas bloqueadas.¦No blocked dates.¦Keine gesperrten Daten.¦Aucune date bloquée.¦Nessuna data bloccata.
Hasta (incluido)¦To (inclusive)¦Bis (einschließlich)¦Au (inclus)¦Al (incluso)
Motivo¦Reason¦Grund¦Motif¦Motivo
@Mantenimiento, uso propio…¦Maintenance, own use…¦Wartung, Eigennutzung…¦Entretien, usage personnel…¦Manutenzione, uso personale…
Bloquear fechas¦Block dates¦Daten sperren¦Bloquer des dates¦Blocca date
Guardado y enviado a revisión¦Saved and sent for review¦Gespeichert und zur Prüfung gesendet¦Enregistré et envoyé en révision¦Salvato e inviato in revisione
Servicio guardado¦Service saved¦Leistung gespeichert¦Service enregistré¦Servizio salvato
Servicio borrado¦Service deleted¦Leistung gelöscht¦Service supprimé¦Servizio eliminato
No se puede borrar un servicio con reservas: archívalo¦A service with bookings can't be deleted: archive it¦Eine Leistung mit Buchungen kann nicht gelöscht werden: archivieren Sie sie¦Un service avec réservations ne peut pas être supprimé : archivez-le¦Un servizio con prenotazioni non si può eliminare: archivialo
Indica fechas y precio¦Enter dates and price¦Daten und Preis angeben¦Indiquez les dates et le prix¦Indica date e prezzo
Indica las fechas¦Enter the dates¦Daten angeben¦Indiquez les dates¦Indica le date
Ficha pública¦Public profile¦Öffentliches Profil¦Fiche publique¦Scheda pubblica
Nombre comercial¦Trading name¦Handelsname¦Nom commercial¦Nome commerciale
Localidad¦Town¦Ort¦Localité¦Località
Presentación (español)¦About (Spanish)¦Vorstellung (Spanisch)¦Présentation (espagnol)¦Presentazione (spagnolo)
Presentación (inglés)¦About (English)¦Vorstellung (Englisch)¦Présentation (anglais)¦Presentazione (inglese)
Datos fiscales y de contacto (privados)¦Tax and contact details (private)¦Steuer- und Kontaktdaten (privat)¦Données fiscales et de contact (privées)¦Dati fiscali e di contatto (privati)
Razón social¦Company name¦Firmenname¦Raison sociale¦Ragione sociale
NIF / CIF¦Tax ID¦Steuernummer¦N° fiscal¦Partita IVA / Codice fiscale
Email de facturación¦Billing email¦Rechnungs-E-Mail¦E-mail de facturation¦Email di fatturazione
Dirección¦Address¦Adresse¦Adresse¦Indirizzo
Código postal¦Postcode¦Postleitzahl¦Code postal¦CAP
Dar de alta mi empresa¦Register my company¦Mein Unternehmen registrieren¦Inscrire mon entreprise¦Registra la mia azienda
Datos guardados¦Details saved¦Daten gespeichert¦Données enregistrées¦Dati salvati
Trabaja con V Concierge¦Work with V Concierge¦Arbeiten Sie mit V Concierge¦Travaillez avec V Concierge¦Lavora con V Concierge
Empresa dada de alta. Ahora añade tus servicios.¦Company registered. Now add your services.¦Unternehmen registriert. Fügen Sie jetzt Ihre Leistungen hinzu.¦Entreprise inscrite. Ajoutez maintenant vos services.¦Azienda registrata. Ora aggiungi i tuoi servizi.
Acceso restringido¦Restricted access¦Zugang beschränkt¦Accès restreint¦Accesso riservato
Esta zona es solo para el equipo de V Concierge.¦This area is for the V Concierge team only.¦Dieser Bereich ist nur für das V-Concierge-Team.¦Cet espace est réservé à l'équipe V Concierge.¦Quest'area è riservata al team di V Concierge.
Resumen¦Overview¦Übersicht¦Résumé¦Riepilogo
Solicitudes¦Requests¦Anfragen¦Demandes¦Richieste
Proveedores¦Providers¦Anbieter¦Prestataires¦Fornitori
Servicios en revisión¦Services in review¦Leistungen in Prüfung¦Services en révision¦Servizi in revisione
comisión de V Concierge¦V Concierge commission¦Provision V Concierge¦commission V Concierge¦commissione V Concierge
reservas sin confirmar¦unconfirmed bookings¦unbestätigte Buchungen¦réservations non confirmées¦prenotazioni da confermare
solicitudes nuevas¦new requests¦neue Anfragen¦nouvelles demandes¦nuove richieste
proveedores por aprobar¦providers to approve¦freizugebende Anbieter¦prestataires à valider¦fornitori da approvare
servicios en revisión¦services in review¦Leistungen in Prüfung¦services en révision¦servizi in revisione
No hay solicitudes.¦No requests.¦Keine Anfragen.¦Aucune demande.¦Nessuna richiesta.
Precio final (€)¦Final price (€)¦Endpreis (€)¦Prix final (€)¦Prezzo finale (€)
% V Concierge¦% V Concierge¦% V Concierge¦% V Concierge¦% V Concierge
Notas internas¦Internal notes¦Interne Notizen¦Notes internes¦Note interne
Asignada a mí¦Assigned to me¦Mir zugewiesen¦Assignée à moi¦Assegnata a me
Solicitud guardada¦Request saved¦Anfrage gespeichert¦Demande enregistrée¦Richiesta salvata
Proveedor¦Provider¦Anbieter¦Prestataire¦Fornitore
Comisión¦Commission¦Provision¦Commission¦Commissione
No hay reservas.¦No bookings.¦Keine Buchungen.¦Aucune réservation.¦Nessuna prenotazione.
NIF¦Tax ID¦Steuernr.¦N° fiscal¦P. IVA
Contacto¦Contact¦Kontakt¦Contact¦Contatto
Comisión %¦Commission %¦Provision %¦Commission %¦Commissione %
Aprobar¦Approve¦Freigeben¦Valider¦Approva
Suspender¦Suspend¦Sperren¦Suspendre¦Sospendi
La comisión vacía usa la de cada categoría (20 % por defecto). Se guarda al salir del campo.¦An empty commission uses each category's rate (20% by default). It saves when you leave the field.¦Leere Provision = Satz der Kategorie (standardmäßig 20 %). Wird beim Verlassen des Feldes gespeichert.¦Une commission vide applique celle de la catégorie (20 % par défaut). Enregistrée en quittant le champ.¦Una commissione vuota usa quella della categoria (20% di default). Si salva uscendo dal campo.
Proveedor actualizado¦Provider updated¦Anbieter aktualisiert¦Prestataire mis à jour¦Fornitore aggiornato
Comisión guardada¦Commission saved¦Provision gespeichert¦Commission enregistrée¦Commissione salvata
Publicar¦Publish¦Veröffentlichen¦Publier¦Pubblica
Devolver a borrador¦Back to draft¦Zurück zum Entwurf¦Remettre en brouillon¦Riporta in bozza
Un servicio publicado solo aparece en la web cuando su proveedor está aprobado.¦A published service only appears on the website once its provider is approved.¦Eine veröffentlichte Leistung erscheint erst, wenn ihr Anbieter freigegeben ist.¦Un service publié n'apparaît sur le site que si son prestataire est validé.¦Un servizio pubblicato compare sul sito solo quando il fornitore è approvato.
No hay servicios pendientes de revisión.¦No services waiting for review.¦Keine Leistungen in Prüfung.¦Aucun service en attente de révision.¦Nessun servizio in attesa di revisione.
Servicio actualizado¦Service updated¦Leistung aktualisiert¦Service mis à jour¦Servizio aggiornato
No disponible en esas fechas¦Not available on those dates¦An diesen Daten nicht verfügbar¦Indisponible à ces dates¦Non disponibile in quelle date
Inicia sesión para reservar¦Sign in to book¦Zum Buchen anmelden¦Connectez-vous pour réserver¦Accedi per prenotare
Proveedor no disponible¦Provider not available¦Anbieter nicht verfügbar¦Prestataire indisponible¦Fornitore non disponibile
La fecha ya ha pasado¦That date has already passed¦Das Datum liegt in der Vergangenheit¦Cette date est déjà passée¦La data è già passata
Número de personas no válido para este servicio¦Invalid number of guests for this service¦Ungültige Personenzahl für diese Leistung¦Nombre de personnes non valable pour ce service¦Numero di persone non valido per questo servizio
Fechas no válidas¦Invalid dates¦Ungültige Daten¦Dates non valables¦Date non valide
Cambio de estado no permitido¦Status change not allowed¦Statusänderung nicht erlaubt¦Changement de statut non autorisé¦Cambio di stato non consentito
Demasiadas solicitudes seguidas. Inténtalo más tarde.¦Too many requests in a row. Please try later.¦Zu viele Anfragen hintereinander. Bitte später erneut versuchen.¦Trop de demandes d'affilée. Réessayez plus tard.¦Troppe richieste di seguito. Riprova più tardi.
Panel empresa¦Company panel¦Firmenbereich¦Espace entreprise¦Area aziende
Concierge¦Concierge¦Concierge¦Concierge¦Concierge
Cualquier precio¦Any price¦Jeder Preis¦Tous les prix¦Qualsiasi prezzo
Hasta 200 €¦Up to €200¦Bis 200 €¦Jusqu'à 200 €¦Fino a 200 €
De 200 a 1.000 €¦€200 to €1,000¦200 bis 1.000 €¦De 200 à 1 000 €¦Da 200 a 1.000 €
De 1.000 a 5.000 €¦€1,000 to €5,000¦1.000 bis 5.000 €¦De 1 000 à 5 000 €¦Da 1.000 a 5.000 €
Más de 5.000 €¦Over €5,000¦Über 5.000 €¦Plus de 5 000 €¦Oltre 5.000 €
Estás reservando para¦You are booking for¦Sie buchen für¦Vous réservez pour¦Stai prenotando per
Reservar para mí¦Book for myself¦Für mich buchen¦Réserver pour moi¦Prenota per me
Reservar para¦Book for¦Buchen für¦Réserver pour¦Prenota per
Para mí¦For me¦Für mich¦Pour moi¦Per me
Código promocional¦Promo code¦Gutscheincode¦Code promo¦Codice promozionale
Elige fecha para aplicar el código.¦Choose a date to apply the code.¦Wählen Sie ein Datum, um den Code anzuwenden.¦Choisissez une date pour appliquer le code.¦Scegli una data per applicare il codice.
Descuento de empresa¦Company discount¦Firmenrabatt¦Remise entreprise¦Sconto aziendale
Pagado con saldo V Concierge¦Paid with V Concierge balance¦Mit V-Concierge-Guthaben bezahlt¦Payé avec le solde V Concierge¦Pagato con il saldo V Concierge
Reservada por empresa¦Booked by company¦Von Firma gebucht¦Réservée par une entreprise¦Prenotata da un'azienda
Saldo aplicado¦Balance applied¦Guthaben angewendet¦Solde appliqué¦Saldo applicato
Pago completado¦Payment complete¦Zahlung abgeschlossen¦Paiement effectué¦Pagamento completato
Tu reserva está pagada¦Your booking is paid¦Ihre Buchung ist bezahlt¦Votre réservation est payée¦La tua prenotazione è pagata
Reservas desde (hora)¦Bookings from (time)¦Buchungen ab (Uhrzeit)¦Réservations à partir de (heure)¦Prenotazioni dalle (ora)
Reservas hasta (hora)¦Bookings until (time)¦Buchungen bis (Uhrzeit)¦Réservations jusqu'à (heure)¦Prenotazioni fino alle (ora)
Vacío: a cualquier hora. Si «hasta» es menor que «desde», el horario cruza la medianoche (por ejemplo, 22:00 – 05:00). No se aplica a servicios por noche o por día.¦Empty: any time. If "until" is earlier than "from", the hours run past midnight (for example, 22:00 – 05:00). Not used for services priced per night or per day.¦Leer: jederzeit. Ist „bis“ früher als „ab“, gehen die Zeiten über Mitternacht (z. B. 22:00 – 05:00). Gilt nicht für Leistungen pro Nacht oder pro Tag.¦Vide : à toute heure. Si « jusqu'à » est avant « à partir de », l'horaire passe minuit (par exemple 22:00 – 05:00). Ne s'applique pas aux services à la nuit ou à la journée.¦Vuoto: a qualsiasi ora. Se «fino alle» è prima di «dalle», l'orario supera la mezzanotte (per esempio 22:00 – 05:00). Non si applica ai servizi a notte o a giorno.
Extras: uno por línea, «nombre | precio», y «| día» si se cobra por cada día¦Extras: one per line, "name | price", and "| día" if charged per day¦Extras: eines pro Zeile, „Name | Preis“ und „| día“, wenn pro Tag berechnet¦Extras : un par ligne, « nom | prix », et « | día » si facturé par jour¦Extra: uno per riga, «nome | prezzo», e «| día» se si paga al giorno
Concierges¦Concierges¦Concierges¦Concierges¦Concierge
Empresas clientes¦Client companies¦Firmenkunden¦Entreprises clientes¦Aziende clienti
Códigos promocionales¦Promo codes¦Gutscheincodes¦Codes promo¦Codici promozionali
En plantilla¦Staff¦Angestellt¦Salarié¦Dipendente
Autónomo¦Freelance¦Freiberuflich¦Indépendant¦Libero professionista
Nombre visible¦Display name¦Angezeigter Name¦Nom affiché¦Nome visibile
Cargo (español)¦Job title (Spanish)¦Position (Spanisch)¦Poste (espagnol)¦Ruolo (spagnolo)
Cargo (inglés)¦Job title (English)¦Position (Englisch)¦Poste (anglais)¦Ruolo (inglese)
Email de contacto¦Contact email¦Kontakt-E-Mail¦E-mail de contact¦Email di contatto
WhatsApp¦WhatsApp¦WhatsApp¦WhatsApp¦WhatsApp
Idiomas (separados por comas)¦Languages (comma-separated)¦Sprachen (durch Kommas getrennt)¦Langues (séparées par des virgules)¦Lingue (separate da virgole)
Zonas¦Areas¦Gebiete¦Zones¦Zone
Horario¦Hours¦Zeiten¦Horaires¦Orari
Comisión del concierge (%)¦Concierge commission (%)¦Concierge-Provision (%)¦Commission du concierge (%)¦Commissione del concierge (%)
Cuenta de acceso (email con el que entra)¦Login account (email used to sign in)¦Zugangskonto (Anmelde-E-Mail)¦Compte d'accès (e-mail de connexion)¦Account di accesso (email con cui entra)
Foto (JPG, PNG o WebP)¦Photo (JPG, PNG or WebP)¦Foto (JPG, PNG oder WebP)¦Photo (JPG, PNG ou WebP)¦Foto (JPG, PNG o WebP)
Activo¦Active¦Aktiv¦Actif¦Attivo
Inactivo¦Inactive¦Inaktiv¦Inactif¦Inattivo
Crear concierge¦Create concierge¦Concierge anlegen¦Créer le concierge¦Crea concierge
Concierge guardado¦Concierge saved¦Concierge gespeichert¦Concierge enregistré¦Concierge salvato
concierges activos¦active concierges¦aktive Concierges¦concierges actifs¦concierge attivi
clientes asignados¦assigned clients¦zugewiesene Kunden¦clients attribués¦clienti assegnati
clientes sin concierge¦clients without a concierge¦Kunden ohne Concierge¦clients sans concierge¦clienti senza concierge
sin cuenta de acceso¦no login account¦kein Zugangskonto¦sans compte d'accès¦senza account di accesso
Clientes¦Clients¦Kunden¦Clients¦Clienti
Sin clientes.¦No clients.¦Keine Kunden.¦Aucun client.¦Nessun cliente.
Todavía no hay concierges.¦There are no concierges yet.¦Noch keine Concierges.¦Aucun concierge pour l'instant.¦Ancora nessun concierge.
Añadir concierge¦Add concierge¦Concierge hinzufügen¦Ajouter un concierge¦Aggiungi concierge
Asignar clientes¦Assign clients¦Kunden zuweisen¦Attribuer des clients¦Assegna clienti
Email del cliente¦Client email¦E-Mail des Kunden¦E-mail du client¦Email del cliente
Asignar¦Assign¦Zuweisen¦Attribuer¦Assegna
Repartir automáticamente¦Distribute automatically¦Automatisch verteilen¦Répartir automatiquement¦Distribuisci automaticamente
Se asigna cada cliente al concierge activo con menos clientes. Sus solicitudes nuevas le llegan directamente.¦Each client goes to the active concierge with the fewest clients. Their new requests go straight to that concierge.¦Jeder Kunde geht an den aktiven Concierge mit den wenigsten Kunden. Neue Anfragen gehen direkt an ihn.¦Chaque client est attribué au concierge actif qui a le moins de clients. Ses nouvelles demandes lui arrivent directement.¦Ogni cliente va al concierge attivo con meno clienti. Le sue nuove richieste gli arrivano direttamente.
Cliente sin concierge¦Client has no concierge¦Kunde ohne Concierge¦Client sans concierge¦Cliente senza concierge
Cliente asignado¦Client assigned¦Kunde zugewiesen¦Client attribué¦Cliente assegnato
No hay ninguna cuenta con ese email¦There is no account with that email¦Kein Konto mit dieser E-Mail¦Aucun compte avec cet e-mail¦Nessun account con questa email
No hay ninguna cuenta con ese email. Pide al concierge que se registre primero.¦There is no account with that email. Ask the concierge to sign up first.¦Kein Konto mit dieser E-Mail. Bitten Sie den Concierge, sich zuerst zu registrieren.¦Aucun compte avec cet e-mail. Demandez d'abord au concierge de créer un compte.¦Nessun account con questa email. Chiedi al concierge di registrarsi prima.
Agencias, hoteles y empresas que reservan para sus clientes. El descuento para sus clientes y la comisión de la empresa salen de la comisión de V Concierge: el proveedor cobra lo mismo.¦Agencies, hotels and companies that book for their clients. The client discount and the company's commission come out of V Concierge's commission: the provider is paid the same.¦Agenturen, Hotels und Firmen, die für ihre Kunden buchen. Kundenrabatt und Firmenprovision gehen von der Provision von V Concierge ab: Der Anbieter erhält dasselbe.¦Agences, hôtels et entreprises qui réservent pour leurs clients. La remise client et la commission de l'entreprise sont prises sur la commission de V Concierge : le prestataire perçoit le même montant.¦Agenzie, hotel e aziende che prenotano per i loro clienti. Lo sconto ai clienti e la commissione dell'azienda escono dalla commissione di V Concierge: il fornitore incassa lo stesso.
Descuento clientes %¦Client discount %¦Kundenrabatt %¦Remise client %¦Sconto clienti %
Comisión empresa %¦Company commission %¦Firmenprovision %¦Commission entreprise %¦Commissione azienda %
Vendido¦Sold¦Verkauft¦Vendu¦Venduto
Comisión a pagar¦Commission owed¦Fällige Provision¦Commission à payer¦Commissione da pagare
Los porcentajes se guardan al salir del campo. El descuento no puede superar la comisión de V Concierge de cada reserva.¦Percentages save when you leave the field. The discount cannot exceed V Concierge's commission on each booking.¦Die Prozentsätze werden beim Verlassen des Felds gespeichert. Der Rabatt darf die Provision von V Concierge pro Buchung nicht übersteigen.¦Les pourcentages sont enregistrés en quittant le champ. La remise ne peut pas dépasser la commission de V Concierge sur chaque réservation.¦Le percentuali si salvano uscendo dal campo. Lo sconto non può superare la commissione di V Concierge su ogni prenotazione.
Todavía no hay empresas clientes. Se dan de alta en «Soy empresa» (#/empresa).¦There are no client companies yet. They sign up under "Soy empresa" (#/empresa).¦Noch keine Firmenkunden. Sie registrieren sich unter „Soy empresa“ (#/empresa).¦Aucune entreprise cliente pour l'instant. Elles s'inscrivent dans « Soy empresa » (#/empresa).¦Ancora nessuna azienda cliente. Si registrano in «Soy empresa» (#/empresa).
Empresa actualizada¦Company updated¦Firma aktualisiert¦Entreprise mise à jour¦Azienda aggiornata
Condiciones guardadas¦Terms saved¦Konditionen gespeichert¦Conditions enregistrées¦Condizioni salvate
Código¦Code¦Code¦Code¦Codice
Descuento¦Discount¦Rabatt¦Remise¦Sconto
Condiciones¦Terms¦Bedingungen¦Conditions¦Condizioni
Usos¦Uses¦Nutzungen¦Utilisations¦Utilizzi
Descontado¦Discounted¦Rabattiert¦Remisé¦Scontato
Desactivar¦Deactivate¦Deaktivieren¦Désactiver¦Disattiva
Una vez por cliente¦Once per client¦Einmal pro Kunde¦Une fois par client¦Una volta per cliente
Todavía no hay códigos promocionales.¦There are no promo codes yet.¦Noch keine Gutscheincodes.¦Aucun code promo pour l'instant.¦Ancora nessun codice promozionale.
Nuevo código¦New code¦Neuer Code¦Nouveau code¦Nuovo codice
Código (letras y números)¦Code (letters and numbers)¦Code (Buchstaben und Zahlen)¦Code (lettres et chiffres)¦Codice (lettere e numeri)
Descripción¦Description¦Beschreibung¦Description¦Descrizione
@Campaña de verano¦Summer campaign¦Sommeraktion¦Campagne d'été¦Campagna estiva
Porcentaje¦Percentage¦Prozentsatz¦Pourcentage¦Percentuale
Importe fijo (€)¦Fixed amount (€)¦Festbetrag (€)¦Montant fixe (€)¦Importo fisso (€)
Valor¦Value¦Wert¦Valeur¦Valore
Importe mínimo (€)¦Minimum amount (€)¦Mindestbetrag (€)¦Montant minimum (€)¦Importo minimo (€)
Usos máximos (vacío: sin límite)¦Maximum uses (empty: no limit)¦Maximale Nutzungen (leer: unbegrenzt)¦Utilisations maximales (vide : sans limite)¦Utilizzi massimi (vuoto: senza limite)
Válido desde¦Valid from¦Gültig ab¦Valable à partir du¦Valido dal
Válido hasta¦Valid until¦Gültig bis¦Valable jusqu'au¦Valido fino al
Solo para la categoría¦Only for category¦Nur für Kategorie¦Uniquement pour la catégorie¦Solo per la categoria
Todas¦All¦Alle¦Toutes¦Tutte
Parte del descuento que asume el proveedor (%)¦Share of the discount covered by the provider (%)¦Anteil des Rabatts, den der Anbieter trägt (%)¦Part de la remise prise en charge par le prestataire (%)¦Quota dello sconto a carico del fornitore (%)
La parte que no asume el proveedor sale de la comisión de V Concierge. No se aplica a ofertas last minute.¦The part the provider does not cover comes out of V Concierge's commission. Not valid on last minute offers.¦Der Teil, den der Anbieter nicht trägt, geht von der Provision von V Concierge ab. Gilt nicht für Last-Minute-Angebote.¦La part non prise en charge par le prestataire est prise sur la commission de V Concierge. Non valable sur les offres last minute.¦La parte non a carico del fornitore esce dalla commissione di V Concierge. Non vale per le offerte last minute.
Crear código¦Create code¦Code anlegen¦Créer le code¦Crea codice
Código creado¦Code created¦Code angelegt¦Code créé¦Codice creato
Ese código ya existe¦That code already exists¦Diesen Code gibt es schon¦Ce code existe déjà¦Questo codice esiste già
Idiomas:¦Languages:¦Sprachen:¦Langues :¦Lingue:
Horario:¦Hours:¦Zeiten:¦Horaires :¦Orari:
Zonas:¦Areas:¦Gebiete:¦Zones :¦Zone:
Llamar¦Call¦Anrufen¦Appeler¦Chiama
Mis clientes¦My clients¦Meine Kunden¦Mes clients¦I miei clienti
Mi ficha¦My profile¦Mein Profil¦Ma fiche¦La mia scheda
Esta zona es para los concierges de V Concierge.¦This area is for V Concierge's concierges.¦Dieser Bereich ist für die Concierges von V Concierge.¦Cet espace est réservé aux concierges de V Concierge.¦Quest'area è per i concierge di V Concierge.
clientes¦clients¦Kunden¦clients¦clienti
reservas en curso¦bookings in progress¦laufende Buchungen¦réservations en cours¦prenotazioni in corso
vendido a tus clientes¦sold to your clients¦an Ihre Kunden verkauft¦vendu à vos clients¦venduto ai tuoi clienti
Próxima reserva¦Next booking¦Nächste Buchung¦Prochaine réservation¦Prossima prenotazione
Todavía no tienes clientes asignados. La plataforma te los asigna desde su panel.¦You don't have any assigned clients yet. The platform assigns them from its panel.¦Ihnen sind noch keine Kunden zugewiesen. Die Plattform weist sie in ihrem Bereich zu.¦Aucun client ne vous est encore attribué. La plateforme les attribue depuis son espace.¦Non hai ancora clienti assegnati. La piattaforma li assegna dal suo pannello.
No tienes solicitudes.¦You have no requests.¦Sie haben keine Anfragen.¦Vous n'avez aucune demande.¦Non hai richieste.
Tus clientes todavía no tienen reservas.¦Your clients don't have any bookings yet.¦Ihre Kunden haben noch keine Buchungen.¦Vos clients n'ont pas encore de réservation.¦I tuoi clienti non hanno ancora prenotazioni.
Tus clientes ven esta ficha en «Mi concierge». Para cambiar la foto, escribe a la plataforma.¦Your clients see this profile under "My concierge". To change your photo, write to the platform.¦Ihre Kunden sehen dieses Profil unter „Mein Concierge“. Für ein neues Foto schreiben Sie der Plattform.¦Vos clients voient cette fiche dans « Mon concierge ». Pour changer la photo, écrivez à la plateforme.¦I tuoi clienti vedono questa scheda in «Il mio concierge». Per cambiare la foto, scrivi alla piattaforma.
Ficha guardada¦Profile saved¦Profil gespeichert¦Fiche enregistrée¦Scheda salvata
V Concierge para empresas¦V Concierge for business¦V Concierge für Unternehmen¦V Concierge pour les entreprises¦V Concierge per le aziende
Para agencias, hoteles, gestores de villas y empresas que organizan viajes a sus clientes o a su equipo. Guarda tus clientes, reserva para ellos todo el catálogo y consigue condiciones especiales: descuento para tus clientes o comisión para tu empresa.¦For agencies, hotels, villa managers and companies that arrange trips for their clients or their team. Keep your clients on file, book the whole catalogue for them and get special terms: a discount for your clients or a commission for your company.¦Für Agenturen, Hotels, Villenverwalter und Firmen, die Reisen für Kunden oder ihr Team organisieren. Speichern Sie Ihre Kunden, buchen Sie für sie den ganzen Katalog und erhalten Sie Sonderkonditionen: Rabatt für Ihre Kunden oder Provision für Ihre Firma.¦Pour les agences, hôtels, gestionnaires de villas et entreprises qui organisent des voyages pour leurs clients ou leur équipe. Enregistrez vos clients, réservez pour eux tout le catalogue et obtenez des conditions spéciales : une remise pour vos clients ou une commission pour votre entreprise.¦Per agenzie, hotel, gestori di ville e aziende che organizzano viaggi per i loro clienti o il loro team. Salva i tuoi clienti, prenota per loro tutto il catalogo e ottieni condizioni speciali: sconto per i tuoi clienti o commissione per la tua azienda.
Empresa dada de alta. La revisamos y te avisamos.¦Company registered. We'll review it and let you know.¦Firma registriert. Wir prüfen sie und melden uns.¦Entreprise inscrite. Nous la vérifions et vous prévenons.¦Azienda registrata. La verifichiamo e ti avvisiamo.
Empresa y condiciones¦Company and terms¦Firma und Konditionen¦Entreprise et conditions¦Azienda e condizioni
Tu empresa está pendiente de aprobación. Ya puedes añadir tus clientes; podrás reservar para ellos cuando la aprobemos.¦Your company is awaiting approval. You can already add your clients; you'll be able to book for them once we approve it.¦Ihre Firma wartet auf Freigabe. Sie können schon Kunden anlegen; buchen können Sie nach der Freigabe.¦Votre entreprise est en attente de validation. Vous pouvez déjà ajouter vos clients ; vous pourrez réserver pour eux une fois validée.¦La tua azienda è in attesa di approvazione. Puoi già aggiungere i tuoi clienti; potrai prenotare per loro dopo l'approvazione.
reservado (pagado)¦booked (paid)¦gebucht (bezahlt)¦réservé (payé)¦prenotato (pagato)
ahorro para tus clientes¦savings for your clients¦Ersparnis für Ihre Kunden¦économie pour vos clients¦risparmio per i tuoi clienti
comisión para tu empresa¦commission for your company¦Provision für Ihre Firma¦commission pour votre entreprise¦commissione per la tua azienda
Reservar para un cliente¦Book for a client¦Für einen Kunden buchen¦Réserver pour un client¦Prenota per un cliente
Reservar para él¦Book for this client¦Für diesen Kunden buchen¦Réserver pour ce client¦Prenota per questo cliente
Borrar¦Delete¦Löschen¦Supprimer¦Elimina
Añade tu primer cliente para reservar para él.¦Add your first client to book for them.¦Legen Sie Ihren ersten Kunden an, um für ihn zu buchen.¦Ajoutez votre premier client pour réserver pour lui.¦Aggiungi il tuo primo cliente per prenotare per lui.
Nuevo cliente¦New client¦Neuer Kunde¦Nouveau client¦Nuovo cliente
Editar cliente¦Edit client¦Kunde bearbeiten¦Modifier le client¦Modifica cliente
Notas (preferencias, alergias, ocasiones)¦Notes (preferences, allergies, occasions)¦Notizen (Vorlieben, Allergien, Anlässe)¦Notes (préférences, allergies, occasions)¦Note (preferenze, allergie, occasioni)
Guardar cliente¦Save client¦Kunde speichern¦Enregistrer le client¦Salva cliente
Cliente guardado¦Client saved¦Kunde gespeichert¦Client enregistré¦Cliente salvato
Cliente borrado¦Client deleted¦Kunde gelöscht¦Client supprimé¦Cliente eliminato
No se puede borrar un cliente con reservas¦A client with bookings cannot be deleted¦Ein Kunde mit Buchungen kann nicht gelöscht werden¦Impossible de supprimer un client qui a des réservations¦Non si può eliminare un cliente con prenotazioni
Todavía no has reservado para tus clientes.¦You haven't booked for your clients yet.¦Sie haben noch nicht für Ihre Kunden gebucht.¦Vous n'avez pas encore réservé pour vos clients.¦Non hai ancora prenotato per i tuoi clienti.
Tus condiciones¦Your terms¦Ihre Konditionen¦Vos conditions¦Le tue condizioni
Descuento para tus clientes¦Discount for your clients¦Rabatt für Ihre Kunden¦Remise pour vos clients¦Sconto per i tuoi clienti
Comisión para tu empresa¦Commission for your company¦Provision für Ihre Firma¦Commission pour votre entreprise¦Commissione per la tua azienda
Las fija V Concierge. Se aplican a las reservas que haces para tus clientes (no a las ofertas last minute, salvo la comisión). La comisión se liquida cada mes por las reservas pagadas.¦Set by V Concierge. They apply to bookings you make for your clients (not to last minute offers, except the commission). The commission is paid monthly on paid bookings.¦Von V Concierge festgelegt. Sie gelten für Buchungen, die Sie für Ihre Kunden machen (nicht für Last-Minute-Angebote, außer der Provision). Die Provision wird monatlich für bezahlte Buchungen abgerechnet.¦Fixées par V Concierge. Elles s'appliquent aux réservations que vous faites pour vos clients (pas aux offres last minute, sauf la commission). La commission est réglée chaque mois sur les réservations payées.¦Le fissa V Concierge. Si applicano alle prenotazioni che fai per i tuoi clienti (non alle offerte last minute, tranne la commissione). La commissione si liquida ogni mese sulle prenotazioni pagate.
¿Eres una agencia, un hotel o una empresa que reserva para sus clientes?¦Are you an agency, hotel or company that books for its clients?¦Sind Sie eine Agentur, ein Hotel oder eine Firma, die für Kunden bucht?¦Vous êtes une agence, un hôtel ou une entreprise qui réserve pour ses clients ?¦Sei un'agenzia, un hotel o un'azienda che prenota per i suoi clienti?
Alta como empresa cliente¦Sign up as a client company¦Als Firmenkunde registrieren¦S'inscrire comme entreprise cliente¦Registrati come azienda cliente
¿Cómo uso un código promocional?¦How do I use a promo code?¦Wie nutze ich einen Gutscheincode?¦Comment utiliser un code promo ?¦Come uso un codice promozionale?
Escríbelo en «Código promocional» al reservar y pulsa «Aplicar». Verás el descuento antes de enviar la reserva.¦Type it in "Promo code" when booking and press "Apply". You'll see the discount before sending the booking.¦Geben Sie ihn bei der Buchung unter „Gutscheincode“ ein und tippen Sie auf „Anwenden“. Den Rabatt sehen Sie vor dem Absenden.¦Saisissez-le dans « Code promo » lors de la réservation et appuyez sur « Appliquer ». Vous verrez la remise avant d'envoyer la réservation.¦Scrivilo in «Codice promozionale» quando prenoti e premi «Applica». Vedrai lo sconto prima di inviare la prenotazione.
Cuando una reserva esté pendiente de pago, ábrela y pulsa «Usar mi saldo». Si el saldo cubre el total, la reserva queda pagada; si no, pagas el resto con Stripe.¦When a booking is awaiting payment, open it and press "Use my balance". If the balance covers the total, the booking is paid; if not, you pay the rest with Stripe.¦Wenn eine Buchung auf Zahlung wartet, öffnen Sie sie und tippen Sie auf „Mein Guthaben nutzen“. Deckt das Guthaben alles, ist sie bezahlt; sonst zahlen Sie den Rest mit Stripe.¦Quand une réservation attend le paiement, ouvrez-la et appuyez sur « Utiliser mon solde ». Si le solde couvre le total, elle est payée ; sinon, vous payez le reste avec Stripe.¦Quando una prenotazione è in attesa di pagamento, aprila e premi «Usa il mio saldo». Se il saldo copre il totale è pagata; altrimenti paghi il resto con Stripe.
Código no válido¦Invalid code¦Ungültiger Code¦Code non valide¦Codice non valido
Este código no está vigente¦This code is not currently valid¦Dieser Code ist derzeit nicht gültig¦Ce code n'est pas valable actuellement¦Questo codice non è valido ora
Este código ya se ha agotado¦This code has been used up¦Dieser Code ist aufgebraucht¦Ce code est épuisé¦Questo codice è esaurito
Este código no vale para este servicio¦This code is not valid for this service¦Dieser Code gilt nicht für diese Leistung¦Ce code n'est pas valable pour ce service¦Questo codice non vale per questo servizio
El importe no llega al mínimo del código¦The amount is below the code's minimum¦Der Betrag liegt unter dem Mindestbetrag des Codes¦Le montant n'atteint pas le minimum du code¦L'importo non raggiunge il minimo del codice
Ya has usado este código¦You have already used this code¦Sie haben diesen Code schon genutzt¦Vous avez déjà utilisé ce code¦Hai già usato questo codice
Código aplicado¦Code applied¦Code angewendet¦Code appliqué¦Codice applicato
Tu empresa está pendiente de aprobación¦Your company is awaiting approval¦Ihre Firma wartet auf Freigabe¦Votre entreprise est en attente de validation¦La tua azienda è in attesa di approvazione
Cliente de empresa no válido¦Invalid company client¦Ungültiger Firmenkunde¦Client d'entreprise non valide¦Cliente aziendale non valido
Los códigos promocionales no se aplican a ofertas last minute¦Promo codes don't apply to last minute offers¦Gutscheincodes gelten nicht für Last-Minute-Angebote¦Les codes promo ne s'appliquent pas aux offres last minute¦I codici promozionali non valgono per le offerte last minute
Reserva con al menos una hora de antelación¦Book at least one hour in advance¦Bitte mindestens eine Stunde im Voraus buchen¦Réservez au moins une heure à l'avance¦Prenota con almeno un'ora di anticipo
No tienes saldo disponible para esta reserva¦You have no balance available for this booking¦Sie haben kein Guthaben für diese Buchung¦Vous n'avez pas de solde disponible pour cette réservation¦Non hai saldo disponibile per questa prenotazione
Esta reserva no tiene importe pendiente¦This booking has nothing left to pay¦Für diese Buchung ist nichts mehr offen¦Il ne reste rien à payer pour cette réservation¦Per questa prenotazione non resta nulla da pagare
Solo la plataforma¦Platform only¦Nur die Plattform¦Plateforme uniquement¦Solo la piattaforma
Reserva de empresa para su cliente¦Company booking for its client¦Firmenbuchung für ihren Kunden¦Réservation d'entreprise pour son client¦Prenotazione aziendale per il suo cliente
Pagada con saldo V Concierge¦Paid with V Concierge balance¦Mit V-Concierge-Guthaben bezahlt¦Payée avec le solde V Concierge¦Pagata con il saldo V Concierge
@Concierge senior¦Senior concierge¦Senior Concierge¦Concierge senior¦Concierge senior
@Debe haberse registrado antes¦Must have signed up first¦Muss sich vorher registriert haben¦Doit s'être inscrit avant¦Deve essersi registrato prima
@Todos los días, 9:00 – 23:00¦Every day, 9:00 – 23:00¦Täglich, 9:00 – 23:00¦Tous les jours, 9:00 – 23:00¦Tutti i giorni, 9:00 – 23:00
@Ibiza ciudad, Santa Eulalia¦Ibiza Town, Santa Eulalia¦Ibiza-Stadt, Santa Eulalia¦Ibiza ville, Santa Eulalia¦Ibiza città, Santa Eulalia
Escribir como V Concierge¦Write as V Concierge¦Als V Concierge schreiben¦Écrire en tant que V Concierge¦Scrivi come V Concierge
Esta conversación queda registrada en V Concierge, que recibe una copia de cada mensaje. Las reservas y los pagos se hacen siempre a través de la plataforma.¦This conversation is recorded by V Concierge, which receives a copy of every message. Bookings and payments always go through the platform.¦Dieses Gespräch wird bei V Concierge gespeichert, das von jeder Nachricht eine Kopie erhält. Buchungen und Zahlungen laufen immer über die Plattform.¦Cette conversation est enregistrée par V Concierge, qui reçoit une copie de chaque message. Les réservations et les paiements passent toujours par la plateforme.¦Questa conversazione è registrata da V Concierge, che riceve una copia di ogni messaggio. Prenotazioni e pagamenti passano sempre dalla piattaforma.
V Concierge¦V Concierge¦V Concierge¦V Concierge¦V Concierge
Conversaciones¦Conversations¦Gespräche¦Conversations¦Conversazioni
conversaciones¦conversations¦Gespräche¦conversations¦conversazioni
mensajes¦messages¦Nachrichten¦messages¦messaggi
mensajes con alerta¦messages with an alert¦Nachrichten mit Warnung¦messages avec alerte¦messaggi con avviso
Ver solo conversaciones con alerta¦Show only conversations with an alert¦Nur Gespräche mit Warnung zeigen¦Voir seulement les conversations avec alerte¦Mostra solo le conversazioni con avviso
No hay conversaciones.¦There are no conversations.¦Keine Gespräche.¦Aucune conversation.¦Nessuna conversazione.
número de teléfono¦phone number¦Telefonnummer¦numéro de téléphone¦numero di telefono
cuenta bancaria¦bank account¦Bankkonto¦compte bancaire¦conto bancario
pago o contacto fuera de la plataforma¦payment or contact outside the platform¦Zahlung oder Kontakt außerhalb der Plattform¦paiement ou contact hors plateforme¦pagamento o contatto fuori dalla piattaforma
Calendario¦Calendar¦Kalender¦Calendrier¦Calendario
Liquidaciones¦Settlements¦Abrechnungen¦Règlements¦Liquidazioni
Equipo¦Team¦Team¦Équipe¦Team
Todos los servicios¦All services¦Alle Leistungen¦Tous les services¦Tutti i servizi
@Mes anterior¦Previous month¦Vorheriger Monat¦Mois précédent¦Mese precedente
@Mes siguiente¦Next month¦Nächster Monat¦Mois suivant¦Mese successivo
Bloqueado¦Blocked¦Gesperrt¦Bloqué¦Bloccato
Sin reservas este día.¦No bookings on this day.¦Keine Buchungen an diesem Tag.¦Aucune réservation ce jour-là.¦Nessuna prenotazione in questo giorno.
Desbloquear¦Unblock¦Freigeben¦Débloquer¦Sblocca
@Motivo (opcional)¦Reason (optional)¦Grund (optional)¦Motif (facultatif)¦Motivo (facoltativo)
Bloquear este día¦Block this day¦Diesen Tag sperren¦Bloquer ce jour¦Blocca questo giorno
Elige un servicio arriba para bloquear días.¦Choose a service above to block days.¦Wählen Sie oben eine Leistung, um Tage zu sperren.¦Choisissez un service ci-dessus pour bloquer des jours.¦Scegli un servizio qui sopra per bloccare dei giorni.
Día bloqueado¦Day blocked¦Tag gesperrt¦Jour bloqué¦Giorno bloccato
Día desbloqueado¦Day unblocked¦Tag freigegeben¦Jour débloqué¦Giorno sbloccato
Reservas pagadas o completadas, agrupadas por el mes del servicio. V Concierge liquida cada mes el importe «Para ti» (total menos la comisión). Descarga el detalle en CSV para tu gestoría o para Excel.¦Paid or completed bookings, grouped by the month of the service. V Concierge pays out the "For you" amount every month (total minus commission). Download the detail as CSV for your accountant or for Excel.¦Bezahlte oder abgeschlossene Buchungen, nach Monat der Leistung gruppiert. V Concierge zahlt monatlich den Betrag „Für Sie“ aus (Gesamt minus Provision). Laden Sie die Details als CSV für Ihre Buchhaltung oder Excel herunter.¦Réservations payées ou terminées, regroupées par mois de service. V Concierge verse chaque mois le montant « Pour vous » (total moins la commission). Téléchargez le détail en CSV pour votre comptable ou pour Excel.¦Prenotazioni pagate o completate, raggruppate per mese del servizio. V Concierge liquida ogni mese l'importo «Per te» (totale meno la commissione). Scarica il dettaglio in CSV per il commercialista o per Excel.
Mes¦Month¦Monat¦Mois¦Mese
Liquidación¦Payout¦Abrechnung¦Règlement¦Liquidazione
Descargar CSV¦Download CSV¦CSV herunterladen¦Télécharger le CSV¦Scarica CSV
Todavía no tienes reservas pagadas.¦You don't have any paid bookings yet.¦Sie haben noch keine bezahlten Buchungen.¦Vous n'avez pas encore de réservation payée.¦Non hai ancora prenotazioni pagate.
En camino¦In transit¦Unterwegs¦En cours¦In corso
Fallida¦Failed¦Fehlgeschlagen¦Échoué¦Non riuscita
Pagado¦Paid¦Bezahlt¦Payé¦Pagato
Última reserva¦Last booking¦Letzte Buchung¦Dernière réservation¦Ultima prenotazione
Todavía no tienes clientes.¦You don't have any clients yet.¦Sie haben noch keine Kunden.¦Vous n'avez pas encore de clients.¦Non hai ancora clienti.
Los datos de los clientes son para gestionar sus reservas. Las ventas a clientes de V Concierge se hacen siempre a través de la plataforma.¦Client details are for managing their bookings. Sales to V Concierge clients always go through the platform.¦Die Kundendaten dienen der Verwaltung ihrer Buchungen. Verkäufe an Kunden von V Concierge laufen immer über die Plattform.¦Les données des clients servent à gérer leurs réservations. Les ventes aux clients de V Concierge passent toujours par la plateforme.¦I dati dei clienti servono a gestire le loro prenotazioni. Le vendite ai clienti di V Concierge passano sempre dalla piattaforma.
Persona¦Person¦Person¦Personne¦Persona
Permisos¦Permissions¦Berechtigungen¦Droits¦Permessi
(tú)¦(you)¦(Sie)¦(vous)¦(tu)
Titular¦Owner¦Inhaber¦Titulaire¦Titolare
Gestor¦Manager¦Manager¦Gestionnaire¦Gestore
Personal¦Staff¦Mitarbeiter¦Personnel¦Personale
Qué puede hacer cada uno¦What each person can do¦Wer was darf¦Ce que chacun peut faire¦Cosa può fare ciascuno
Todo, incluido el equipo¦Everything, including the team¦Alles, auch das Team¦Tout, y compris l'équipe¦Tutto, compreso il team
Servicios, precios, calendario, last minute, datos fiscales y liquidaciones¦Services, prices, calendar, last minute, tax details and settlements¦Leistungen, Preise, Kalender, Last Minute, Steuerdaten und Abrechnungen¦Services, prix, calendrier, last minute, données fiscales et règlements¦Servizi, prezzi, calendario, last minute, dati fiscali e liquidazioni
Reservas, calendario, clientes y mensajes¦Bookings, calendar, clients and messages¦Buchungen, Kalender, Kunden und Nachrichten¦Réservations, calendrier, clients et messages¦Prenotazioni, calendario, clienti e messaggi
Añadir al equipo¦Add to the team¦Zum Team hinzufügen¦Ajouter à l'équipe¦Aggiungi al team
Email de la persona¦Person's email¦E-Mail der Person¦E-mail de la personne¦Email della persona
Añadir¦Add¦Hinzufügen¦Ajouter¦Aggiungi
La persona tiene que haberse registrado antes en la web con ese email.¦The person must have signed up on the website with that email first.¦Die Person muss sich vorher mit dieser E-Mail auf der Website registriert haben.¦La personne doit d'abord s'être inscrite sur le site avec cet e-mail.¦La persona deve essersi registrata prima sul sito con questa email.
Solo el titular puede cambiar el equipo.¦Only the owner can change the team.¦Nur der Inhaber kann das Team ändern.¦Seul le titulaire peut modifier l'équipe.¦Solo il titolare può modificare il team.
Persona añadida al equipo¦Person added to the team¦Person zum Team hinzugefügt¦Personne ajoutée à l'équipe¦Persona aggiunta al team
Permisos guardados¦Permissions saved¦Berechtigungen gespeichert¦Droits enregistrés¦Permessi salvati
Pulsa otra vez para quitar¦Press again to remove¦Zum Entfernen erneut tippen¦Appuyez à nouveau pour retirer¦Premi di nuovo per togliere
Persona quitada del equipo¦Person removed from the team¦Person aus dem Team entfernt¦Personne retirée de l'équipe¦Persona tolta dal team
Solo el titular puede gestionar el equipo¦Only the owner can manage the team¦Nur der Inhaber kann das Team verwalten¦Seul le titulaire peut gérer l'équipe¦Solo il titolare può gestire il team
No hay ninguna cuenta con ese email. Pide a esa persona que se registre primero.¦There is no account with that email. Ask that person to sign up first.¦Kein Konto mit dieser E-Mail. Bitten Sie die Person, sich zuerst zu registrieren.¦Aucun compte avec cet e-mail. Demandez d'abord à cette personne de s'inscrire.¦Nessun account con questa email. Chiedi a questa persona di registrarsi prima.
La empresa debe tener al menos un titular¦The company must have at least one owner¦Die Firma braucht mindestens einen Inhaber¦L'entreprise doit avoir au moins un titulaire¦L'azienda deve avere almeno un titolare
No perteneces a esta empresa¦You are not part of this company¦Sie gehören nicht zu dieser Firma¦Vous ne faites pas partie de cette entreprise¦Non fai parte di questa azienda
a pagar a proveedores¦to pay to providers¦an Anbieter zu zahlen¦à verser aux prestataires¦da pagare ai fornitori
liquidaciones pagadas¦settlements paid¦bezahlte Abrechnungen¦règlements payés¦liquidazioni pagate
A pagar¦To pay¦Zu zahlen¦À payer¦Da pagare
Sin liquidar¦Not settled¦Nicht abgerechnet¦Non réglé¦Non liquidato
@Referencia de la transferencia¦Transfer reference¦Überweisungsreferenz¦Référence du virement¦Riferimento del bonifico
Marcar pagada¦Mark as paid¦Als bezahlt markieren¦Marquer comme payé¦Segna come pagata
CSV¦CSV¦CSV¦CSV¦CSV
Descargar todo el mes en CSV¦Download the whole month as CSV¦Ganzen Monat als CSV herunterladen¦Télécharger tout le mois en CSV¦Scarica tutto il mese in CSV
No hay reservas pagadas en este mes.¦There are no paid bookings this month.¦Keine bezahlten Buchungen in diesem Monat.¦Aucune réservation payée ce mois-ci.¦Nessuna prenotazione pagata in questo mese.
Liquidación marcada como pagada¦Payout marked as paid¦Abrechnung als bezahlt markiert¦Règlement marqué comme payé¦Liquidazione segnata come pagata
Eventos¦Events¦Events¦Événements¦Eventi
Eventos y entradas¦Events and tickets¦Events und Tickets¦Événements et billets¦Eventi e biglietti
Mis entradas¦My tickets¦Meine Tickets¦Mes billets¦I miei biglietti
Cancelado¦Cancelled¦Abgesagt¦Annulé¦Annullato
Reembolsado¦Refunded¦Erstattet¦Remboursé¦Rimborsato
Válida¦Valid¦Gültig¦Valide¦Valido
Usada¦Used¦Benutzt¦Utilisé¦Usato
Anulada¦Void¦Ungültig¦Annulé¦Annullato
Entrada gratuita¦Free entry¦Freier Eintritt¦Entrée gratuite¦Ingresso gratuito
Ahora mismo no hay eventos a la venta. Vuelve pronto.¦There are no events on sale right now. Check back soon.¦Gerade sind keine Events im Verkauf. Schauen Sie bald wieder vorbei.¦Aucun événement en vente pour le moment. Revenez bientôt.¦Al momento non ci sono eventi in vendita. Torna presto.
Evento no disponible¦Event not available¦Event nicht verfügbar¦Événement indisponible¦Evento non disponibile
Ver eventos¦See events¦Events ansehen¦Voir les événements¦Vedi eventi
Este evento se ha cancelado. Si tenías entradas, te devolvemos el importe.¦This event has been cancelled. If you had tickets, we will refund you.¦Dieses Event wurde abgesagt. Wenn Sie Tickets hatten, erstatten wir den Betrag.¦Cet événement a été annulé. Si vous aviez des billets, nous vous remboursons.¦Questo evento è stato annullato. Se avevi biglietti, ti rimborsiamo.
Entradas¦Tickets¦Tickets¦Billets¦Biglietti
Gratis¦Free¦Kostenlos¦Gratuit¦Gratis
Agotadas¦Sold out¦Ausverkauft¦Épuisé¦Esauriti
No disponible¦Not available¦Nicht verfügbar¦Indisponible¦Non disponibile
Todavía no hay entradas a la venta.¦No tickets on sale yet.¦Noch keine Tickets im Verkauf.¦Pas encore de billets en vente.¦Nessun biglietto ancora in vendita.
Comprar entradas¦Buy tickets¦Tickets kaufen¦Acheter des billets¦Compra biglietti
Nombre en cada entrada¦Name on each ticket¦Name auf jedem Ticket¦Nom sur chaque billet¦Nome su ogni biglietto
Pedido no encontrado¦Order not found¦Bestellung nicht gefunden¦Commande introuvable¦Ordine non trovato
Falta el pago¦Payment pending¦Zahlung ausstehend¦Paiement en attente¦Pagamento in sospeso
Tus entradas quedan reservadas mientras pagas. Pago seguro con Stripe: tarjeta, Apple Pay, Google Pay, PayPal, Link, Revolut Pay o Bizum.¦Your tickets are held while you pay. Secure payment with Stripe: card, Apple Pay, Google Pay, PayPal, Link, Revolut Pay or Bizum.¦Ihre Tickets sind reserviert, während Sie bezahlen. Sichere Zahlung mit Stripe: Karte, Apple Pay, Google Pay, PayPal, Link, Revolut Pay oder Bizum.¦Vos billets sont réservés pendant le paiement. Paiement sécurisé avec Stripe : carte, Apple Pay, Google Pay, PayPal, Link, Revolut Pay ou Bizum.¦I biglietti restano riservati mentre paghi. Pagamento sicuro con Stripe: carta, Apple Pay, Google Pay, PayPal, Link, Revolut Pay o Bizum.
Cancelar pedido¦Cancel order¦Bestellung stornieren¦Annuler la commande¦Annulla ordine
Pulsa otra vez para cancelar¦Press again to cancel¦Zum Stornieren erneut tippen¦Appuyez à nouveau pour annuler¦Premi di nuovo per annullare
Pedido cancelado¦Order cancelled¦Bestellung storniert¦Commande annulée¦Ordine annullato
Lugar¦Venue¦Ort¦Lieu¦Luogo
Imprimir o guardar en PDF¦Print or save as PDF¦Drucken oder als PDF speichern¦Imprimer ou enregistrer en PDF¦Stampa o salva in PDF
Nombres de las entradas¦Names on the tickets¦Namen auf den Tickets¦Noms sur les billets¦Nomi sui biglietti
Guardar nombres¦Save names¦Namen speichern¦Enregistrer les noms¦Salva nomi
Nombres guardados¦Names saved¦Namen gespeichert¦Noms enregistrés¦Nomi salvati
Enseña el QR de cada entrada en la puerta. Cada código vale una sola vez.¦Show each ticket's QR at the door. Each code works only once.¦Zeigen Sie den QR jedes Tickets am Eingang. Jeder Code gilt nur einmal.¦Présentez le QR de chaque billet à l'entrée. Chaque code n'est valable qu'une fois.¦Mostra il QR di ogni biglietto all'ingresso. Ogni codice vale una sola volta.
Todavía no tienes entradas.¦You don't have any tickets yet.¦Sie haben noch keine Tickets.¦Vous n'avez pas encore de billets.¦Non hai ancora biglietti.
Mira los próximos eventos¦See upcoming events¦Kommende Events ansehen¦Voir les prochains événements¦Guarda i prossimi eventi
Pedido¦Order¦Bestellung¦Commande¦Ordine
Evento¦Event¦Event¦Événement¦Evento
Crear evento¦Create event¦Event erstellen¦Créer un événement¦Crea evento
Todos los eventos. Los de las empresas llegan «En revisión»: publícalos o devuélvelos a borrador. La comisión de cada evento (10 % por defecto) solo la cambia la plataforma.¦All events. Company events arrive "Under review": publish them or send them back to draft. Only the platform changes each event's commission (10% by default).¦Alle Events. Firmen-Events kommen „In Prüfung“ an: veröffentlichen oder zurück in den Entwurf. Nur die Plattform ändert die Provision je Event (standardmäßig 10 %).¦Tous les événements. Ceux des entreprises arrivent « En révision » : publiez-les ou renvoyez-les en brouillon. Seule la plateforme modifie la commission de chaque événement (10 % par défaut).¦Tutti gli eventi. Quelli delle aziende arrivano «In revisione»: pubblicali o rimandali in bozza. Solo la piattaforma cambia la commissione di ogni evento (10% di default).
Crea tus eventos y tipos de entrada. Al enviarlos a revisión, V Concierge los publica. En la puerta, usa «Control de acceso» para escanear los QR.¦Create your events and ticket types. When you send them for review, V Concierge publishes them. At the door, use "Check-in" to scan the QR codes.¦Erstellen Sie Ihre Events und Ticketarten. Nach dem Einreichen veröffentlicht V Concierge sie. Am Eingang scannen Sie die QR-Codes mit „Einlasskontrolle“.¦Créez vos événements et types de billets. Après envoi en révision, V Concierge les publie. À l'entrée, utilisez « Contrôle d'accès » pour scanner les QR.¦Crea i tuoi eventi e tipi di biglietto. Dopo l'invio in revisione, V Concierge li pubblica. All'ingresso usa «Controllo accessi» per scansionare i QR.
Organiza¦Organiser¦Veranstalter¦Organisateur¦Organizzatore
Vendidas¦Sold¦Verkauft¦Vendus¦Venduti
Dentro¦Inside¦Drinnen¦Entrés¦Entrati
Ventas¦Sales¦Verkäufe¦Ventes¦Vendite
Control de acceso¦Check-in¦Einlasskontrolle¦Contrôle d'accès¦Controllo accessi
A borrador¦Back to draft¦Zurück zum Entwurf¦En brouillon¦In bozza
Todavía no hay eventos.¦There are no events yet.¦Noch keine Events.¦Aucun événement pour l'instant.¦Ancora nessun evento.
Comprador¦Buyer¦Käufer¦Acheteur¦Acquirente
Marcar reembolsado¦Mark as refunded¦Als erstattet markieren¦Marquer comme remboursé¦Segna come rimborsato
Pulsa otra vez: anula las entradas¦Press again: voids the tickets¦Erneut tippen: Tickets werden ungültig¦Appuyez à nouveau : annule les billets¦Premi di nuovo: annulla i biglietti
Pedido reembolsado y entradas anuladas¦Order refunded and tickets voided¦Bestellung erstattet, Tickets ungültig¦Commande remboursée et billets annulés¦Ordine rimborsato e biglietti annullati
Descargar ventas en CSV¦Download sales as CSV¦Verkäufe als CSV herunterladen¦Télécharger les ventes en CSV¦Scarica vendite in CSV
Evento actualizado¦Event updated¦Event aktualisiert¦Événement mis à jour¦Evento aggiornato
Nuevo evento¦New event¦Neues Event¦Nouvel événement¦Nuovo evento
Editar evento¦Edit event¦Event bearbeiten¦Modifier l'événement¦Modifica evento
@Nombre del local¦Venue name¦Name des Lokals¦Nom du lieu¦Nome del locale
Máximo de entradas por compra¦Maximum tickets per purchase¦Maximale Tickets pro Kauf¦Nombre maximum de billets par achat¦Massimo biglietti per acquisto
Evento cancelado.¦Event cancelled.¦Event abgesagt.¦Événement annulé.¦Evento annullato.
Imagen¦Image¦Bild¦Image¦Immagine
Sin imagen.¦No image.¦Kein Bild.¦Pas d'image.¦Nessuna immagine.
Subir imagen (JPG, PNG o WebP, hasta 8 MB)¦Upload image (JPG, PNG or WebP, up to 8 MB)¦Bild hochladen (JPG, PNG oder WebP, bis 8 MB)¦Envoyer une image (JPG, PNG ou WebP, 8 Mo max.)¦Carica immagine (JPG, PNG o WebP, fino a 8 MB)
Tipos de entrada¦Ticket types¦Ticketarten¦Types de billets¦Tipi di biglietto
Cantidad¦Quantity¦Menge¦Quantité¦Quantità
Venta hasta¦Sales end¦Verkauf bis¦Vente jusqu'au¦Vendita fino al
Añade al menos un tipo de entrada.¦Add at least one ticket type.¦Fügen Sie mindestens eine Ticketart hinzu.¦Ajoutez au moins un type de billet.¦Aggiungi almeno un tipo di biglietto.
Tipo (español)¦Type (Spanish)¦Art (Spanisch)¦Type (espagnol)¦Tipo (spagnolo)
Tipo (inglés)¦Type (English)¦Art (Englisch)¦Type (anglais)¦Tipo (inglese)
@General, VIP, Mesa…¦General, VIP, Table…¦Allgemein, VIP, Tisch…¦Général, VIP, Table…¦Generale, VIP, Tavolo…
Precio (€, 0 = gratis)¦Price (€, 0 = free)¦Preis (€, 0 = kostenlos)¦Prix (€, 0 = gratuit)¦Prezzo (€, 0 = gratis)
Venta hasta (opcional)¦Sales end (optional)¦Verkauf bis (optional)¦Vente jusqu'au (facultatif)¦Vendita fino al (facoltativo)
Añadir tipo de entrada¦Add ticket type¦Ticketart hinzufügen¦Ajouter un type de billet¦Aggiungi tipo di biglietto
Cancelar evento¦Cancel event¦Event absagen¦Annuler l'événement¦Annulla evento
Marca el evento como cancelado. Después reembolsa cada pedido pagado en Stripe (o con «Marcar reembolsado») para anular sus entradas.¦Marks the event as cancelled. Then refund each paid order in Stripe (or with "Mark as refunded") to void its tickets.¦Markiert das Event als abgesagt. Erstatten Sie danach jede bezahlte Bestellung in Stripe (oder mit „Als erstattet markieren“), um die Tickets ungültig zu machen.¦Marque l'événement comme annulé. Remboursez ensuite chaque commande payée dans Stripe (ou avec « Marquer comme remboursé ») pour annuler ses billets.¦Segna l'evento come annullato. Poi rimborsa ogni ordine pagato in Stripe (o con «Segna come rimborsato») per annullarne i biglietti.
Pulsa otra vez para cancelar el evento¦Press again to cancel the event¦Erneut tippen, um das Event abzusagen¦Appuyez à nouveau pour annuler l'événement¦Premi di nuovo per annullare l'evento
Evento cancelado¦Event cancelled¦Event abgesagt¦Événement annulé¦Evento annullato
Evento creado. Ahora añade los tipos de entrada.¦Event created. Now add the ticket types.¦Event erstellt. Fügen Sie jetzt die Ticketarten hinzu.¦Événement créé. Ajoutez maintenant les types de billets.¦Evento creato. Ora aggiungi i tipi di biglietto.
Evento guardado¦Event saved¦Event gespeichert¦Événement enregistré¦Evento salvato
Escribe el nombre del tipo de entrada¦Write the ticket type name¦Name der Ticketart eingeben¦Saisissez le nom du type de billet¦Scrivi il nome del tipo di biglietto
Cantidad guardada¦Quantity saved¦Menge gespeichert¦Quantité enregistrée¦Quantità salvata
No se puede quitar un tipo con entradas vendidas¦A ticket type with sales cannot be removed¦Eine Ticketart mit Verkäufen kann nicht entfernt werden¦Impossible de retirer un type déjà vendu¦Non si può togliere un tipo con biglietti venduti
Evento no encontrado¦Event not found¦Event nicht gefunden¦Événement introuvable¦Evento non trovato
dentro / entradas válidas¦inside / valid tickets¦drinnen / gültige Tickets¦entrés / billets valides¦entrati / biglietti validi
Escanear con la cámara¦Scan with the camera¦Mit der Kamera scannen¦Scanner avec la caméra¦Scansiona con la fotocamera
Código de la entrada¦Ticket code¦Ticketcode¦Code du billet¦Codice del biglietto
Validar¦Check¦Prüfen¦Valider¦Convalida
Este navegador no puede leer QR con la cámara. Escribe el código o usa Chrome en Android.¦This browser can't read QR codes with the camera. Type the code or use Chrome on Android.¦Dieser Browser kann keine QR-Codes mit der Kamera lesen. Code eingeben oder Chrome auf Android nutzen.¦Ce navigateur ne lit pas les QR avec la caméra. Saisissez le code ou utilisez Chrome sur Android.¦Questo browser non legge i QR con la fotocamera. Scrivi il codice o usa Chrome su Android.
No se ha podido abrir la cámara. Escribe el código.¦The camera could not be opened. Type the code.¦Die Kamera konnte nicht geöffnet werden. Code eingeben.¦Impossible d'ouvrir la caméra. Saisissez le code.¦Impossibile aprire la fotocamera. Scrivi il codice.
Entrada válida¦Valid ticket¦Gültiges Ticket¦Billet valide¦Biglietto valido
Entrada ya usada¦Ticket already used¦Ticket bereits benutzt¦Billet déjà utilisé¦Biglietto già usato
Entrada no encontrada¦Ticket not found¦Ticket nicht gefunden¦Billet introuvable¦Biglietto non trovato
Esta entrada es de otro evento¦This ticket is for another event¦Dieses Ticket gehört zu einem anderen Event¦Ce billet est pour un autre événement¦Questo biglietto è di un altro evento
Entrada sin pagar¦Unpaid ticket¦Unbezahltes Ticket¦Billet non payé¦Biglietto non pagato
Entrada anulada¦Void ticket¦Ungültiges Ticket¦Billet annulé¦Biglietto annullato
No puedes validar entradas de este evento¦You can't check tickets for this event¦Sie dürfen für dieses Event keine Tickets prüfen¦Vous ne pouvez pas valider les billets de cet événement¦Non puoi convalidare i biglietti di questo evento
Este evento no está a la venta¦This event is not on sale¦Dieses Event ist nicht im Verkauf¦Cet événement n'est pas en vente¦Questo evento non è in vendita
Este evento ya ha terminado¦This event has already ended¦Dieses Event ist schon vorbei¦Cet événement est déjà terminé¦Questo evento è già terminato
Elige al menos una entrada¦Choose at least one ticket¦Wählen Sie mindestens ein Ticket¦Choisissez au moins un billet¦Scegli almeno un biglietto
Tipo de entrada no válido¦Invalid ticket type¦Ungültige Ticketart¦Type de billet non valide¦Tipo di biglietto non valido
Inicia sesión para comprar entradas¦Sign in to buy tickets¦Melden Sie sich an, um Tickets zu kaufen¦Connectez-vous pour acheter des billets¦Accedi per comprare biglietti
Solo se puede cancelar un pedido pendiente de pago¦Only an order awaiting payment can be cancelled¦Nur eine unbezahlte Bestellung kann storniert werden¦Seule une commande en attente de paiement peut être annulée¦Si può annullare solo un ordine in attesa di pagamento
Este pedido no está pendiente de pago¦This order is not awaiting payment¦Diese Bestellung wartet nicht auf Zahlung¦Cette commande n'attend pas de paiement¦Questo ordine non è in attesa di pagamento
No tienes saldo disponible para este pedido¦You have no balance available for this order¦Sie haben kein Guthaben für diese Bestellung¦Vous n'avez pas de solde disponible pour cette commande¦Non hai saldo disponibile per questo ordine
Cualquier oferta¦Any offer¦Jedes Angebot¦Toute offre¦Qualsiasi offerta
Ofertas de servicios¦Service offers¦Leistungsangebote¦Offres de services¦Offerte di servizi
Vuelos y trayectos en vacío¦Empty-leg flights and trips¦Leerflüge und Leerfahrten¦Vols et trajets à vide¦Voli e tratte a vuoto
Avísame de nuevas ofertas¦Tell me about new offers¦Über neue Angebote informieren¦Prévenez-moi des nouvelles offres¦Avvisami delle nuove offerte
Crea una alerta y te avisamos cuando se publique una oferta que encaje contigo.¦Create an alert and we'll let you know when a matching offer is published.¦Erstellen Sie eine Benachrichtigung, und wir melden uns, wenn ein passendes Angebot erscheint.¦Créez une alerte et nous vous prévenons dès qu'une offre correspondante est publiée.¦Crea un avviso e ti informiamo quando viene pubblicata un'offerta adatta a te.
Entrar para crear alertas¦Sign in to create alerts¦Anmelden, um Benachrichtigungen zu erstellen¦Se connecter pour créer des alertes¦Accedi per creare avvisi
Qué te interesa¦What you're interested in¦Was Sie interessiert¦Ce qui vous intéresse¦Cosa ti interessa
Desde (vuelos y trayectos)¦From (flights and trips)¦Von (Flüge und Fahrten)¦Départ (vols et trajets)¦Da (voli e tratte)
Hasta (vuelos y trayectos)¦To (flights and trips)¦Nach (Flüge und Fahrten)¦Arrivée (vols et trajets)¦A (voli e tratte)
Precio máximo (€)¦Maximum price (€)¦Höchstpreis (€)¦Prix maximum (€)¦Prezzo massimo (€)
Crear alerta¦Create alert¦Benachrichtigung erstellen¦Créer l'alerte¦Crea avviso
Las ofertas que encajan aparecen aquí y en «Mi cuenta», y te llega un aviso al momento si tienes los avisos activados en este dispositivo.¦Matching offers appear here and in "My account", and you get an instant notification if notifications are on for this device.¦Passende Angebote erscheinen hier und unter „Mein Konto“, und Sie erhalten sofort eine Benachrichtigung, wenn Benachrichtigungen auf diesem Gerät aktiviert sind.¦Les offres correspondantes apparaissent ici et dans « Mon compte », et vous recevez une notification immédiate si les notifications sont activées sur cet appareil.¦Le offerte adatte appaiono qui e in «Il mio account», e ricevi subito una notifica se le notifiche sono attive su questo dispositivo.
Mis alertas¦My alerts¦Meine Benachrichtigungen¦Mes alertes¦I miei avvisi
pausada¦paused¦pausiert¦en pause¦in pausa
Pausar¦Pause¦Pausieren¦Mettre en pause¦Metti in pausa
Todavía no tienes alertas.¦You don't have any alerts yet.¦Sie haben noch keine Benachrichtigungen.¦Vous n'avez pas encore d'alertes.¦Non hai ancora avvisi.
Ofertas que encajan¦Matching offers¦Passende Angebote¦Offres correspondantes¦Offerte adatte
ya no disponible¦no longer available¦nicht mehr verfügbar¦plus disponible¦non più disponibile
Aún no hay ofertas que encajen con tus alertas.¦No offers match your alerts yet.¦Noch keine Angebote passen zu Ihren Benachrichtigungen.¦Aucune offre ne correspond encore à vos alertes.¦Nessuna offerta corrisponde ancora ai tuoi avvisi.
Alerta creada¦Alert created¦Benachrichtigung erstellt¦Alerte créée¦Avviso creato
Alerta borrada¦Alert deleted¦Benachrichtigung gelöscht¦Alerte supprimée¦Avviso eliminato
Automático¦Automatic¦Automatisch¦Automatique¦Automatico
Oficina¦Office¦Büro¦Bureau¦Ufficio
Todas las ofertas¦All offers¦Alle Angebote¦Toutes les offres¦Tutte le offerte
Alertas de clientes¦Client alerts¦Kundenbenachrichtigungen¦Alertes clients¦Avvisi dei clienti
Reglas automáticas¦Automatic rules¦Automatische Regeln¦Règles automatiques¦Regole automatiche
Registro¦Log¦Protokoll¦Journal¦Registro
activas¦active¦aktiv¦actives¦attive
en revisión¦under review¦in Prüfung¦en révision¦in revisione
vendidas¦sold¦verkauft¦vendues¦vendute
facturado¦invoiced¦abgerechnet¦facturé¦fatturato
comisión¦commission¦Provision¦commission¦commissione
tasa de venta¦sell-through rate¦Verkaufsquote¦taux de vente¦tasso di vendita
publicadas sin intervención¦published without intervention¦ohne Eingriff veröffentlicht¦publiées sans intervention¦pubblicate senza intervento
avisos a clientes¦client notifications¦Kundenhinweise¦avis aux clients¦avvisi ai clienti
Últimas acciones¦Latest actions¦Letzte Aktionen¦Dernières actions¦Ultime azioni
Aprobación automática desactivada¦Automatic approval switched off¦Automatische Freigabe deaktiviert¦Approbation automatique désactivée¦Approvazione automatica disattivata
Aprobar y publicar¦Approve and publish¦Freigeben und veröffentlichen¦Approuver et publier¦Approva e pubblica
@Motivo del rechazo (lo verá el proveedor)¦Reason for rejection (the provider will see it)¦Ablehnungsgrund (sieht der Anbieter)¦Motif du refus (visible par le prestataire)¦Motivo del rifiuto (lo vedrà il fornitore)
No hay ofertas pendientes de revisión.¦No offers awaiting review.¦Keine Angebote warten auf Prüfung.¦Aucune offre en attente de révision.¦Nessuna offerta in attesa di revisione.
Todos¦All¦Alle¦Tous¦Tutti
alertas activas¦active alerts¦aktive Benachrichtigungen¦alertes actives¦avvisi attivi
avisos enviados¦notifications sent¦gesendete Hinweise¦avis envoyés¦avvisi inviati
ventas tras un aviso¦sales after a notification¦Verkäufe nach einem Hinweis¦ventes après un avis¦vendite dopo un avviso
Lo más buscado (para el departamento comercial)¦Most searched (for the sales team)¦Am meisten gesucht (für den Vertrieb)¦Les plus recherchés (pour le service commercial)¦Più cercati (per il commerciale)
Sin alertas.¦No alerts.¦Keine Benachrichtigungen.¦Aucune alerte.¦Nessun avviso.
Alertas¦Alerts¦Benachrichtigungen¦Alertes¦Avvisi
Creada¦Created¦Erstellt¦Créée¦Creato
Busca¦Looking for¦Sucht¦Recherche¦Cerca
Precio máximo¦Maximum price¦Höchstpreis¦Prix maximum¦Prezzo massimo
Avisos¦Notifications¦Hinweise¦Avis¦Avvisi
Pausada¦Paused¦Pausiert¦En pause¦In pausa
Todavía no hay alertas.¦There are no alerts yet.¦Noch keine Benachrichtigungen.¦Aucune alerte pour l'instant.¦Ancora nessun avviso.
Cada oferta nueva o modificada pasa estas reglas. Si las cumple se publica sola; si no, va a Revisión con los motivos.¦Every new or changed offer goes through these rules. If it passes it's published automatically; if not, it goes to Review with the reasons.¦Jedes neue oder geänderte Angebot durchläuft diese Regeln. Erfüllt es sie, wird es automatisch veröffentlicht, sonst geht es mit Begründung in die Prüfung.¦Chaque offre nouvelle ou modifiée passe ces règles. Si elle les respecte, elle est publiée automatiquement ; sinon, elle part en révision avec les motifs.¦Ogni offerta nuova o modificata passa queste regole. Se le rispetta si pubblica da sola; altrimenti va in revisione con i motivi.
Aprobación automática¦Automatic approval¦Automatische Freigabe¦Approbation automatique¦Approvazione automatica
Avisar a los clientes con alertas¦Notify clients with alerts¦Kunden mit Benachrichtigungen informieren¦Prévenir les clients ayant des alertes¦Avvisa i clienti con avvisi
Retirar automáticamente las caducadas¦Withdraw expired offers automatically¦Abgelaufene Angebote automatisch zurückziehen¦Retirer automatiquement les offres expirées¦Ritira automaticamente le scadute
Descuento mínimo (%)¦Minimum discount (%)¦Mindestrabatt (%)¦Remise minimum (%)¦Sconto minimo (%)
Descuento máximo sin revisión (%)¦Maximum discount without review (%)¦Höchstrabatt ohne Prüfung (%)¦Remise maximum sans révision (%)¦Sconto massimo senza revisione (%)
Antelación mínima (horas)¦Minimum notice (hours)¦Mindestvorlauf (Stunden)¦Délai minimum (heures)¦Anticipo minimo (ore)
Diferencia máxima con el precio del catálogo (%)¦Maximum difference from catalogue price (%)¦Maximale Abweichung vom Katalogpreis (%)¦Écart maximum avec le prix du catalogue (%)¦Differenza massima dal prezzo di catalogo (%)
Vuelos: precio normal hasta × veces el catálogo¦Flights: usual price up to × the catalogue price¦Flüge: Normalpreis bis × Katalogpreis¦Vols : prix normal jusqu'à × le catalogue¦Voli: prezzo normale fino a × il catalogo
Recordar al proveedor a falta de (horas)¦Remind the provider this many hours before closing¦Anbieter so viele Stunden vor Ende erinnern¦Rappeler au prestataire à (heures) de la clôture¦Ricorda al fornitore a (ore) dalla chiusura
Bajada de precio sugerida (%)¦Suggested price cut (%)¦Vorgeschlagene Preissenkung (%)¦Baisse de prix suggérée (%)¦Riduzione di prezzo suggerita (%)
Guardar reglas¦Save rules¦Regeln speichern¦Enregistrer les règles¦Salva regole
Las tareas automáticas (caducar y recordar) se ejecutan cada 5 minutos.¦Automatic tasks (expire and remind) run every 5 minutes.¦Automatische Aufgaben (Ablauf und Erinnerung) laufen alle 5 Minuten.¦Les tâches automatiques (expiration et rappel) s'exécutent toutes les 5 minutes.¦Le attività automatiche (scadenza e promemoria) girano ogni 5 minuti.
Quién¦Who¦Wer¦Qui¦Chi
Acción¦Action¦Aktion¦Action¦Azione
Sin actividad todavía.¦No activity yet.¦Noch keine Aktivität.¦Aucune activité pour l'instant.¦Ancora nessuna attività.
Oferta rechazada¦Offer rejected¦Angebot abgelehnt¦Offre refusée¦Offerta rifiutata
Escribe el motivo del rechazo¦Write the reason for rejection¦Ablehnungsgrund eingeben¦Saisissez le motif du refus¦Scrivi il motivo del rifiuto
Oferta enviada a revisión¦Offer sent for review¦Angebot zur Prüfung gesendet¦Offre envoyée en révision¦Offerta inviata in revisione
Oferta enviada¦Offer sent¦Angebot gesendet¦Offre envoyée¦Offerta inviata
Reglas guardadas¦Rules saved¦Regeln gespeichert¦Règles enregistrées¦Regole salvate
Publicada automáticamente¦Published automatically¦Automatisch veröffentlicht¦Publiée automatiquement¦Pubblicata automaticamente
Enviada a revisión¦Sent for review¦Zur Prüfung gesendet¦Envoyée en révision¦Inviata in revisione
Aprobada y publicada¦Approved and published¦Freigegeben und veröffentlicht¦Approuvée et publiée¦Approvata e pubblicata
Publicada de nuevo¦Published again¦Erneut veröffentlicht¦Republiée¦Ripubblicata
Vendida¦Sold¦Verkauft¦Vendue¦Venduta
Caducada y retirada¦Expired and withdrawn¦Abgelaufen und zurückgezogen¦Expirée et retirée¦Scaduta e ritirata
Avisados clientes con alertas¦Clients with alerts notified¦Kunden mit Benachrichtigungen informiert¦Clients avec alertes prévenus¦Avvisati i clienti con avvisi
Recordatorio al proveedor¦Reminder to provider¦Erinnerung an den Anbieter¦Rappel au prestataire¦Promemoria al fornitore
No se ha vendido y cierra pronto¦Not sold yet and closing soon¦Noch nicht verkauft und endet bald¦Pas encore vendue et bientôt close¦Non venduta e chiude presto
Corregir y reenviar¦Fix and resend¦Korrigieren und erneut senden¦Corriger et renvoyer¦Correggi e reinvia
@Precio last minute¦Last minute price¦Last-Minute-Preis¦Prix last minute¦Prezzo last minute
@Precio habitual¦Usual price¦Normalpreis¦Prix habituel¦Prezzo abituale
Precio actualizado¦Price updated¦Preis aktualisiert¦Prix mis à jour¦Prezzo aggiornato
El precio last minute debe ser menor que el precio normal¦The last minute price must be lower than the usual price¦Der Last-Minute-Preis muss unter dem Normalpreis liegen¦Le prix last minute doit être inférieur au prix normal¦Il prezzo last minute deve essere inferiore al prezzo normale
El proveedor no está activo¦The provider is not active¦Der Anbieter ist nicht aktiv¦Le prestataire n'est pas actif¦Il fornitore non è attivo
El servicio no está publicado en el catálogo¦The service is not published in the catalogue¦Die Leistung ist nicht im Katalog veröffentlicht¦Le service n'est pas publié au catalogue¦Il servizio non è pubblicato nel catalogo
Soporte¦Support¦Support¦Assistance¦Assistenza
Soporte e incidencias¦Support and issues¦Support und Anfragen¦Assistance et incidents¦Assistenza e segnalazioni
¿Algo no va bien con una reserva, un pago o la web? Abre una incidencia y te respondemos aquí mismo.¦Something wrong with a booking, a payment or the website? Open an issue and we'll reply right here.¦Stimmt etwas mit einer Buchung, einer Zahlung oder der Website nicht? Eröffnen Sie eine Anfrage, wir antworten hier.¦Un problème avec une réservation, un paiement ou le site ? Ouvrez un incident et nous vous répondons ici.¦Qualcosa non va con una prenotazione, un pagamento o il sito? Apri una segnalazione e ti rispondiamo qui.
Una reserva¦A booking¦Eine Buchung¦Une réservation¦Una prenotazione
Pagos y cobros¦Payments¦Zahlungen¦Paiements¦Pagamenti
Error en la web¦Website error¦Fehler auf der Website¦Erreur sur le site¦Errore sul sito
Un proveedor o servicio¦A provider or service¦Ein Anbieter oder eine Leistung¦Un prestataire ou un service¦Un fornitore o servizio
Otro¦Other¦Sonstiges¦Autre¦Altro
Abierta¦Open¦Offen¦Ouvert¦Aperta
En curso¦In progress¦In Bearbeitung¦En cours¦In corso
Resuelta¦Resolved¦Gelöst¦Résolu¦Risolta
Incidencia¦Issue¦Anfrage¦Incident¦Segnalazione
Asunto¦Subject¦Betreff¦Objet¦Oggetto
Tema¦Topic¦Thema¦Sujet¦Argomento
Última actividad¦Last activity¦Letzte Aktivität¦Dernière activité¦Ultima attività
No tienes incidencias abiertas.¦You have no open issues.¦Sie haben keine offenen Anfragen.¦Vous n'avez aucun incident ouvert.¦Non hai segnalazioni aperte.
Abrir una incidencia¦Open an issue¦Anfrage eröffnen¦Ouvrir un incident¦Apri una segnalazione
abre una incidencia¦open an issue¦eröffnen Sie eine Anfrage¦ouvrez un incident¦apri una segnalazione
Referencia de la reserva (si la hay)¦Booking reference (if any)¦Buchungsreferenz (falls vorhanden)¦Référence de réservation (le cas échéant)¦Riferimento della prenotazione (se c'è)
Cuéntanos qué pasa¦Tell us what's happening¦Erzählen Sie uns, was los ist¦Dites-nous ce qui se passe¦Raccontaci cosa succede
Te respondemos aquí mismo. Verás la respuesta en esta página.¦We'll reply right here. You'll see the answer on this page.¦Wir antworten hier. Die Antwort sehen Sie auf dieser Seite.¦Nous vous répondons ici. Vous verrez la réponse sur cette page.¦Ti rispondiamo qui. Vedrai la risposta in questa pagina.
Incidencia no encontrada¦Issue not found¦Anfrage nicht gefunden¦Incident introuvable¦Segnalazione non trovata
Urgente¦Urgent¦Dringend¦Urgent¦Urgente
Responder como V Concierge¦Reply as V Concierge¦Als V Concierge antworten¦Répondre en tant que V Concierge¦Rispondi come V Concierge
Gestión¦Management¦Verwaltung¦Gestion¦Gestione
Prioridad¦Priority¦Priorität¦Priorité¦Priorità
Esta incidencia está resuelta. Si escribes, se vuelve a abrir.¦This issue is resolved. If you write, it reopens.¦Diese Anfrage ist gelöst. Wenn Sie schreiben, wird sie wieder geöffnet.¦Cet incident est résolu. Si vous écrivez, il est rouvert.¦Questa segnalazione è risolta. Se scrivi, si riapre.
¿Ya está solucionado?¦Is it sorted?¦Ist es gelöst?¦C'est résolu ?¦È risolto?
Marcar como resuelta¦Mark as resolved¦Als gelöst markieren¦Marquer comme résolu¦Segna come risolta
Incidencia resuelta¦Issue resolved¦Anfrage gelöst¦Incident résolu¦Segnalazione risolta
Incidencia actualizada¦Issue updated¦Anfrage aktualisiert¦Incident mis à jour¦Segnalazione aggiornata
abiertas¦open¦offen¦ouverts¦aperte
urgentes¦urgent¦dringend¦urgents¦urgenti
resueltas¦resolved¦gelöst¦résolus¦risolte
Pendientes¦Pending¦Ausstehend¦En attente¦In sospeso
Abiertas¦Open¦Offen¦Ouverts¦Aperte
Resueltas¦Resolved¦Gelöst¦Résolus¦Risolte
No hay incidencias.¦There are no issues.¦Keine Anfragen.¦Aucun incident.¦Nessuna segnalazione.
Mensajes por ciudad¦Messages by city¦Nachrichten nach Stadt¦Messages par ville¦Messaggi per città
Ver más¦See more¦Mehr ansehen¦Voir plus¦Vedi di più
@Cerrar aviso¦Close notice¦Hinweis schließen¦Fermer l'avis¦Chiudi avviso
Avisos que aparecen arriba de la web o de los paneles en una ciudad: obras en el puerto, cambios de horario, fiestas, ofertas de temporada… Cada persona puede cerrarlos.¦Notices shown at the top of the website or panels in a city: port works, schedule changes, festivals, seasonal offers… Anyone can close them.¦Hinweise oben auf der Website oder in den Bereichen einer Stadt: Hafenarbeiten, Fahrplanänderungen, Feste, Saisonangebote… Jeder kann sie schließen.¦Avis affichés en haut du site ou des espaces dans une ville : travaux au port, changements d'horaires, fêtes, offres de saison… Chacun peut les fermer.¦Avvisi in cima al sito o ai pannelli in una città: lavori al porto, cambi di orario, feste, offerte di stagione… Ognuno può chiuderli.
Aviso¦Notice¦Hinweis¦Avis¦Avviso
Ciudad¦City¦Stadt¦Ville¦Città
Para¦For¦Für¦Pour¦Per
Importante¦Important¦Wichtig¦Important¦Importante
Información¦Information¦Information¦Information¦Informazione
Programado¦Scheduled¦Geplant¦Programmé¦Programmato
Terminado¦Ended¦Beendet¦Terminé¦Terminato
Visible¦Visible¦Sichtbar¦Visible¦Visibile
Terminar ahora¦End now¦Jetzt beenden¦Terminer maintenant¦Termina ora
Todavía no hay mensajes.¦There are no messages yet.¦Noch keine Nachrichten.¦Aucun message pour l'instant.¦Ancora nessun messaggio.
Nuevo mensaje¦New message¦Neue Nachricht¦Nouveau message¦Nuovo messaggio
Enlace (opcional)¦Link (optional)¦Link (optional)¦Lien (facultatif)¦Link (facoltativo)
@#/eventos o https://…¦#/eventos or https://…¦#/eventos oder https://…¦#/eventos ou https://…¦#/eventos o https://…
Hasta (opcional)¦Until (optional)¦Bis (optional)¦Jusqu'au (facultatif)¦Fino al (facoltativo)
Título (español)¦Title (Spanish)¦Titel (Spanisch)¦Titre (espagnol)¦Titolo (spagnolo)
Título (inglés)¦Title (English)¦Titel (Englisch)¦Titre (anglais)¦Titolo (inglese)
Texto (español)¦Text (Spanish)¦Text (Spanisch)¦Texte (espagnol)¦Testo (spagnolo)
Texto (inglés)¦Text (English)¦Text (Englisch)¦Texte (anglais)¦Testo (inglese)
Publicar mensaje¦Publish message¦Nachricht veröffentlichen¦Publier le message¦Pubblica messaggio
Mensaje publicado¦Message published¦Nachricht veröffentlicht¦Message publié¦Messaggio pubblicato
(no activa)¦(not active)¦(nicht aktiv)¦(inactive)¦(non attiva)
Instalar app¦Install app¦App installieren¦Installer l'app¦Installa app
App instalada¦App installed¦App installiert¦App installée¦App installata
Instala V Concierge en tu iPhone: pulsa Compartir y después «Añadir a pantalla de inicio».¦Install V Concierge on your iPhone: tap Share and then "Add to Home Screen".¦Installieren Sie V Concierge auf Ihrem iPhone: Tippen Sie auf Teilen und dann auf „Zum Home-Bildschirm“.¦Installez V Concierge sur votre iPhone : touchez Partager puis « Sur l'écran d'accueil ».¦Installa V Concierge sull'iPhone: tocca Condividi e poi «Aggiungi alla schermata Home».
Entradas guardadas¦Saved tickets¦Gespeicherte Tickets¦Billets enregistrés¦Biglietti salvati
entradas guardadas¦saved tickets¦gespeicherte Tickets¦billets enregistrés¦biglietti salvati
Tus entradas pagadas se guardan en este dispositivo para verlas sin conexión:¦Your paid tickets are saved on this device so you can see them offline:¦Ihre bezahlten Tickets werden auf diesem Gerät gespeichert, damit Sie sie offline sehen:¦Vos billets payés sont enregistrés sur cet appareil pour les voir hors connexion :¦I tuoi biglietti pagati sono salvati su questo dispositivo per vederli offline:
Estas entradas están guardadas en este dispositivo y se ven aunque no tengas conexión. Para ver cambios recientes (nombres, devoluciones), abre «Mis entradas» con conexión.¦These tickets are saved on this device and can be seen even offline. To see recent changes (names, refunds), open "My tickets" with a connection.¦Diese Tickets sind auf diesem Gerät gespeichert und auch offline sichtbar. Für aktuelle Änderungen (Namen, Erstattungen) öffnen Sie „Meine Tickets“ mit Verbindung.¦Ces billets sont enregistrés sur cet appareil et visibles même hors connexion. Pour les changements récents (noms, remboursements), ouvrez « Mes billets » avec une connexion.¦Questi biglietti sono salvati su questo dispositivo e si vedono anche offline. Per i cambi recenti (nomi, rimborsi) apri «I miei biglietti» con connessione.
No hay entradas guardadas en este dispositivo. Abre un pedido pagado con conexión y quedará guardado.¦There are no tickets saved on this device. Open a paid order while online and it will be saved.¦Auf diesem Gerät sind keine Tickets gespeichert. Öffnen Sie online eine bezahlte Bestellung, dann wird sie gespeichert.¦Aucun billet enregistré sur cet appareil. Ouvrez une commande payée avec une connexion et elle sera enregistrée.¦Nessun biglietto salvato su questo dispositivo. Apri un ordine pagato con connessione e verrà salvato.
Sin conexión.¦Offline.¦Offline.¦Hors connexion.¦Offline.
Puedes ver tus entradas guardadas.¦You can see your saved tickets.¦Sie können Ihre gespeicherten Tickets ansehen.¦Vous pouvez voir vos billets enregistrés.¦Puoi vedere i biglietti salvati.
Ver entradas¦See tickets¦Tickets ansehen¦Voir les billets¦Vedi biglietti
Ver mis entradas guardadas¦See my saved tickets¦Meine gespeicherten Tickets ansehen¦Voir mes billets enregistrés¦Vedi i miei biglietti salvati
Cifras¦Figures¦Kennzahlen¦Chiffres¦Cifre
Últimos 30 días¦Last 30 days¦Letzte 30 Tage¦30 derniers jours¦Ultimi 30 giorni
Últimos 90 días¦Last 90 days¦Letzte 90 Tage¦90 derniers jours¦Ultimi 90 giorni
Este año¦This year¦Dieses Jahr¦Cette année¦Quest'anno
Últimos 12 meses¦Last 12 months¦Letzte 12 Monate¦12 derniers mois¦Ultimi 12 mesi
vendido¦sold¦verkauft¦vendu¦venduto
sin datos del periodo anterior¦no data for the previous period¦keine Daten für den Vorzeitraum¦pas de données pour la période précédente¦nessun dato per il periodo precedente
frente al periodo anterior¦vs the previous period¦gegenüber dem Vorzeitraum¦par rapport à la période précédente¦rispetto al periodo precedente
reservas pedidas que se pagan¦requested bookings that get paid¦angefragte Buchungen, die bezahlt werden¦réservations demandées qui sont payées¦prenotazioni richieste che vengono pagate
reservas canceladas¦cancelled bookings¦stornierte Buchungen¦réservations annulées¦prenotazioni annullate
Ventas por mes¦Sales by month¦Verkäufe pro Monat¦Ventes par mois¦Vendite per mese
Ventas por día¦Sales by day¦Verkäufe pro Tag¦Ventes par jour¦Vendite per giorno
@Ventas por mes¦Sales by month¦Verkäufe pro Monat¦Ventes par mois¦Vendite per mese
@Ventas por día¦Sales by day¦Verkäufe pro Tag¦Ventes par jour¦Vendite per giorno
Ver como tabla¦View as table¦Als Tabelle anzeigen¦Voir en tableau¦Vedi come tabella
Día¦Day¦Tag¦Jour¦Giorno
Por categoría¦By category¦Nach Kategorie¦Par catégorie¦Per categoria
De dónde vienen las ventas¦Where sales come from¦Woher die Verkäufe kommen¦D'où viennent les ventes¦Da dove arrivano le vendite
Directa¦Direct¦Direkt¦Directe¦Diretta
Con código promocional¦With promo code¦Mit Gutscheincode¦Avec code promo¦Con codice promozionale
Mejores proveedores¦Top providers¦Top-Anbieter¦Meilleurs prestataires¦Migliori fornitori
Mejores clientes¦Top clients¦Top-Kunden¦Meilleurs clients¦Migliori clienti
Compras¦Purchases¦Käufe¦Achats¦Acquisti
Gastado¦Spent¦Ausgegeben¦Dépensé¦Speso
Sin datos en este periodo.¦No data for this period.¦Keine Daten in diesem Zeitraum.¦Aucune donnée sur cette période.¦Nessun dato in questo periodo.
otros¦other¦sonstige¦autres¦altri
Comercial¦Sales¦Vertrieb¦Commercial¦Commerciale
Departamento comercial¦Sales department¦Vertriebsabteilung¦Service commercial¦Ufficio commerciale
@Departamento comercial¦Sales department¦Vertriebsabteilung¦Service commercial¦Ufficio commerciale
Dirección comercial¦Head of sales¦Vertriebsleitung¦Direction commerciale¦Direzione commerciale
Esta zona es solo para el equipo comercial de V Concierge.¦This area is only for the V Concierge sales team.¦Dieser Bereich ist nur für das Vertriebsteam von V Concierge.¦Cet espace est réservé à l'équipe commerciale de V Concierge.¦Quest'area è riservata al team commerciale di V Concierge.
Solo la plataforma puede abrir el panel de una empresa.¦Only the platform can open a company's panel.¦Nur die Plattform kann das Panel eines Unternehmens öffnen.¦Seule la plateforme peut ouvrir le panneau d'une entreprise.¦Solo la piattaforma può aprire il pannello di un'azienda.
Oportunidades¦Opportunities¦Verkaufschancen¦Opportunités¦Opportunità
Cuentas¦Accounts¦Konten¦Comptes¦Account
Accesos a paneles¦Panel access¦Panel-Zugänge¦Accès aux panneaux¦Accessi ai pannelli
Agenda¦Agenda¦Agenda¦Agenda¦Agenda
Equipo comercial¦Sales team¦Vertriebsteam¦Équipe commerciale¦Team commerciale
facturación del mes¦revenue this month¦Umsatz des Monats¦chiffre d'affaires du mois¦fatturato del mese
oportunidades abiertas¦open opportunities¦offene Verkaufschancen¦opportunités ouvertes¦opportunità aperte
altas a 90 días¦new accounts in 90 days¦Neukunden in 90 Tagen¦nouveaux comptes sur 90 jours¦nuovi account in 90 giorni
tareas vencidas¦overdue tasks¦überfällige Aufgaben¦tâches en retard¦attività scadute
Avance de cada comercial¦Progress by sales rep¦Fortschritt je Vertriebsmitarbeiter¦Avancement de chaque commercial¦Avanzamento di ogni commerciale
La marca indica el ritmo esperado según el día del mes.¦The marker shows the expected pace for this day of the month.¦Die Markierung zeigt das erwartete Tempo für diesen Tag des Monats.¦Le repère indique le rythme attendu selon le jour du mois.¦Il segno indica il ritmo previsto in base al giorno del mese.
@Ritmo esperado a día de hoy¦Expected pace as of today¦Erwartetes Tempo bis heute¦Rythme attendu à ce jour¦Ritmo previsto a oggi
Embudo de oportunidades¦Opportunity funnel¦Verkaufstrichter¦Entonnoir des opportunités¦Imbuto delle opportunità
Mejores cuentas (12 meses)¦Top accounts (12 months)¦Top-Konten (12 Monate)¦Meilleurs comptes (12 mois)¦Migliori account (12 mesi)
Todavía no hay ventas.¦No sales yet.¦Noch keine Verkäufe.¦Pas encore de ventes.¦Ancora nessuna vendita.
No hay alertas.¦No alerts.¦Keine Hinweise.¦Aucune alerte.¦Nessun avviso.
El contrato vence el¦The contract ends on¦Der Vertrag endet am¦Le contrat se termine le¦Il contratto scade il
Contrato caducado¦Contract expired¦Vertrag abgelaufen¦Contrat expiré¦Contratto scaduto
Contrato enviado sin firmar¦Contract sent, not signed¦Vertrag gesendet, nicht unterschrieben¦Contrat envoyé non signé¦Contratto inviato non firmato
pasos hechos:¦steps done:¦erledigte Schritte:¦étapes faites :¦passi completati:
última reserva:¦last booking:¦letzte Buchung:¦dernière réservation :¦ultima prenotazione:
Crear tarea¦Create task¦Aufgabe erstellen¦Créer une tâche¦Crea attività
Cuentas activas que nunca han reservado:¦Active accounts that have never booked:¦Aktive Konten ohne jede Buchung:¦Comptes actifs n'ayant jamais réservé :¦Account attivi che non hanno mai prenotato:
Sin contrato en vigor:¦No contract in force:¦Ohne gültigen Vertrag:¦Sans contrat en vigueur :¦Senza contratto in vigore:
Ver cuentas¦See accounts¦Konten ansehen¦Voir les comptes¦Vedi account
Actividad reciente¦Recent activity¦Letzte Aktivitäten¦Activité récente¦Attività recente
Tarea creada para mañana¦Task created for tomorrow¦Aufgabe für morgen erstellt¦Tâche créée pour demain¦Attività creata per domani
Prospecto¦Prospect¦Interessent¦Prospect¦Potenziale
Contactado¦Contacted¦Kontaktiert¦Contacté¦Contattato
Reunión¦Meeting¦Termin¦Rendez-vous¦Riunione
Negociación¦Negotiation¦Verhandlung¦Négociation¦Trattativa
Ganado¦Won¦Gewonnen¦Gagnée¦Vinta
Perdido¦Lost¦Verloren¦Perdue¦Persa
Crece¦Growing¦Wächst¦En croissance¦In crescita
Estable¦Stable¦Stabil¦Stable¦Stabile
En riesgo¦At risk¦Gefährdet¦À risque¦A rischio
Sin actividad¦Inactive¦Inaktiv¦Inactif¦Inattivo
nueva¦new¦neu¦nouveau¦nuovo
En alta¦Onboarding¦In Aufnahme¦En intégration¦In attivazione
Sin contrato¦No contract¦Kein Vertrag¦Sans contrat¦Senza contratto
Enviado sin firmar¦Sent, not signed¦Gesendet, nicht unterschrieben¦Envoyé non signé¦Inviato non firmato
Firmado¦Signed¦Unterschrieben¦Signé¦Firmato
Caducado¦Expired¦Abgelaufen¦Expiré¦Scaduto
Referido¦Referral¦Empfehlung¦Recommandation¦Segnalazione
Feria¦Trade fair¦Messe¦Salon¦Fiera
Llamada en frío¦Cold call¦Kaltakquise¦Appel à froid¦Chiamata a freddo
Cliente o proveedor existente¦Existing client or provider¦Bestehender Kunde oder Anbieter¦Client ou prestataire existant¦Cliente o fornitore esistente
Hotel¦Hotel¦Hotel¦Hôtel¦Hotel
Agencia de viajes¦Travel agency¦Reisebüro¦Agence de voyages¦Agenzia di viaggi
Gestor de villas¦Villa manager¦Villenverwaltung¦Gestionnaire de villas¦Gestore di ville
Llamada¦Call¦Anruf¦Appel¦Chiamata
Visita¦Visit¦Besuch¦Visite¦Visita
Nota¦Note¦Notiz¦Note¦Nota
Tarea¦Task¦Aufgabe¦Tâche¦Attività
Sistema¦System¦System¦Système¦Sistema
Empresa cliente¦Client company¦Firmenkunde¦Entreprise cliente¦Azienda cliente
Editar catálogo¦Edit catalogue¦Katalog bearbeiten¦Modifier le catalogue¦Modifica catalogo
Ver clientes¦See clients¦Kunden ansehen¦Voir les clients¦Vedi clienti
Publicar eventos¦Publish events¦Events veröffentlichen¦Publier des événements¦Pubblica eventi
Ver contratos¦See contracts¦Verträge ansehen¦Voir les contrats¦Vedi contratti
Ver facturación¦See billing¦Abrechnung ansehen¦Voir la facturation¦Vedi fatturazione
Crear clientes y reservar para ellos¦Create clients and book for them¦Kunden anlegen und für sie buchen¦Créer des clients et réserver pour eux¦Creare clienti e prenotare per loro
Ver reservas¦See bookings¦Buchungen ansehen¦Voir les réservations¦Vedi prenotazioni
Datos fiscales y de facturación¦Tax and billing details¦Steuer- und Rechnungsdaten¦Données fiscales et de facturation¦Dati fiscali e di fatturazione
Contrato firmado¦Contract signed¦Vertrag unterschrieben¦Contrat signé¦Contratto firmato
Cuenta de cobro verificada (KYC)¦Payout account verified (KYC)¦Auszahlungskonto verifiziert (KYC)¦Compte d'encaissement vérifié (KYC)¦Conto di incasso verificato (KYC)
Catálogo subido¦Catalogue uploaded¦Katalog hochgeladen¦Catalogue en ligne¦Catalogo caricato
Usuarios en el panel¦Panel users¦Panel-Nutzer¦Utilisateurs du panneau¦Utenti nel pannello
Formación hecha¦Training done¦Schulung erledigt¦Formation faite¦Formazione fatta
Sin asignar¦Unassigned¦Nicht zugewiesen¦Non attribué¦Non assegnato
Ver cuenta¦See account¦Konto ansehen¦Voir le compte¦Vedi account
Nueva oportunidad¦New opportunity¦Neue Verkaufschance¦Nouvelle opportunité¦Nuova opportunità
Ganadas y perdidas de los últimos 90 días. Usa ‹ › para cambiar de etapa; para darla por perdida, ábrela e indica el motivo.¦Won and lost in the last 90 days. Use ‹ › to change stage; to mark it lost, open it and give the reason.¦Gewonnen und verloren in den letzten 90 Tagen. Mit ‹ › die Phase wechseln; um sie als verloren zu markieren, öffnen und den Grund angeben.¦Gagnées et perdues sur les 90 derniers jours. Utilisez ‹ › pour changer d'étape ; pour la marquer perdue, ouvrez-la et indiquez le motif.¦Vinte e perse negli ultimi 90 giorni. Usa ‹ › per cambiare fase; per segnarla come persa, aprila e indica il motivo.
Fecha de la tarea¦Task date¦Datum der Aufgabe¦Date de la tâche¦Data dell'attività
Qué ha pasado o qué hay que hacer¦What happened or what needs doing¦Was passiert ist oder was zu tun ist¦Ce qui s'est passé ou ce qu'il faut faire¦Cosa è successo o cosa bisogna fare
Registrar¦Log¦Erfassen¦Enregistrer¦Registra
Tarea creada¦Task created¦Aufgabe erstellt¦Tâche créée¦Attività creata
Actividad registrada¦Activity logged¦Aktivität erfasst¦Activité enregistrée¦Attività registrata
Hecha¦Done¦Erledigt¦Faite¦Fatta
Vence:¦Due:¦Fällig:¦Échéance :¦Scadenza:
Oportunidad no encontrada.¦Opportunity not found.¦Verkaufschance nicht gefunden.¦Opportunité introuvable.¦Opportunità non trovata.
← Oportunidades¦← Opportunities¦← Verkaufschancen¦← Opportunités¦← Opportunità
Dada de alta.¦Onboarded.¦Aufgenommen.¦Intégrée.¦Attivata.
Ver la cuenta¦See the account¦Konto ansehen¦Voir le compte¦Vedi l'account
Dar de alta¦Onboard¦Aufnehmen¦Intégrer¦Attiva
Crea la empresa proveedora en estado «En alta», su cuenta con el mismo comercial, un contrato en borrador con la comisión de su categoría y la invitación al administrador de su panel.¦Creates the provider company as "Onboarding", its account with the same sales rep, a draft contract with its category's commission and the invitation to its panel administrator.¦Legt das Anbieterunternehmen im Status „In Aufnahme“ an, sein Konto mit demselben Vertriebsmitarbeiter, einen Vertragsentwurf mit der Provision seiner Kategorie und die Einladung an den Administrator seines Panels.¦Crée l'entreprise prestataire au statut « En intégration », son compte avec le même commercial, un contrat brouillon avec la commission de sa catégorie et l'invitation à l'administrateur de son panneau.¦Crea l'azienda fornitrice nello stato «In attivazione», il suo account con lo stesso commerciale, una bozza di contratto con la commissione della sua categoria e l'invito all'amministratore del suo pannello.
Crea la empresa cliente en estado «En alta», su cuenta con el mismo comercial, un contrato en borrador con una comisión del 12 % para el colaborador y la invitación al administrador de su panel.¦Creates the client company as "Onboarding", its account with the same sales rep, a draft contract with a 12% partner commission and the invitation to its panel administrator.¦Legt den Firmenkunden im Status „In Aufnahme“ an, sein Konto mit demselben Vertriebsmitarbeiter, einen Vertragsentwurf mit 12 % Partnerprovision und die Einladung an den Administrator seines Panels.¦Crée l'entreprise cliente au statut « En intégration », son compte avec le même commercial, un contrat brouillon avec une commission de 12 % pour le partenaire et l'invitation à l'administrateur de son panneau.¦Crea l'azienda cliente nello stato «In attivazione», il suo account con lo stesso commerciale, una bozza di contratto con una commissione del 12 % per il partner e l'invito all'amministratore del suo pannello.
Crea la empresa cliente en estado «En alta», su cuenta con el mismo comercial, un contrato en borrador con una comisión del 10 % para el colaborador y la invitación al administrador de su panel.¦Creates the client company as "Onboarding", its account with the same sales rep, a draft contract with a 10% partner commission and the invitation to its panel administrator.¦Legt den Firmenkunden im Status „In Aufnahme“ an, sein Konto mit demselben Vertriebsmitarbeiter, einen Vertragsentwurf mit 10 % Partnerprovision und die Einladung an den Administrator seines Panels.¦Crée l'entreprise cliente au statut « En intégration », son compte avec le même commercial, un contrat brouillon avec une commission de 10 % pour le partenaire et l'invitation à l'administrateur de son panneau.¦Crea l'azienda cliente nello stato «In attivazione», il suo account con lo stesso commerciale, una bozza di contratto con una commissione del 10 % per il partner e l'invito all'amministratore del suo pannello.
Crea la empresa cliente en estado «En alta», su cuenta con el mismo comercial, un contrato en borrador con un descuento del 5 % para sus clientes y la invitación al administrador de su panel.¦Creates the client company as "Onboarding", its account with the same sales rep, a draft contract with a 5% discount for its clients and the invitation to its panel administrator.¦Legt den Firmenkunden im Status „In Aufnahme“ an, sein Konto mit demselben Vertriebsmitarbeiter, einen Vertragsentwurf mit 5 % Rabatt für seine Kunden und die Einladung an den Administrator seines Panels.¦Crée l'entreprise cliente au statut « En intégration », son compte avec le même commercial, un contrat brouillon avec une remise de 5 % pour ses clients et l'invitation à l'administrateur de son panneau.¦Crea l'azienda cliente nello stato «In attivazione», il suo account con lo stesso commerciale, una bozza di contratto con uno sconto del 5 % per i suoi clienti e l'invito all'amministratore del suo pannello.
Email del administrador de su panel¦Panel administrator's email¦E-Mail des Panel-Administrators¦E-mail de l'administrateur du panneau¦Email dell'amministratore del pannello
Tipo de empresa¦Company type¦Unternehmensart¦Type d'entreprise¦Tipo di azienda
Facturación anual estimada (€)¦Estimated annual revenue (€)¦Geschätzter Jahresumsatz (€)¦Chiffre d'affaires annuel estimé (€)¦Fatturato annuo stimato (€)
Persona de contacto¦Contact person¦Ansprechpartner¦Personne de contact¦Persona di contatto
Origen¦Source¦Herkunft¦Origine¦Origine
Seguimiento¦Follow-up¦Nachverfolgung¦Suivi¦Seguito
Etapa¦Stage¦Phase¦Étape¦Fase
Probabilidad (%)¦Probability (%)¦Wahrscheinlichkeit (%)¦Probabilité (%)¦Probabilità (%)
Comercial:¦Sales rep:¦Vertrieb:¦Commercial :¦Commerciale:
Motivo de pérdida¦Reason for loss¦Verlustgrund¦Motif de la perte¦Motivo della perdita
Próxima acción¦Next action¦Nächster Schritt¦Prochaine action¦Prossima azione
@Llamar para cerrar la reunión¦Call to set up the meeting¦Anrufen, um den Termin zu vereinbaren¦Appeler pour fixer le rendez-vous¦Chiamare per fissare la riunione
Fecha de la próxima acción¦Next action date¦Datum des nächsten Schritts¦Date de la prochaine action¦Data della prossima azione
Crear oportunidad¦Create opportunity¦Verkaufschance anlegen¦Créer l'opportunité¦Crea opportunità
Guardado¦Saved¦Gespeichert¦Enregistré¦Salvato
Indica el motivo de pérdida¦Give the reason for the loss¦Gib den Verlustgrund an¦Indiquez le motif de la perte¦Indica il motivo della perdita
Oportunidad creada¦Opportunity created¦Verkaufschance angelegt¦Opportunité créée¦Opportunità creata
Alta creada¦Onboarding created¦Aufnahme angelegt¦Intégration créée¦Attivazione creata
Salud¦Health¦Zustand¦Santé¦Stato di salute
Salud: crece si factura más de un 10 % que el trimestre anterior; en riesgo si cae más de un 30 % o lleva más de 35 días sin reservas; sin actividad, más de 60 días.¦Health: growing if revenue is over 10% above the previous quarter; at risk if it drops over 30% or has had no bookings for over 35 days; inactive after 60 days.¦Zustand: wächst bei über 10 % mehr Umsatz als im Vorquartal; gefährdet bei über 30 % Rückgang oder mehr als 35 Tagen ohne Buchung; inaktiv nach 60 Tagen.¦Santé : en croissance si le CA dépasse de plus de 10 % le trimestre précédent ; à risque s'il baisse de plus de 30 % ou après plus de 35 jours sans réservation ; inactif au-delà de 60 jours.¦Stato: in crescita se fattura oltre il 10 % in più del trimestre precedente; a rischio se cala oltre il 30 % o non ha prenotazioni da più di 35 giorni; inattivo oltre i 60 giorni.
Comisión 12 meses¦Commission 12 months¦Provision 12 Monate¦Commission 12 mois¦Commissione 12 mesi
Contrato¦Contract¦Vertrag¦Contrat¦Contratto
Usuarios¦Users¦Nutzer¦Utilisateurs¦Utenti
Nunca¦Never¦Nie¦Jamais¦Mai
No hay cuentas con estos filtros.¦No accounts match these filters.¦Keine Konten mit diesen Filtern.¦Aucun compte avec ces filtres.¦Nessun account con questi filtri.
Cuenta¦Account¦Konto¦Compte¦Account
Nivel¦Tier¦Stufe¦Niveau¦Livello
90 días anteriores¦Previous 90 days¦Vorherige 90 Tage¦90 jours précédents¦90 giorni precedenti
12 meses¦12 months¦12 Monate¦12 mois¦12 mesi
← Cuentas¦← Accounts¦← Konten¦← Comptes¦← Account
Cuenta no encontrada o no es una de tus cuentas.¦Account not found or not one of your accounts.¦Konto nicht gefunden oder nicht deines.¦Compte introuvable ou ne faisant pas partie de vos comptes.¦Account non trovato o non è uno dei tuoi.
Comercial asignado¦Assigned sales rep¦Zuständiger Vertrieb¦Commercial attribué¦Commerciale assegnato
Comercial asignado:¦Assigned sales rep:¦Zuständiger Vertrieb:¦Commercial attribué :¦Commerciale assegnato:
Abrir su panel¦Open their panel¦Ihr Panel öffnen¦Ouvrir son panneau¦Apri il suo pannello
Datos y contratos¦Details and contracts¦Daten und Verträge¦Données et contrats¦Dati e contratti
Reactivar¦Reactivate¦Reaktivieren¦Réactiver¦Riattiva
Motivo de la suspensión¦Reason for suspension¦Grund der Sperrung¦Motif de la suspension¦Motivo della sospensione
Suspender la cuenta¦Suspend account¦Konto sperren¦Suspendre le compte¦Sospendi l'account
Sus servicios dejan de verse en la web. Su panel muestra el aviso.¦Their services stop showing on the website. Their panel shows the notice.¦Seine Leistungen werden nicht mehr auf der Website angezeigt. Sein Panel zeigt den Hinweis.¦Ses services ne s'affichent plus sur le site. Son panneau affiche l'avis.¦I suoi servizi non si vedono più sul sito. Il suo pannello mostra l'avviso.
No podrá dar de alta clientes ni reservar en su nombre. Su panel muestra el aviso.¦They won't be able to add clients or book on their behalf. Their panel shows the notice.¦Es kann keine Kunden anlegen und nicht in deren Namen buchen. Sein Panel zeigt den Hinweis.¦Elle ne pourra ni créer de clients ni réserver en leur nom. Son panneau affiche l'avis.¦Non potrà creare clienti né prenotare a loro nome. Il suo pannello mostra l'avviso.
últimos 90 días¦last 90 days¦letzte 90 Tage¦90 derniers jours¦ultimi 90 giorni
facturación 12 meses¦revenue 12 months¦Umsatz 12 Monate¦CA 12 mois¦fatturato 12 mesi
comisión 12 meses¦commission 12 months¦Provision 12 Monate¦commission 12 mois¦commissione 12 mesi
reservas 12 meses¦bookings 12 months¦Buchungen 12 Monate¦réservations 12 mois¦prenotazioni 12 mesi
última: nunca¦last: never¦letzte: nie¦dernière : jamais¦ultima: mai
Facturación de los últimos 6 meses¦Revenue in the last 6 months¦Umsatz der letzten 6 Monate¦CA des 6 derniers mois¦Fatturato degli ultimi 6 mesi
@Facturación de los últimos 6 meses¦Revenue in the last 6 months¦Umsatz der letzten 6 Monate¦CA des 6 derniers mois¦Fatturato degli ultimi 6 mesi
Sin ventas en los últimos 6 meses.¦No sales in the last 6 months.¦Keine Verkäufe in den letzten 6 Monaten.¦Aucune vente sur les 6 derniers mois.¦Nessuna vendita negli ultimi 6 mesi.
Proceso de alta¦Onboarding¦Aufnahmeprozess¦Processus d'intégration¦Processo di attivazione
hecho¦done¦erledigt¦fait¦fatto
pendiente¦pending¦ausstehend¦en attente¦in sospeso
Los datos fiscales los completa la empresa en su panel (o la oficina en modo oficina); el contrato lo firma la empresa en su panel con firma electrónica en cuanto lo marcas como enviado; el catálogo cuenta en cuanto suben un servicio.¦The company fills in its tax details in its panel (or the office in office mode); the company signs the contract electronically in its panel once you mark it as sent; the catalogue counts as soon as they upload a service.¦Die Steuerdaten trägt das Unternehmen in seinem Panel ein (oder das Büro im Büromodus); das Unternehmen unterschreibt den Vertrag elektronisch in seinem Panel, sobald du ihn als gesendet markierst; der Katalog zählt, sobald ein Service hochgeladen ist.¦L'entreprise renseigne ses données fiscales dans son panneau (ou le bureau en mode bureau) ; l'entreprise signe le contrat électroniquement dans son panneau dès que vous le marquez comme envoyé ; le catalogue compte dès qu'un service est publié.¦I dati fiscali li compila l'azienda nel suo pannello (o l'ufficio in modalità ufficio); l'azienda firma il contratto elettronicamente nel suo pannello appena lo segni come inviato; il catalogo conta appena caricano un servizio.
Los datos fiscales los completa la empresa en su panel (o la oficina en modo oficina); el contrato lo firma la empresa en su panel con firma electrónica en cuanto lo marcas como enviado.¦The company fills in its tax details in its panel (or the office in office mode); the company signs the contract electronically in its panel once you mark it as sent.¦Die Steuerdaten trägt das Unternehmen in seinem Panel ein (oder das Büro im Büromodus); das Unternehmen unterschreibt den Vertrag elektronisch in seinem Panel, sobald du ihn als gesendet markierst.¦L'entreprise renseigne ses données fiscales dans son panneau (ou le bureau en mode bureau) ; l'entreprise signe le contrat électroniquement dans son panneau dès que vous le marquez comme envoyé.¦I dati fiscali li compila l'azienda nel suo pannello (o l'ufficio in modalità ufficio); l'azienda firma il contratto elettronicamente nel suo pannello appena lo segni come inviato.
Completar alta y activar la cuenta¦Complete onboarding and activate the account¦Aufnahme abschließen und Konto aktivieren¦Terminer l'intégration et activer le compte¦Completa l'attivazione e attiva l'account
Contratos¦Contracts¦Verträge¦Contrats¦Contratti
Vigencia¦Term¦Laufzeit¦Validité¦Validità
Enviado¦Sent¦Gesendet¦Envoyé¦Inviato
Marcar enviado¦Mark as sent¦Als gesendet markieren¦Marquer envoyé¦Segna inviato
Marcar firmado¦Mark as signed¦Als unterschrieben markieren¦Marquer signé¦Segna firmato
Sin contratos.¦No contracts.¦Keine Verträge.¦Aucun contrat.¦Nessun contratto.
Nuevo contrato¦New contract¦Neuer Vertrag¦Nouveau contrat¦Nuovo contratto
Comisión de V Concierge (%)¦V Concierge commission (%)¦Provision von V Concierge (%)¦Commission de V Concierge (%)¦Commissione di V Concierge (%)
Descuento para sus clientes (%)¦Discount for their clients (%)¦Rabatt für seine Kunden (%)¦Remise pour ses clients (%)¦Sconto per i suoi clienti (%)
Comisión para la empresa (%)¦Commission for the company (%)¦Provision für das Unternehmen (%)¦Commission pour l'entreprise (%)¦Commissione per l'azienda (%)
Descuento para sus clientes¦Discount for their clients¦Rabatt für seine Kunden¦Remise pour ses clients¦Sconto per i suoi clienti
Comisión para la empresa¦Commission for the company¦Provision für das Unternehmen¦Commission pour l'entreprise¦Commissione per l'azienda
Al marcarlo firmado, sus condiciones se aplican a la cuenta y el contrato firmado anterior queda cancelado.¦Once marked signed, its terms apply to the account and the previous signed contract is cancelled.¦Sobald er als unterschrieben markiert ist, gelten seine Konditionen für das Konto und der vorherige Vertrag wird storniert.¦Une fois marqué signé, ses conditions s'appliquent au compte et le contrat signé précédent est annulé.¦Una volta segnato come firmato, le sue condizioni si applicano all'account e il contratto firmato precedente viene annullato.
Crear contrato¦Create contract¦Vertrag anlegen¦Créer le contrat¦Crea contratto
Panel de la empresa¦Company panel¦Panel des Unternehmens¦Panneau de l'entreprise¦Pannello dell'azienda
Último acceso¦Last sign-in¦Letzte Anmeldung¦Dernière connexion¦Ultimo accesso
Invitación pendiente¦Invitation pending¦Einladung ausstehend¦Invitation en attente¦Invito in sospeso
Anular¦Revoke¦Widerrufen¦Annuler¦Annulla
Quitar acceso¦Remove access¦Zugang entziehen¦Retirer l'accès¦Togli accesso
Nadie tiene acceso todavía.¦Nobody has access yet.¦Noch hat niemand Zugang.¦Personne n'a encore accès.¦Nessuno ha ancora accesso.
Dar acceso¦Give access¦Zugang geben¦Donner accès¦Dai accesso
Si la persona aún no tiene cuenta, queda invitada: al registrarse con ese email entra directamente en este panel. Comparte con ella el enlace de registro.¦If the person has no account yet, they are invited: when they sign up with that email they go straight into this panel. Share the sign-up link with them.¦Hat die Person noch kein Konto, ist sie eingeladen: Registriert sie sich mit dieser E-Mail, kommt sie direkt in dieses Panel. Teile ihr den Registrierungslink.¦Si la personne n'a pas encore de compte, elle est invitée : en s'inscrivant avec cet e-mail, elle accède directement à ce panneau. Partagez-lui le lien d'inscription.¦Se la persona non ha ancora un account, resta invitata: registrandosi con quell'email entra direttamente in questo pannello. Condividi con lei il link di registrazione.
Secciones del panel¦Panel sections¦Panel-Bereiche¦Sections du panneau¦Sezioni del pannello
Las secciones desactivadas desaparecen de su panel.¦Disabled sections disappear from their panel.¦Deaktivierte Bereiche verschwinden aus ihrem Panel.¦Les sections désactivées disparaissent de son panneau.¦Le sezioni disattivate scompaiono dal suo pannello.
Datos fiscales y de contacto¦Tax and contact details¦Steuer- und Kontaktdaten¦Données fiscales et de contact¦Dati fiscali e di contatto
Cobros¦Payments¦Zahlungen¦Encaissements¦Incassi
Stripe conectado¦Stripe connected¦Stripe verbunden¦Stripe connecté¦Stripe collegato
Pendiente de conectar¦Not connected yet¦Noch nicht verbunden¦Pas encore connecté¦Da collegare
Actividad¦Activity¦Aktivität¦Activité¦Attività
Cuenta reactivada¦Account reactivated¦Konto reaktiviert¦Compte réactivé¦Account riattivato
Cuenta suspendida¦Account suspended¦Konto gesperrt¦Compte suspendu¦Account sospeso
Alta completada: la cuenta ya está activa¦Onboarding complete: the account is now active¦Aufnahme abgeschlossen: das Konto ist jetzt aktiv¦Intégration terminée : le compte est actif¦Attivazione completata: l'account è attivo
Contrato enviado¦Contract sent¦Vertrag gesendet¦Contrat envoyé¦Contratto inviato
Contrato firmado: condiciones aplicadas¦Contract signed: terms applied¦Vertrag unterschrieben: Konditionen übernommen¦Contrat signé : conditions appliquées¦Contratto firmato: condizioni applicate
Contrato cancelado¦Contract cancelled¦Vertrag storniert¦Contrat annulé¦Contratto annullato
Contrato creado en borrador¦Draft contract created¦Vertragsentwurf angelegt¦Contrat brouillon créé¦Bozza di contratto creata
Acceso dado¦Access given¦Zugang gegeben¦Accès donné¦Accesso dato
Invitación guardada: al registrarse con ese email entrará en el panel¦Invitation saved: when they sign up with that email they'll enter the panel¦Einladung gespeichert: mit dieser E-Mail registriert, kommt die Person ins Panel¦Invitation enregistrée : en s'inscrivant avec cet e-mail, la personne accédera au panneau¦Invito salvato: registrandosi con quell'email entrerà nel pannello
Acceso quitado¦Access removed¦Zugang entzogen¦Accès retiré¦Accesso tolto
Invitación anulada¦Invitation revoked¦Einladung widerrufen¦Invitation annulée¦Invito annullato
Enlace de registro copiado¦Sign-up link copied¦Registrierungslink kopiert¦Lien d'inscription copié¦Link di registrazione copiato
Secciones del panel guardadas¦Panel sections saved¦Panel-Bereiche gespeichert¦Sections du panneau enregistrées¦Sezioni del pannello salvate
Usuarios, permisos y secciones de cada panel se gestionan en la ficha de la cuenta.¦Users, permissions and sections of each panel are managed on the account page.¦Nutzer, Berechtigungen und Bereiche jedes Panels werden auf der Kontoseite verwaltet.¦Les utilisateurs, autorisations et sections de chaque panneau se gèrent dans la fiche du compte.¦Utenti, permessi e sezioni di ogni pannello si gestiscono nella scheda dell'account.
Con «Abrir su panel» entras en el panel de la empresa en modo oficina y lo gestionas en su nombre; ves también las secciones ocultas.¦With "Open their panel" you enter the company's panel in office mode and manage it on their behalf; you also see hidden sections.¦Mit „Ihr Panel öffnen“ betrittst du das Panel des Unternehmens im Büromodus und verwaltest es in seinem Namen; du siehst auch die ausgeblendeten Bereiche.¦Avec « Ouvrir son panneau », vous entrez dans le panneau de l'entreprise en mode bureau et le gérez en son nom ; vous voyez aussi les sections masquées.¦Con «Apri il suo pannello» entri nel pannello dell'azienda in modalità ufficio e lo gestisci a suo nome; vedi anche le sezioni nascoste.
Secciones desactivadas¦Disabled sections¦Deaktivierte Bereiche¦Sections désactivées¦Sezioni disattivate
Ninguna¦None¦Keine¦Aucune¦Nessuna
Gestionar¦Manage¦Verwalten¦Gérer¦Gestisci
No tienes cuentas asignadas.¦You have no accounts assigned.¦Dir sind keine Konten zugewiesen.¦Aucun compte ne vous est attribué.¦Non hai account assegnati.
Vencidas¦Overdue¦Überfällig¦En retard¦Scadute
Hoy¦Today¦Heute¦Aujourd'hui¦Oggi
Próximos 7 días¦Next 7 days¦Nächste 7 Tage¦7 prochains jours¦Prossimi 7 giorni
Más adelante¦Later¦Später¦Plus tard¦Più avanti
Nada.¦Nothing.¦Nichts.¦Rien.¦Niente.
Próxima acción de la oportunidad¦Opportunity next action¦Nächster Schritt der Verkaufschance¦Prochaine action de l'opportunité¦Prossima azione dell'opportunità
Hecho¦Done¦Erledigt¦Fait¦Fatto
+1 día¦+1 day¦+1 Tag¦+1 jour¦+1 giorno
Sugerencias¦Suggestions¦Vorschläge¦Suggestions¦Suggerimenti
No hay sugerencias.¦No suggestions.¦Keine Vorschläge.¦Aucune suggestion.¦Nessun suggerimento.
Renovación del contrato¦Contract renewal¦Vertragsverlängerung¦Renouvellement du contrat¦Rinnovo del contratto
Cuenta en riesgo¦Account at risk¦Konto gefährdet¦Compte à risque¦Account a rischio
Cuenta sin actividad¦Inactive account¦Inaktives Konto¦Compte inactif¦Account inattivo
Para registrar una llamada, reunión, email, visita o WhatsApp, abre la cuenta o la oportunidad.¦To log a call, meeting, email, visit or WhatsApp, open the account or the opportunity.¦Um einen Anruf, Termin, E-Mail, Besuch oder WhatsApp zu erfassen, öffne das Konto oder die Verkaufschance.¦Pour enregistrer un appel, rendez-vous, e-mail, visite ou WhatsApp, ouvrez le compte ou l'opportunité.¦Per registrare una chiamata, riunione, email, visita o WhatsApp, apri l'account o l'opportunità.
Aplazado un día¦Postponed one day¦Um einen Tag verschoben¦Reporté d'un jour¦Rimandato di un giorno
Zona¦Area¦Gebiet¦Zone¦Zona
Objetivo mensual (€)¦Monthly target (€)¦Monatsziel (€)¦Objectif mensuel (€)¦Obiettivo mensile (€)
Incentivo (% sobre la comisión)¦Incentive (% of commission)¦Bonus (% der Provision)¦Prime (% de la commission)¦Incentivo (% sulla commissione)
Dirección comercial (ve y gestiona todo)¦Head of sales (sees and manages everything)¦Vertriebsleitung (sieht und verwaltet alles)¦Direction commerciale (voit et gère tout)¦Direzione commerciale (vede e gestisce tutto)
Incentivo provisional: el % pactado (5 % por defecto) sobre la comisión que V Concierge ingresa en el mes por las cuentas del comercial. Cada reserva cuenta para un solo comercial: el de la empresa cliente si la hizo una empresa; si no, el del proveedor.¦Provisional incentive: the agreed % (5% by default) of the commission V Concierge earns in the month from the rep's accounts. Each booking counts for one rep only: the client company's if a company made it; otherwise the provider's.¦Vorläufiger Bonus: der vereinbarte % (standardmäßig 5 %) der Provision, die V Concierge im Monat über die Konten des Mitarbeiters einnimmt. Jede Buchung zählt nur für einen Mitarbeiter: den des Firmenkunden, wenn eine Firma gebucht hat; sonst den des Anbieters.¦Prime provisoire : le % convenu (5 % par défaut) de la commission que V Concierge perçoit dans le mois sur les comptes du commercial. Chaque réservation compte pour un seul commercial : celui de l'entreprise cliente si une entreprise l'a faite ; sinon celui du prestataire.¦Incentivo provvisorio: la % concordata (5 % di default) sulla commissione che V Concierge incassa nel mese dagli account del commerciale. Ogni prenotazione conta per un solo commerciale: quello dell'azienda cliente se l'ha fatta un'azienda; altrimenti quello del fornitore.
Sin zona¦No area¦Kein Gebiet¦Sans zone¦Senza zona
Sin cuenta enlazada: cuando se registre con su email verá este portal.¦No linked account: once they sign up with their email they'll see this portal.¦Kein verknüpftes Konto: Nach der Registrierung mit der E-Mail sieht die Person dieses Portal.¦Aucun compte lié : en s'inscrivant avec son e-mail, la personne verra ce portail.¦Nessun account collegato: registrandosi con la sua email vedrà questo portale.
Objetivo del mes:¦Target this month:¦Monatsziel:¦Objectif du mois :¦Obiettivo del mese:
Oportunidades abiertas¦Open opportunities¦Offene Verkaufschancen¦Opportunités ouvertes¦Opportunità aperte
Valor ponderado¦Weighted value¦Gewichteter Wert¦Valeur pondérée¦Valore ponderato
Altas a 90 días¦New accounts in 90 days¦Neukunden in 90 Tagen¦Nouveaux comptes sur 90 jours¦Nuovi account in 90 giorni
Conversión¦Conversion¦Abschlussquote¦Conversion¦Conversione
Actividades en 30 días¦Activities in 30 days¦Aktivitäten in 30 Tagen¦Activités sur 30 jours¦Attività in 30 giorni
Incentivo del mes¦Incentive this month¦Bonus des Monats¦Prime du mois¦Incentivo del mese
Sus cuentas¦Their accounts¦Ihre Konten¦Ses comptes¦I suoi account
Sus oportunidades¦Their opportunities¦Ihre Verkaufschancen¦Ses opportunités¦Le sue opportunità
Su agenda¦Their agenda¦Ihre Agenda¦Son agenda¦La sua agenda
Todavía no hay comerciales.¦No sales reps yet.¦Noch keine Vertriebsmitarbeiter.¦Pas encore de commerciaux.¦Ancora nessun commerciale.
Nuevo comercial¦New sales rep¦Neuer Vertriebsmitarbeiter¦Nouveau commercial¦Nuovo commerciale
Cuando esta persona se registre (o entre) con ese email, verá el portal comercial con sus cuentas. Las cuentas nuevas de su zona se le asignan solas.¦When this person signs up (or signs in) with that email, they'll see the sales portal with their accounts. New accounts in their area are assigned automatically.¦Wenn sich diese Person mit dieser E-Mail registriert (oder anmeldet), sieht sie das Vertriebsportal mit ihren Konten. Neue Konten in ihrem Gebiet werden automatisch zugewiesen.¦Quand cette personne s'inscrit (ou se connecte) avec cet e-mail, elle voit le portail commercial avec ses comptes. Les nouveaux comptes de sa zone lui sont attribués automatiquement.¦Quando questa persona si registra (o accede) con quell'email, vedrà il portale commerciale con i suoi account. I nuovi account della sua zona le vengono assegnati da soli.
Añadir comercial¦Add sales rep¦Mitarbeiter hinzufügen¦Ajouter un commercial¦Aggiungi commerciale
Comercial guardado¦Sales rep saved¦Mitarbeiter gespeichert¦Commercial enregistré¦Commerciale salvato
Comercial añadido¦Sales rep added¦Mitarbeiter hinzugefügt¦Commercial ajouté¦Commerciale aggiunto
Modo oficina V Concierge¦V Concierge office mode¦V Concierge Büromodus¦Mode bureau V Concierge¦Modalità ufficio V Concierge
Volver¦Back¦Zurück¦Retour¦Indietro
Empresa no encontrada.¦Company not found.¦Unternehmen nicht gefunden.¦Entreprise introuvable.¦Azienda non trovata.
Tu gestor en V Concierge:¦Your V Concierge manager:¦Dein Ansprechpartner bei V Concierge:¦Votre gestionnaire V Concierge :¦Il tuo referente V Concierge:
Tu contacto en V Concierge:¦Your V Concierge contact:¦Dein Kontakt bei V Concierge:¦Votre contact V Concierge :¦Il tuo contatto V Concierge:
oculta¦hidden¦ausgeblendet¦masquée¦nascosta
Todavía no tienes un contrato enviado. Tu gestor te lo hará llegar.¦You don't have a contract yet. Your manager will send it to you.¦Du hast noch keinen Vertrag. Dein Ansprechpartner schickt ihn dir.¦Vous n'avez pas encore de contrat. Votre gestionnaire vous l'enverra.¦Non hai ancora un contratto. Il tuo referente te lo invierà.
Para cualquier cambio en las condiciones, habla con tu gestor.¦For any change to the terms, talk to your manager.¦Für Änderungen an den Konditionen sprich mit deinem Ansprechpartner.¦Pour tout changement des conditions, parlez à votre gestionnaire.¦Per qualsiasi modifica alle condizioni, parla con il tuo referente.
Platinum¦Platinum¦Platin¦Platine¦Platino
Gold¦Gold¦Gold¦Or¦Oro
Silver¦Silver¦Silber¦Argent¦Argento
Bronze¦Bronze¦Bronze¦Bronze¦Bronzo
Empleado¦Staff¦Mitarbeiter¦Employé¦Dipendente
Portal del empleado¦Staff portal¦Mitarbeiterportal¦Portail employé¦Portale dipendenti
@Portal del empleado¦Staff portal¦Mitarbeiterportal¦Portail employé¦Portale dipendenti
Esta zona es solo para la plantilla de V Concierge. Si trabajas aquí, pide a RRHH que te dé de alta con tu email de empresa.¦This area is only for V Concierge staff. If you work here, ask HR to add you with your work email.¦Dieser Bereich ist nur für das Team von V Concierge. Wenn du hier arbeitest, bitte HR, dich mit deiner Firmen-E-Mail anzulegen.¦Cet espace est réservé au personnel de V Concierge. Si vous travaillez ici, demandez aux RH de vous inscrire avec votre e-mail professionnel.¦Quest'area è riservata al personale di V Concierge. Se lavori qui, chiedi alle Risorse Umane di registrarti con la tua email aziendale.
Inicio¦Home¦Start¦Accueil¦Inizio
Fichaje¦Time clock¦Zeiterfassung¦Pointage¦Timbratura
Vacaciones y ausencias¦Holidays and absences¦Urlaub und Abwesenheiten¦Congés et absences¦Ferie e assenze
Turnos¦Shifts¦Schichten¦Équipes¦Turni
Nóminas y documentos¦Payslips and documents¦Gehaltsabrechnungen und Dokumente¦Bulletins de paie et documents¦Buste paga e documenti
Gastos¦Expenses¦Ausgaben¦Notes de frais¦Spese
Comunicados¦Announcements¦Mitteilungen¦Communications¦Comunicazioni
Directorio¦Directory¦Verzeichnis¦Annuaire¦Rubrica
Formación¦Training¦Schulung¦Formation¦Formazione
Solicitudes a RRHH¦HR requests¦Anfragen an HR¦Demandes aux RH¦Richieste alle Risorse Umane
Canal ético¦Whistleblowing channel¦Hinweisgebersystem¦Canal éthique¦Canale etico
Mis datos¦My details¦Meine Daten¦Mes données¦I miei dati
Aprobaciones¦Approvals¦Genehmigungen¦Approbations¦Approvazioni
Gestión de personas¦People management¦Personalverwaltung¦Gestion du personnel¦Gestione del personale
Personas (RRHH)¦People (HR)¦Personal (HR)¦Personnel (RH)¦Personale (RU)
Operaciones¦Operations¦Betrieb¦Opérations¦Operazioni
Atención al cliente¦Customer care¦Kundenservice¦Service client¦Assistenza clienti
Administración¦Administration¦Verwaltung¦Administration¦Amministrazione
Marketing¦Marketing¦Marketing¦Marketing¦Marketing
Tecnología¦Technology¦Technologie¦Technologie¦Tecnologia
Responsable de equipo¦Team manager¦Teamleitung¦Responsable d'équipe¦Responsabile di team
Recursos Humanos¦Human Resources¦Personalabteilung¦Ressources humaines¦Risorse Umane
Asuntos propios¦Personal days¦Persönliche Tage¦Jours personnels¦Permessi personali
Cita médica¦Medical appointment¦Arzttermin¦Rendez-vous médical¦Visita medica
Baja¦Sick leave¦Krankmeldung¦Arrêt maladie¦Malattia
Permiso retribuido¦Paid leave¦Bezahlte Freistellung¦Congé rémunéré¦Permesso retribuito
Teletrabajo¦Remote work¦Homeoffice¦Télétravail¦Telelavoro
Entrada¦Clock in¦Kommen¦Entrée¦Entrata
Pausa¦Break¦Pause¦Pause¦Pausa
Vuelta¦Back¦Zurück¦Reprise¦Ripresa
Aprobada¦Approved¦Genehmigt¦Approuvée¦Approvata
Viaje y transporte¦Travel and transport¦Reise und Transport¦Voyage et transport¦Viaggi e trasporti
Comidas¦Meals¦Mahlzeiten¦Repas¦Pasti
Kilometraje¦Mileage¦Kilometergeld¦Kilométrage¦Chilometraggio
Material¦Supplies¦Material¦Matériel¦Materiale
Atención a clientes¦Client hospitality¦Kundenbetreuung¦Attention aux clients¦Ospitalità clienti
Nómina¦Payslip¦Gehaltsabrechnung¦Bulletin de paie¦Busta paga
Certificado de retenciones¦Tax withholding certificate¦Lohnsteuerbescheinigung¦Certificat de retenues¦Certificazione delle ritenute
Documento de empresa¦Company document¦Firmendokument¦Document d'entreprise¦Documento aziendale
Certificado¦Certificate¦Bescheinigung¦Certificat¦Certificato
Anticipo¦Advance¦Vorschuss¦Avance¦Anticipo
Cambio de horario¦Schedule change¦Arbeitszeitänderung¦Changement d'horaire¦Cambio di orario
Cambio de cuenta de nómina¦Payroll account change¦Änderung des Gehaltskontos¦Changement de compte de paie¦Cambio del conto stipendio
Fraude o corrupción¦Fraud or corruption¦Betrug oder Korruption¦Fraude ou corruption¦Frode o corruzione
Acoso¦Harassment¦Belästigung¦Harcèlement¦Molestie
Discriminación¦Discrimination¦Diskriminierung¦Discrimination¦Discriminazione
Seguridad y salud¦Health and safety¦Arbeitsschutz¦Santé et sécurité¦Salute e sicurezza
Protección de datos¦Data protection¦Datenschutz¦Protection des données¦Protezione dei dati
Conflicto de interés¦Conflict of interest¦Interessenkonflikt¦Conflit d'intérêts¦Conflitto di interessi
Recibida¦Received¦Eingegangen¦Reçue¦Ricevuta
Acuse enviado¦Acknowledged¦Bestätigt¦Accusé envoyé¦Ricevuta inviata
En investigación¦Under investigation¦In Prüfung¦En cours d'enquête¦In indagine
Cerrada¦Closed¦Abgeschlossen¦Clôturée¦Chiusa
Trabajando¦Working¦Arbeitet¦Au travail¦Al lavoro
En pausa¦On a break¦In Pause¦En pause¦In pausa
Ausente¦Away¦Abwesend¦Absent¦Assente
Fuera¦Clocked out¦Abgemeldet¦Sorti¦Fuori
Volver de la pausa¦End break¦Pause beenden¦Reprendre¦Riprendi
Entrada registrada¦Clock-in recorded¦Kommen erfasst¦Entrée enregistrée¦Entrata registrata
Pausa registrada¦Break recorded¦Pause erfasst¦Pause enregistrée¦Pausa registrata
Vuelta registrada¦Return recorded¦Rückkehr erfasst¦Reprise enregistrée¦Ripresa registrata
Salida registrada¦Clock-out recorded¦Gehen erfasst¦Sortie enregistrée¦Uscita registrata
esta semana¦this week¦diese Woche¦cette semaine¦questa settimana
días de vacaciones disponibles¦holiday days available¦verfügbare Urlaubstage¦jours de congé disponibles¦giorni di ferie disponibili
días de asuntos propios disponibles¦personal days available¦verfügbare persönliche Tage¦jours personnels disponibles¦giorni di permesso disponibili
tareas pendientes¦pending tasks¦offene Aufgaben¦tâches en attente¦attività in sospeso
Leer el comunicado¦Read the announcement¦Mitteilung lesen¦Lire la communication¦Leggi la comunicazione
Firmar¦Sign¦Unterschreiben¦Signer¦Firma
Curso obligatorio¦Mandatory course¦Pflichtkurs¦Formation obligatoire¦Corso obbligatorio
Añadir un contacto de emergencia¦Add an emergency contact¦Notfallkontakt hinzufügen¦Ajouter un contact d'urgence¦Aggiungi un contatto di emergenza
Nada pendiente. Buen trabajo.¦Nothing to do. Good job.¦Nichts offen. Gut gemacht.¦Rien à faire. Bon travail.¦Niente da fare. Ottimo lavoro.
Tus próximos turnos¦Your next shifts¦Deine nächsten Schichten¦Vos prochaines équipes¦I tuoi prossimi turni
Día (8–20)¦Day (8–20)¦Tag (8–20)¦Jour (8–20)¦Giorno (8–20)
Noche (20–8)¦Night (20–8)¦Nacht (20–8)¦Nuit (20–8)¦Notte (20–8)
No tienes turnos en los próximos 14 días.¦You have no shifts in the next 14 days.¦Du hast in den nächsten 14 Tagen keine Schichten.¦Vous n'avez pas d'équipe dans les 14 prochains jours.¦Non hai turni nei prossimi 14 giorni.
Ausencias del equipo¦Team absences¦Abwesenheiten im Team¦Absences de l'équipe¦Assenze del team
Nadie de tu equipo estará fuera en los próximos 14 días.¦Nobody in your team is away in the next 14 days.¦Niemand aus deinem Team ist in den nächsten 14 Tagen abwesend.¦Personne de votre équipe ne sera absent dans les 14 prochains jours.¦Nessuno del tuo team sarà assente nei prossimi 14 giorni.
Último comunicado¦Latest announcement¦Letzte Mitteilung¦Dernière communication¦Ultima comunicazione
Ver comunicados¦See announcements¦Mitteilungen ansehen¦Voir les communications¦Vedi comunicazioni
trabajado en el mes¦worked this month¦gearbeitet im Monat¦travaillé ce mois-ci¦lavorato nel mese
jornada prevista hasta hoy¦expected hours to date¦Sollzeit bis heute¦temps prévu à ce jour¦orario previsto a oggi
saldo de horas¦hours balance¦Stundensaldo¦solde d'heures¦saldo ore
Pausas¦Breaks¦Pausen¦Pauses¦Pause
Trabajado¦Worked¦Gearbeitet¦Travaillé¦Lavorato
Modalidad¦Work mode¦Arbeitsort¦Modalité¦Modalità
Sin fichaje¦No clock-in¦Keine Erfassung¦Pas de pointage¦Nessuna timbratura
Sin fichajes este mes.¦No clock-ins this month.¦Keine Erfassungen in diesem Monat.¦Aucun pointage ce mois-ci.¦Nessuna timbratura questo mese.
Registro de jornada¦Working time record¦Arbeitszeiterfassung¦Registre du temps de travail¦Registro dell'orario di lavoro
El registro de jornada no se puede modificar ni borrar y se conserva 4 años. Si te olvidaste de fichar, pide una corrección: la aprueba tu responsable.¦The working time record can't be changed or deleted and is kept for 4 years. If you forgot to clock in or out, request a correction: your manager approves it.¦Die Arbeitszeiterfassung kann nicht geändert oder gelöscht werden und wird 4 Jahre aufbewahrt. Wenn du das Stempeln vergessen hast, beantrage eine Korrektur: deine Führungskraft genehmigt sie.¦Le registre du temps de travail ne peut être ni modifié ni supprimé et est conservé 4 ans. Si vous avez oublié de pointer, demandez une correction : votre responsable l'approuve.¦Il registro dell'orario non si può modificare né cancellare e si conserva 4 anni. Se hai dimenticato di timbrare, chiedi una correzione: la approva il tuo responsabile.
Pedir una corrección¦Request a correction¦Korrektur beantragen¦Demander une correction¦Chiedi una correzione
Fecha y hora¦Date and time¦Datum und Uhrzeit¦Date et heure¦Data e ora
@Olvidé fichar la salida¦I forgot to clock out¦Ich habe vergessen, mich abzumelden¦J'ai oublié de pointer la sortie¦Ho dimenticato di timbrare l'uscita
Tus correcciones¦Your corrections¦Deine Korrekturen¦Vos corrections¦Le tue correzioni
Ninguna.¦None.¦Keine.¦Aucune.¦Nessuna.
Corrección enviada a tu responsable¦Correction sent to your manager¦Korrektur an deine Führungskraft gesendet¦Correction envoyée à votre responsable¦Correzione inviata al tuo responsabile
Total:¦Total:¦Gesamt:¦Total :¦Totale:
usados:¦used:¦genommen:¦utilisés :¦usati:
pendientes:¦pending:¦ausstehend:¦en attente :¦in sospeso:
Pedir¦Request¦Beantragen¦Demander¦Richiedi
Nota para tu responsable (opcional)¦Note for your manager (optional)¦Notiz für deine Führungskraft (optional)¦Note pour votre responsable (facultatif)¦Nota per il tuo responsabile (facoltativa)
Se cuentan días laborables (sin fines de semana ni festivos). Para una baja o una cita médica no hace falta poner el motivo médico.¦Working days are counted (no weekends or public holidays). For sick leave or a medical appointment you don't need to give the medical reason.¦Gezählt werden Arbeitstage (ohne Wochenenden und Feiertage). Bei Krankmeldung oder Arzttermin musst du keinen medizinischen Grund angeben.¦Seuls les jours ouvrés comptent (sans week-ends ni jours fériés). Pour un arrêt maladie ou un rendez-vous médical, inutile d'indiquer le motif médical.¦Si contano i giorni lavorativi (senza fine settimana né festivi). Per malattia o visita medica non serve indicare il motivo medico.
Enviar petición¦Send request¦Antrag senden¦Envoyer la demande¦Invia richiesta
Tu equipo en los próximos 60 días¦Your team in the next 60 days¦Dein Team in den nächsten 60 Tagen¦Votre équipe dans les 60 prochains jours¦Il tuo team nei prossimi 60 giorni
Nadie fuera.¦Nobody away.¦Niemand abwesend.¦Personne d'absent.¦Nessuno assente.
Tus peticiones¦Your requests¦Deine Anträge¦Vos demandes¦Le tue richieste
Días¦Days¦Tage¦Jours¦Giorni
Todavía no has pedido nada.¦You haven't requested anything yet.¦Du hast noch nichts beantragt.¦Vous n'avez encore rien demandé.¦Non hai ancora richiesto nulla.
Festivos¦Public holidays¦Feiertage¦Jours fériés¦Festività
Petición enviada a tu responsable¦Request sent to your manager¦Antrag an deine Führungskraft gesendet¦Demande envoyée à votre responsable¦Richiesta inviata al tuo responsabile
Cuadrante de concierge 24 h: día de 8 a 20 y noche de 20 a 8.¦24-hour concierge rota: day 8:00–20:00 and night 20:00–8:00.¦24-Stunden-Concierge-Dienstplan: Tag 8–20 Uhr, Nacht 20–8 Uhr.¦Planning conciergerie 24 h : jour de 8 h à 20 h et nuit de 20 h à 8 h.¦Turni concierge 24 h: giorno dalle 8 alle 20 e notte dalle 20 alle 8.
‹ Semana anterior¦‹ Previous week¦‹ Vorherige Woche¦‹ Semaine précédente¦‹ Settimana precedente
Semana siguiente ›¦Next week ›¦Nächste Woche ›¦Semaine suivante ›¦Settimana successiva ›
@Quitar turno¦Remove shift¦Schicht entfernen¦Retirer l'équipe¦Rimuovi turno
Turno¦Shift¦Schicht¦Équipe¦Turno
Añadir al cuadrante¦Add to rota¦Zum Dienstplan hinzufügen¦Ajouter au planning¦Aggiungi ai turni
Cambiar un turno¦Swap a shift¦Schicht tauschen¦Échanger une équipe¦Cambia un turno
Tu turno¦Your shift¦Deine Schicht¦Votre équipe¦Il tuo turno
Por el de¦For¦Gegen die von¦Contre celle de¦Con quello di
Pedir el cambio¦Request the swap¦Tausch beantragen¦Demander l'échange¦Chiedi il cambio
Lo aprueba tu responsable; acuérdalo antes con tu compañero.¦Your manager approves it; agree it with your colleague first.¦Deine Führungskraft genehmigt ihn; sprich dich vorher mit deinem Kollegen ab.¦Votre responsable l'approuve ; mettez-vous d'abord d'accord avec votre collègue.¦Lo approva il tuo responsabile; accordati prima con il collega.
No hay turnos tuyos y de compañeros en esta semana para cambiar.¦There are no shifts of yours and colleagues to swap this week.¦Diese Woche gibt es keine Schichten von dir und Kollegen zum Tauschen.¦Pas d'équipes à vous et à vos collègues à échanger cette semaine.¦Questa settimana non ci sono turni tuoi e dei colleghi da cambiare.
Turno añadido¦Shift added¦Schicht hinzugefügt¦Équipe ajoutée¦Turno aggiunto
Cambio pedido a tu responsable¦Swap requested from your manager¦Tausch bei deiner Führungskraft beantragt¦Échange demandé à votre responsable¦Cambio chiesto al tuo responsabile
Noche¦Night¦Nacht¦Nuit¦Notte
Tus documentos¦Your documents¦Deine Dokumente¦Vos documents¦I tuoi documenti
Documento¦Document¦Dokument¦Document¦Documento
Firma¦Signature¦Unterschrift¦Signature¦Firma
Abrir¦Open¦Öffnen¦Ouvrir¦Apri
Todavía no hay documentos.¦No documents yet.¦Noch keine Dokumente.¦Pas encore de documents.¦Ancora nessun documento.
Tus nóminas y documentos personales solo los ves tú y Recursos Humanos. La firma aquí es una aceptación con tu nombre, fecha y hora.¦Only you and Human Resources can see your payslips and personal documents. Signing here is an acceptance with your name, date and time.¦Deine Gehaltsabrechnungen und persönlichen Dokumente sehen nur du und die Personalabteilung. Die Unterschrift hier ist eine Bestätigung mit Name, Datum und Uhrzeit.¦Seuls vous et les RH voyez vos bulletins de paie et documents personnels. La signature ici est une acceptation avec votre nom, la date et l'heure.¦Le tue buste paga e i documenti personali li vedi solo tu e le Risorse Umane. La firma qui è un'accettazione con nome, data e ora.
Escribe tu nombre completo para firmar¦Type your full name to sign¦Gib deinen vollständigen Namen zur Unterschrift ein¦Saisissez votre nom complet pour signer¦Scrivi il tuo nome completo per firmare
Nombre completo¦Full name¦Vollständiger Name¦Nom complet¦Nome completo
Todos los documentos¦All documents¦Alle Dokumente¦Tous les documents¦Tutti i documenti
Toda la plantilla¦All staff¦Gesamtes Team¦Tout le personnel¦Tutto il personale
Sin documentos.¦No documents.¦Keine Dokumente.¦Aucun document.¦Nessun documento.
Subir un documento¦Upload a document¦Dokument hochladen¦Téléverser un document¦Carica un documento
Toda la plantilla (documento de empresa)¦All staff (company document)¦Gesamtes Team (Firmendokument)¦Tout le personnel (document d'entreprise)¦Tutto il personale (documento aziendale)
Título¦Title¦Titel¦Titre¦Titolo
Periodo (nóminas)¦Period (payslips)¦Zeitraum (Abrechnungen)¦Période (bulletins)¦Periodo (buste paga)
Archivo (PDF o imagen)¦File (PDF or image)¦Datei (PDF oder Bild)¦Fichier (PDF ou image)¦File (PDF o immagine)
Pide firma¦Requires signature¦Unterschrift erforderlich¦Signature requise¦Richiede firma
Las nóminas reales vienen del programa de nóminas de la gestoría: súbelas aquí en PDF.¦Real payslips come from the payroll firm's software: upload them here as PDF.¦Die echten Abrechnungen kommen aus dem Lohnprogramm des Steuerbüros: lade sie hier als PDF hoch.¦Les vrais bulletins viennent du logiciel de paie du cabinet : téléversez-les ici en PDF.¦Le buste paga reali arrivano dal programma paghe del consulente: caricale qui in PDF.
Subir¦Upload¦Hochladen¦Téléverser¦Carica
Las nóminas, certificados y contratos son de una persona: elígela en «Para»¦Payslips, certificates and contracts belong to one person: choose them in "For"¦Abrechnungen, Bescheinigungen und Verträge gehören zu einer Person: wähle sie unter „Für“¦Les bulletins, certificats et contrats concernent une personne : choisissez-la dans « Pour »¦Buste paga, certificati e contratti sono di una persona: sceglila in «Per»
Documento firmado¦Document signed¦Dokument unterschrieben¦Document signé¦Documento firmato
Documento subido¦Document uploaded¦Dokument hochgeladen¦Document téléversé¦Documento caricato
Nueva nota de gasto¦New expense claim¦Neue Spesenabrechnung¦Nouvelle note de frais¦Nuova nota spese
Importe (€)¦Amount (€)¦Betrag (€)¦Montant (€)¦Importo (€)
Kilómetros¦Kilometres¦Kilometer¦Kilomètres¦Chilometri
Concepto¦Description¦Beschreibung¦Libellé¦Descrizione
@Taxi al aeropuerto con un cliente¦Taxi to the airport with a client¦Taxi zum Flughafen mit einem Kunden¦Taxi pour l'aéroport avec un client¦Taxi per l'aeroporto con un cliente
Ticket o factura¦Receipt or invoice¦Beleg oder Rechnung¦Ticket ou facture¦Scontrino o fattura
Lo aprueba tu responsable y se paga con la nómina.¦Your manager approves it and it's paid with your salary.¦Deine Führungskraft genehmigt sie, ausgezahlt wird mit dem Gehalt.¦Votre responsable l'approuve et elle est payée avec le salaire.¦La approva il tuo responsabile e si paga con lo stipendio.
Presentar¦Submit¦Einreichen¦Soumettre¦Presenta
Tus gastos¦Your expenses¦Deine Ausgaben¦Vos frais¦Le tue spese
Ticket¦Receipt¦Beleg¦Ticket¦Scontrino
Sin gastos.¦No expenses.¦Keine Ausgaben.¦Aucune note de frais.¦Nessuna spesa.
Gasto presentado¦Expense submitted¦Ausgabe eingereicht¦Note de frais soumise¦Spesa presentata
Publicar un comunicado¦Post an announcement¦Mitteilung veröffentlichen¦Publier une communication¦Pubblica una comunicazione
Texto¦Text¦Text¦Texte¦Testo
Fijar arriba¦Pin to top¦Oben anheften¦Épingler en haut¦Fissa in alto
Para tu departamento:¦For your department:¦Für deine Abteilung:¦Pour votre service :¦Per il tuo reparto:
Fijado¦Pinned¦Angeheftet¦Épinglé¦Fissato
Leído¦Read¦Gelesen¦Lu¦Letto
Confirmar lectura¦Confirm read¦Lesen bestätigen¦Confirmer la lecture¦Conferma lettura
Leído por¦Read by¦Gelesen von¦Lu par¦Letto da
Todavía no hay comunicados.¦No announcements yet.¦Noch keine Mitteilungen.¦Pas encore de communications.¦Ancora nessuna comunicazione.
Comunicado borrado¦Announcement deleted¦Mitteilung gelöscht¦Communication supprimée¦Comunicazione eliminata
Comunicado publicado¦Announcement posted¦Mitteilung veröffentlicht¦Communication publiée¦Comunicazione pubblicata
@Nombre, puesto o departamento¦Name, role or department¦Name, Position oder Abteilung¦Nom, poste ou service¦Nome, ruolo o reparto
Organigrama¦Org chart¦Organigramm¦Organigramme¦Organigramma
Responsable:¦Manager:¦Führungskraft:¦Responsable :¦Responsabile:
Nadie con esa búsqueda.¦Nobody matches that search.¦Niemand passt zu dieser Suche.¦Personne ne correspond à cette recherche.¦Nessuno corrisponde alla ricerca.
Obligatorio¦Mandatory¦Pflicht¦Obligatoire¦Obbligatorio
Abrir el curso¦Open the course¦Kurs öffnen¦Ouvrir la formation¦Apri il corso
Marcar como hecho¦Mark as done¦Als erledigt markieren¦Marquer comme fait¦Segna come fatto
Curso¦Course¦Kurs¦Formation¦Corso
Hecho por¦Done by¦Erledigt von¦Fait par¦Fatto da
Falta¦Missing¦Fehlt¦Manque¦Mancano
Nuevo curso¦New course¦Neuer Kurs¦Nouvelle formation¦Nuovo corso
Enlace (https://)¦Link (https://)¦Link (https://)¦Lien (https://)¦Link (https://)
Crear curso¦Create course¦Kurs anlegen¦Créer la formation¦Crea corso
Curso marcado como hecho¦Course marked as done¦Kurs als erledigt markiert¦Formation marquée comme faite¦Corso segnato come fatto
Curso creado¦Course created¦Kurs angelegt¦Formation créée¦Corso creato
Nueva solicitud¦New request¦Neue Anfrage¦Nouvelle demande¦Nuova richiesta
Cuéntanos qué necesitas¦Tell us what you need¦Sag uns, was du brauchst¦Dites-nous ce dont vous avez besoin¦Dicci di cosa hai bisogno
Por seguridad, no escribas aquí el número de cuenta. RRHH te llamará para verificarlo y en el portal solo se guardan los 4 últimos dígitos.¦For security, don't write your account number here. HR will call you to verify it and only the last 4 digits are kept in the portal.¦Aus Sicherheitsgründen hier keine Kontonummer eingeben. HR ruft dich zur Prüfung an, im Portal werden nur die letzten 4 Ziffern gespeichert.¦Par sécurité, n'écrivez pas ici le numéro de compte. Les RH vous appelleront pour le vérifier et seuls les 4 derniers chiffres sont conservés.¦Per sicurezza, non scrivere qui il numero di conto. Le Risorse Umane ti chiameranno per verificarlo e nel portale si salvano solo le ultime 4 cifre.
Tus solicitudes¦Your requests¦Deine Anfragen¦Vos demandes¦Le tue richieste
RRHH:¦HR:¦HR:¦RH :¦RU:
Solicitudes de la plantilla¦Staff requests¦Anfragen des Teams¦Demandes du personnel¦Richieste del personale
Respuesta¦Response¦Antwort¦Réponse¦Risposta
Solicitud enviada a RRHH¦Request sent to HR¦Anfrage an HR gesendet¦Demande envoyée aux RH¦Richiesta inviata alle Risorse Umane
Solicitud actualizada¦Request updated¦Anfrage aktualisiert¦Demande mise à jour¦Richiesta aggiornata
Si conoces una irregularidad en V Concierge (fraude, acoso, discriminación, seguridad, protección de datos…), cuéntalo aquí. Puedes hacerlo de forma anónima: no guardamos tu nombre ni tu email. Te daremos un código y una clave para seguir tu comunicación; te confirmaremos que la hemos recibido en un máximo de 7 días y te daremos respuesta en un máximo de 3 meses. Está prohibida cualquier represalia contra quien informa de buena fe (Ley 2/2023). También puedes acudir a la Autoridad Independiente de Protección del Informante (A.A.I.) o a otras autoridades competentes.¦If you know of any wrongdoing at V Concierge (fraud, harassment, discrimination, safety, data protection…), tell us here. You can do it anonymously: we don't store your name or email. We'll give you a code and a key to follow your report; we'll confirm receipt within 7 days at most and give you a response within 3 months at most. Any retaliation against anyone who reports in good faith is prohibited (Spanish Law 2/2023). You can also contact the Spanish Independent Whistleblower Protection Authority (A.A.I.) or other competent authorities.¦Wenn du von einem Missstand bei V Concierge weißt (Betrug, Belästigung, Diskriminierung, Sicherheit, Datenschutz…), melde ihn hier. Das geht anonym: Wir speichern weder deinen Namen noch deine E-Mail. Du erhältst einen Code und einen Schlüssel, um deine Meldung zu verfolgen; wir bestätigen den Eingang innerhalb von höchstens 7 Tagen und geben dir innerhalb von höchstens 3 Monaten eine Rückmeldung. Jede Repressalie gegen Personen, die in gutem Glauben melden, ist verboten (spanisches Gesetz 2/2023). Du kannst dich auch an die spanische Unabhängige Behörde für den Schutz von Hinweisgebern (A.A.I.) oder an andere zuständige Behörden wenden.¦Si vous avez connaissance d'une irrégularité chez V Concierge (fraude, harcèlement, discrimination, sécurité, protection des données…), signalez-la ici. Vous pouvez le faire anonymement : nous ne conservons ni votre nom ni votre email. Nous vous donnerons un code et une clé pour suivre votre signalement ; nous en accuserons réception sous 7 jours maximum et vous répondrons sous 3 mois maximum. Toute représaille contre une personne qui signale de bonne foi est interdite (loi espagnole 2/2023). Vous pouvez aussi vous adresser à l'Autorité indépendante espagnole de protection des lanceurs d'alerte (A.A.I.) ou à d'autres autorités compétentes.¦Se sei a conoscenza di un'irregolarità in V Concierge (frode, molestie, discriminazione, sicurezza, protezione dei dati…), segnalala qui. Puoi farlo in forma anonima: non conserviamo il tuo nome né la tua email. Ti daremo un codice e una chiave per seguire la segnalazione; ti confermeremo la ricezione entro 7 giorni al massimo e ti daremo riscontro entro 3 mesi al massimo. È vietata qualsiasi ritorsione contro chi segnala in buona fede (legge spagnola 2/2023). Puoi rivolgerti anche all'Autorità indipendente spagnola per la protezione degli informatori (A.A.I.) o ad altre autorità competenti.
Enviar una comunicación¦Send a report¦Meldung senden¦Envoyer un signalement¦Invia una segnalazione
Qué ha pasado¦What happened¦Was ist passiert¦Ce qui s'est passé¦Cosa è successo
@Qué, cuándo, dónde y quién, con el detalle que puedas¦What, when, where and who, in as much detail as you can¦Was, wann, wo und wer, so genau wie möglich¦Quoi, quand, où et qui, avec le plus de détails possible¦Cosa, quando, dove e chi, con tutti i dettagli possibili
Enviar de forma anónima¦Send anonymously¦Anonym senden¦Envoyer anonymement¦Invia in forma anonima
Cómo contactarte (opcional)¦How to contact you (optional)¦Wie wir dich erreichen (optional)¦Comment vous contacter (facultatif)¦Come contattarti (facoltativo)
Pon el código del país delante del teléfono (por ejemplo, +34 para España). Lo necesitamos para poder contactarte.¦Put the country code in front of the phone number (for example, +44 for the UK). We need it to be able to contact you.¦Setze die Ländervorwahl vor die Telefonnummer (zum Beispiel +49 für Deutschland). Wir brauchen sie, um dich erreichen zu können.¦Indiquez l'indicatif du pays devant le numéro (par exemple, +33 pour la France). Nous en avons besoin pour pouvoir vous contacter.¦Inserisci il prefisso internazionale prima del numero (per esempio, +39 per l'Italia). Ci serve per poterti contattare.
Comunicación recibida.¦Report received.¦Meldung eingegangen.¦Signalement reçu.¦Segnalazione ricevuta.
Guarda estos datos: sin ellos no podrás seguirla y no podemos recuperarlos.¦Keep these details: without them you can't follow it and we can't recover them.¦Bewahre diese Daten auf: Ohne sie kannst du die Meldung nicht verfolgen und wir können sie nicht wiederherstellen.¦Conservez ces informations : sans elles vous ne pourrez pas suivre le signalement et nous ne pouvons pas les récupérer.¦Conserva questi dati: senza di essi non potrai seguirla e non possiamo recuperarli.
Código:¦Code:¦Code:¦Code :¦Codice:
Clave:¦Key:¦Schlüssel:¦Clé :¦Chiave:
Seguir mi comunicación¦Follow my report¦Meine Meldung verfolgen¦Suivre mon signalement¦Segui la mia segnalazione
Clave¦Key¦Schlüssel¦Clé¦Chiave
Enviada:¦Sent:¦Gesendet:¦Envoyé :¦Inviata:
Acuse antes del¦Acknowledgement due by¦Bestätigung fällig bis¦Accusé avant le¦Ricevuta entro il
Responsable del canal¦Channel officer¦Verantwortliche Stelle¦Responsable du canal¦Responsabile del canale
Tú¦You¦Du¦Vous¦Tu
Resolución:¦Resolution:¦Ergebnis:¦Résolution :¦Esito:
Añadir información o responder¦Add information or reply¦Informationen ergänzen oder antworten¦Ajouter des informations ou répondre¦Aggiungi informazioni o rispondi
Código o clave incorrectos¦Wrong code or key¦Code oder Schlüssel falsch¦Code ou clé incorrects¦Codice o chiave errati
El canal ético es confidencial y puedes usarlo de forma anónima. Lo gestiona Recursos Humanos como responsable del sistema.¦The whistleblowing channel is confidential and you can use it anonymously. Human Resources manages it as the system officer.¦Das Hinweisgebersystem ist vertraulich und anonym nutzbar. Die Personalabteilung verwaltet es als verantwortliche Stelle.¦Le canal éthique est confidentiel et utilisable anonymement. Les RH le gèrent en tant que responsable du dispositif.¦Il canale etico è riservato e puoi usarlo in forma anonima. Lo gestiscono le Risorse Umane come responsabile del sistema.
Ir al canal ético¦Go to the whistleblowing channel¦Zum Hinweisgebersystem¦Aller au canal éthique¦Vai al canale etico
Hay que enviar acuse en 7 días y resolver en un máximo de 3 meses. Trata la información con confidencialidad: no la compartas fuera del equipo que investiga.¦Acknowledge within 7 days and resolve within 3 months at most. Treat the information confidentially: don't share it outside the investigating team.¦Innerhalb von 7 Tagen bestätigen und spätestens in 3 Monaten abschließen. Vertraulich behandeln: nicht außerhalb des Prüfteams teilen.¦Accusé de réception sous 7 jours et résolution en 3 mois maximum. Traitez l'information de façon confidentielle : ne la partagez pas hors de l'équipe d'enquête.¦Inviare ricevuta entro 7 giorni e risolvere entro 3 mesi al massimo. Tratta le informazioni in modo riservato: non condividerle fuori dal team che indaga.
Acuse vencido¦Acknowledgement overdue¦Bestätigung überfällig¦Accusé en retard¦Ricevuta scaduta
Anónima¦Anonymous¦Anonym¦Anonyme¦Anonima
Contacto:¦Contact:¦Kontakt:¦Contact :¦Contatto:
Informante¦Reporter¦Hinweisgeber¦Lanceur d'alerte¦Segnalante
Responder al informante¦Reply to the reporter¦Dem Hinweisgeber antworten¦Répondre au lanceur d'alerte¦Rispondi al segnalante
Resolución (al cerrar)¦Resolution (when closing)¦Ergebnis (beim Abschließen)¦Résolution (à la clôture)¦Esito (alla chiusura)
No hay comunicaciones.¦No reports.¦Keine Meldungen.¦Aucun signalement.¦Nessuna segnalazione.
Tu ficha¦Your record¦Deine Daten¦Votre fiche¦La tua scheda
Puesto¦Role¦Position¦Poste¦Ruolo
Responsable¦Manager¦Führungskraft¦Responsable¦Responsabile
Fecha de alta¦Start date¦Eintrittsdatum¦Date d'entrée¦Data di assunzione
Cuenta de nómina¦Payroll account¦Gehaltskonto¦Compte de paie¦Conto stipendio
Para cambiar la cuenta de nómina u otros datos de tu ficha, haz una solicitud a RRHH.¦To change your payroll account or other details on your record, make an HR request.¦Um dein Gehaltskonto oder andere Daten zu ändern, stelle eine Anfrage an HR.¦Pour changer votre compte de paie ou d'autres données de votre fiche, faites une demande aux RH.¦Per cambiare il conto stipendio o altri dati della tua scheda, fai una richiesta alle Risorse Umane.
Contacto y emergencia¦Contact and emergency¦Kontakt und Notfall¦Contact et urgence¦Contatto ed emergenza
Tu teléfono¦Your phone¦Deine Telefonnummer¦Votre téléphone¦Il tuo telefono
Contacto de emergencia¦Emergency contact¦Notfallkontakt¦Contact d'urgence¦Contatto di emergenza
@Nombre y relación¦Name and relationship¦Name und Beziehung¦Nom et lien¦Nome e relazione
Teléfono de emergencia¦Emergency phone¦Notfallnummer¦Téléphone d'urgence¦Telefono di emergenza
No hay nada pendiente de aprobar.¦Nothing waiting for approval.¦Nichts zu genehmigen.¦Rien à approuver.¦Niente da approvare.
Ausencias¦Absences¦Abwesenheiten¦Absences¦Assenze
@Nota (opcional)¦Note (optional)¦Notiz (optional)¦Note (facultatif)¦Nota (facoltativa)
@Nota¦Note¦Notiz¦Note¦Nota
Coincide con:¦Overlaps with:¦Überschneidet sich mit:¦Chevauche :¦Si sovrappone con:
Correcciones de fichaje¦Clock-in corrections¦Korrekturen der Zeiterfassung¦Corrections de pointage¦Correzioni di timbratura
Sin ticket¦No receipt¦Kein Beleg¦Pas de ticket¦Senza scontrino
Cambios de turno¦Shift swaps¦Schichttausch¦Échanges d'équipe¦Cambi turno
Gastos aprobados pendientes de pago¦Approved expenses awaiting payment¦Genehmigte, noch nicht bezahlte Ausgaben¦Frais approuvés en attente de paiement¦Spese approvate da pagare
@Pagar¦Pay¦Bezahlen¦Payer¦Paga
Marcar como pagados con la nómina¦Mark as paid with salary¦Als mit Gehalt bezahlt markieren¦Marquer payés avec le salaire¦Segna come pagate con lo stipendio
Descargar CSV para la gestoría¦Download CSV for the payroll firm¦CSV für das Steuerbüro herunterladen¦Télécharger le CSV pour le cabinet¦Scarica CSV per il consulente
Aprobado¦Approved¦Genehmigt¦Approuvé¦Approvato
Rechazado¦Rejected¦Abgelehnt¦Refusé¦Rifiutato
Email de empresa¦Work email¦Firmen-E-Mail¦E-mail professionnel¦Email aziendale
Departamento¦Department¦Abteilung¦Service¦Reparto
Rol en el portal¦Portal role¦Rolle im Portal¦Rôle dans le portail¦Ruolo nel portale
Fecha de baja¦End date¦Austrittsdatum¦Date de départ¦Data di cessazione
Horas semanales¦Weekly hours¦Wochenstunden¦Heures hebdomadaires¦Ore settimanali
@Por defecto¦Default¦Standard¦Par défaut¦Predefinito
Días de vacaciones al año¦Holiday days per year¦Urlaubstage pro Jahr¦Jours de congé par an¦Giorni di ferie all'anno
Cuenta de nómina: 4 últimos dígitos¦Payroll account: last 4 digits¦Gehaltskonto: letzte 4 Ziffern¦Compte de paie : 4 derniers chiffres¦Conto stipendio: ultime 4 cifre
Rol¦Role¦Rolle¦Rôle¦Ruolo
Alta¦Start¦Eintritt¦Entrée¦Assunzione
Sin registrarse todavía¦Not signed up yet¦Noch nicht registriert¦Pas encore inscrit¦Non ancora registrato
Todavía no hay nadie dado de alta.¦Nobody has been added yet.¦Noch niemand angelegt.¦Personne n'a encore été ajouté.¦Ancora nessuno registrato.
Dar de alta a una persona¦Add a person¦Person anlegen¦Ajouter une personne¦Aggiungi una persona
Cuando se registre (o entre) en la web con ese email, verá el portal del empleado. No guardes aquí números de cuenta completos: solo los 4 últimos dígitos, tras verificarlos por teléfono.¦When they sign up (or sign in) on the website with that email, they'll see the staff portal. Don't store full account numbers here: only the last 4 digits, after verifying them by phone.¦Sobald sich die Person mit dieser E-Mail registriert (oder anmeldet), sieht sie das Mitarbeiterportal. Speichere hier keine vollständigen Kontonummern: nur die letzten 4 Ziffern, nach telefonischer Prüfung.¦Quand la personne s'inscrit (ou se connecte) avec cet e-mail, elle voit le portail employé. N'enregistrez pas ici de numéros de compte complets : seulement les 4 derniers chiffres, après vérification par téléphone.¦Quando si registra (o accede) al sito con quell'email, vedrà il portale dipendenti. Non salvare qui numeri di conto completi: solo le ultime 4 cifre, dopo averle verificate per telefono.
Registro de jornada de la plantilla¦Staff working time record¦Arbeitszeiterfassung des Teams¦Registre du temps de travail du personnel¦Registro orario del personale
Todos los fichajes del mes con hora, modalidad y correcciones aprobadas. Hay que conservarlos 4 años y entregarlos a la plantilla, a sus representantes o a Inspección de Trabajo si lo piden.¦All clock-ins for the month with time, work mode and approved corrections. They must be kept for 4 years and given to staff, their representatives or the Labour Inspectorate on request.¦Alle Erfassungen des Monats mit Uhrzeit, Arbeitsort und genehmigten Korrekturen. Sie sind 4 Jahre aufzubewahren und auf Verlangen dem Team, seinen Vertretern oder der Arbeitsinspektion vorzulegen.¦Tous les pointages du mois avec heure, modalité et corrections approuvées. Ils doivent être conservés 4 ans et remis au personnel, à ses représentants ou à l'Inspection du travail sur demande.¦Tutte le timbrature del mese con ora, modalità e correzioni approvate. Vanno conservate 4 anni e consegnate al personale, ai suoi rappresentanti o all'Ispettorato del lavoro se lo chiedono.
Reglas laborales¦Employment rules¦Arbeitsregeln¦Règles de travail¦Regole di lavoro
Vacaciones (días laborables al año)¦Holidays (working days per year)¦Urlaub (Arbeitstage pro Jahr)¦Congés (jours ouvrés par an)¦Ferie (giorni lavorativi all'anno)
Asuntos propios (días)¦Personal days (days)¦Persönliche Tage (Tage)¦Jours personnels (jours)¦Permessi personali (giorni)
Jornada semanal (horas)¦Weekly hours¦Wochenarbeitszeit (Stunden)¦Durée hebdomadaire (heures)¦Orario settimanale (ore)
Kilometraje (€/km)¦Mileage (€/km)¦Kilometergeld (€/km)¦Kilométrage (€/km)¦Chilometraggio (€/km)
Revisa estas reglas con el convenio colectivo y la gestoría laboral. El año de alta se prorratean.¦Check these rules against the collective agreement and your payroll firm. They are pro-rated in the starting year.¦Prüfe diese Regeln mit dem Tarifvertrag und dem Steuerbüro. Im Eintrittsjahr werden sie anteilig berechnet.¦Vérifiez ces règles avec la convention collective et le cabinet. Elles sont proratisées l'année d'entrée.¦Verifica queste regole con il contratto collettivo e il consulente del lavoro. L'anno di assunzione si calcolano in proporzione.
Nacional¦National¦National¦National¦Nazionale
Illes Balears¦Balearic Islands¦Balearen¦Îles Baléares¦Isole Baleari
Local¦Local¦Lokal¦Local¦Locale
Ámbito¦Scope¦Geltung¦Portée¦Ambito
Añadir festivo¦Add holiday¦Feiertag hinzufügen¦Ajouter un jour férié¦Aggiungi festività
Cargados los festivos oficiales de las Illes Balears de 2026 y 2027 y los locales de Eivissa. Revisa cada año el calendario del BOIB.¦Official Balearic public holidays for 2026 and 2027 and Eivissa's local ones are loaded. Check the BOIB calendar every year.¦Die offiziellen Feiertage der Balearen 2026 und 2027 und die lokalen von Eivissa sind geladen. Prüfe jedes Jahr den Kalender im BOIB.¦Les jours fériés officiels des Baléares 2026 et 2027 et ceux d'Eivissa sont chargés. Vérifiez chaque année le calendrier du BOIB.¦Sono caricate le festività ufficiali delle Baleari 2026 e 2027 e quelle locali di Eivissa. Controlla ogni anno il calendario del BOIB.
Persona dada de alta¦Person added¦Person angelegt¦Personne ajoutée¦Persona aggiunta
Festivo añadido¦Holiday added¦Feiertag hinzugefügt¦Jour férié ajouté¦Festività aggiunta
Corrección aprobada¦Approved correction¦Genehmigte Korrektur¦Correction approuvée¦Correzione approvata
Viaje¦Trip¦Reise¦Voyage¦Viaggio
Deshacer¦Undo¦Rückgängig¦Annuler l'action¦Annulla
Acciones¦Actions¦Aktionen¦Actions¦Azioni
Cancelar reserva¦Cancel booking¦Buchung stornieren¦Annuler la réservation¦Annulla prenotazione
¿Seguro? Pulsa otra vez¦Sure? Click again¦Sicher? Noch einmal klicken¦Sûr ? Cliquez à nouveau¦Sicuro? Clicca di nuovo
Reserva cancelada. ¿Ha sido un error?¦Booking cancelled. Was it a mistake?¦Buchung storniert. War das ein Versehen?¦Réservation annulée. C'était une erreur ?¦Prenotazione annullata. È stato un errore?
Cancelación deshecha. Hemos avisado al cliente.¦Cancellation undone. We've let the client know.¦Stornierung rückgängig gemacht. Wir haben den Kunden informiert.¦Annulation annulée. Nous avons prévenu le client.¦Annullamento revocato. Abbiamo avvisato il cliente.
¿Ha sido un error?¦Was it a mistake?¦War das ein Versehen?¦C'était une erreur ?¦È stato un errore?
Puedes deshacer la cancelación: la reserva volverá a «¦You can undo the cancellation: the booking will go back to "¦Sie können die Stornierung rückgängig machen: Die Buchung kehrt zurück zu „¦Vous pouvez annuler l'annulation : la réservation reviendra à « ¦Puoi revocare l'annullamento: la prenotazione tornerà a «
» y avisaremos al cliente.¦" and we'll let the client know.¦“ und wir informieren den Kunden.¦ » et nous préviendrons le client.¦» e avviseremo il cliente.
Deshacer cancelación¦Undo cancellation¦Stornierung rückgängig machen¦Annuler l'annulation¦Revoca annullamento
No se puede deshacer la cancelación:¦The cancellation can't be undone:¦Die Stornierung kann nicht rückgängig gemacht werden:¦L'annulation ne peut pas être annulée :¦L'annullamento non può essere revocato:
Solo puede deshacerla quien la canceló o V Concierge¦Only whoever cancelled it or V Concierge can undo it¦Nur wer storniert hat oder V Concierge kann das rückgängig machen¦Seule la personne qui l'a annulée ou V Concierge peut revenir en arrière¦Può revocarlo solo chi l'ha annullata o V Concierge
El reembolso ya se ha hecho¦The refund has already been made¦Die Erstattung ist bereits erfolgt¦Le remboursement a déjà été effectué¦Il rimborso è già stato effettuato
La reserva no está cancelada¦The booking isn't cancelled¦Die Buchung ist nicht storniert¦La réservation n'est pas annulée¦La prenotazione non è annullata
La fecha de la reserva ya ha pasado¦The booking date has already passed¦Das Buchungsdatum ist bereits vorbei¦La date de la réservation est déjà passée¦La data della prenotazione è già passata
La oferta last minute ya no está disponible¦The last minute offer is no longer available¦Das Last-Minute-Angebot ist nicht mehr verfügbar¦L'offre last minute n'est plus disponible¦L'offerta last minute non è più disponibile
Esas fechas están bloqueadas en el calendario¦Those dates are blocked in the calendar¦Diese Tage sind im Kalender gesperrt¦Ces dates sont bloquées dans le calendrier¦Quelle date sono bloccate nel calendario
El hueco ya se ha vendido a otra reserva¦The slot has already been sold to another booking¦Der Termin wurde bereits an eine andere Buchung vergeben¦Le créneau a déjà été vendu à une autre réservation¦Lo slot è già stato venduto a un'altra prenotazione
El cliente ya ha usado el saldo que se le devolvió¦The client has already used the balance returned to them¦Der Kunde hat das erstattete Guthaben bereits verwendet¦Le client a déjà utilisé le solde qui lui a été rendu¦Il cliente ha già usato il saldo restituito
Cancelación deshecha¦Cancellation undone¦Stornierung rückgängig gemacht¦Annulation annulée¦Annullamento revocato
Cancelada por la empresa¦Cancelled by the company¦Vom Unternehmen storniert¦Annulée par l'entreprise¦Annullata dall'azienda
@Empresa, CIF, ciudad, usuario, email o gestor¦Company, tax ID, city, user, email or manager¦Firma, Steuernummer, Stadt, Nutzer, E-Mail oder Betreuer¦Entreprise, SIRET/NIF, ville, utilisateur, e-mail ou gestionnaire¦Azienda, P. IVA, città, utente, email o gestore
Cuentas mostradas:¦Accounts shown:¦Angezeigte Konten:¦Comptes affichés :¦Account mostrati:
Ninguna cuenta coincide con la búsqueda.¦No account matches the search.¦Kein Konto entspricht der Suche.¦Aucun compte ne correspond à la recherche.¦Nessun account corrisponde alla ricerca.
Estándar¦Standard¦Standard¦Standard¦Standard
Moderada¦Moderate¦Moderat¦Modérée¦Moderata
Estricta¦Strict¦Streng¦Stricte¦Rigida
Last minute¦Last minute¦Last Minute¦Last minute¦Last minute
Cancelación gratuita hasta 24 h antes. Con menos de 24 h, gastos del 100 %.¦Free cancellation up to 24 h before. With less than 24 h, a 100% fee.¦Kostenlose Stornierung bis 24 Std. vorher. Bei weniger als 24 Std. 100 % Gebühr.¦Annulation gratuite jusqu'à 24 h avant. À moins de 24 h, frais de 100 %.¦Cancellazione gratuita fino a 24 h prima. Con meno di 24 h, penale del 100%.
Cancelación gratuita hasta 48 h antes. De 48 a 24 h, gastos del 50 %. Con menos de 24 h, gastos del 100 %.¦Free cancellation up to 48 h before. From 48 to 24 h, a 50% fee. With less than 24 h, a 100% fee.¦Kostenlose Stornierung bis 48 Std. vorher. Von 48 bis 24 Std. 50 % Gebühr. Bei weniger als 24 Std. 100 % Gebühr.¦Annulation gratuite jusqu'à 48 h avant. De 48 à 24 h, frais de 50 %. À moins de 24 h, frais de 100 %.¦Cancellazione gratuita fino a 48 h prima. Da 48 a 24 h, penale del 50%. Con meno di 24 h, penale del 100%.
Al cliente, V Concierge le aplica en todas las reservas un mínimo de gastos: 50 % con menos de 48 h y 100 % con menos de 24 h. Tú cobras según tu política; la diferencia es para V Concierge.¦For every booking, V Concierge applies a minimum fee to the client: 50% with less than 48 h and 100% with less than 24 h. You are paid according to your policy; the difference goes to V Concierge.¦Bei allen Buchungen berechnet V Concierge dem Kunden eine Mindestgebühr: 50 % bei weniger als 48 Std. und 100 % bei weniger als 24 Std. Sie erhalten den Betrag gemäß Ihrer Richtlinie; die Differenz geht an V Concierge.¦Pour toutes les réservations, V Concierge applique au client des frais minimum : 50 % à moins de 48 h et 100 % à moins de 24 h. Vous êtes payé selon votre politique ; la différence revient à V Concierge.¦Per tutte le prenotazioni, V Concierge applica al cliente una penale minima: 50% con meno di 48 h e 100% con meno di 24 h. Tu incassi secondo la tua politica; la differenza va a V Concierge.
Gastos para V Concierge¦Fee for V Concierge¦Gebühr für V Concierge¦Frais pour V Concierge¦Penale per V Concierge
Cancelación gratuita hasta 7 días antes. De 7 días a 24 h, gastos del 50 %. Con menos de 24 h, gastos del 100 %.¦Free cancellation up to 7 days before. From 7 days to 24 h, a 50% fee. With less than 24 h, a 100% fee.¦Kostenlose Stornierung bis 7 Tage vorher. Von 7 Tagen bis 24 Std. 50 % Gebühr. Bei weniger als 24 Std. 100 % Gebühr.¦Annulation gratuite jusqu'à 7 jours avant. De 7 jours à 24 h, frais de 50 %. À moins de 24 h, frais de 100 %.¦Cancellazione gratuita fino a 7 giorni prima. Da 7 giorni a 24 h, penale del 50%. Con meno di 24 h, penale del 100%.
Cancelación gratuita hasta 30 días antes. De 30 a 7 días, gastos del 50 %. Con menos de 7 días, gastos del 100 %.¦Free cancellation up to 30 days before. From 30 to 7 days, a 50% fee. With less than 7 days, a 100% fee.¦Kostenlose Stornierung bis 30 Tage vorher. Von 30 bis 7 Tagen 50 % Gebühr. Bei weniger als 7 Tagen 100 % Gebühr.¦Annulation gratuite jusqu'à 30 jours avant. De 30 à 7 jours, frais de 50 %. À moins de 7 jours, frais de 100 %.¦Cancellazione gratuita fino a 30 giorni prima. Da 30 a 7 giorni, penale del 50%. Con meno di 7 giorni, penale del 100%.
Oferta last minute: sin reembolso, salvo que cancele el proveedor.¦Last minute offer: non-refundable, unless the provider cancels.¦Last-Minute-Angebot: keine Erstattung, außer der Anbieter storniert.¦Offre last minute : non remboursable, sauf si le prestataire annule.¦Offerta last minute: non rimborsabile, salvo cancellazione del fornitore.
Si cancela el proveedor o V Concierge, te devolvemos todo.¦If the provider or V Concierge cancels, you get everything back.¦Storniert der Anbieter oder V Concierge, erstatten wir alles.¦Si le prestataire ou V Concierge annule, nous vous remboursons tout.¦Se annulla il fornitore o V Concierge, ti rimborsiamo tutto.
Se aplica sola cuando cancela el cliente y los gastos entran en tu liquidación. Si cancelas tú o V Concierge, el cliente recupera todo. Las reservas ya hechas mantienen la política con la que se hicieron.¦It applies automatically when the client cancels, and the fees go into your payout. If you or V Concierge cancel, the client gets everything back. Existing bookings keep the policy they were made with.¦Sie gilt automatisch, wenn der Kunde storniert, und die Gebühren fließen in Ihre Abrechnung. Stornieren Sie oder V Concierge, erhält der Kunde alles zurück. Bestehende Buchungen behalten ihre Richtlinie.¦Elle s'applique automatiquement quand le client annule et les frais entrent dans votre versement. Si vous ou V Concierge annulez, le client récupère tout. Les réservations existantes gardent leur politique.¦Si applica da sola quando annulla il cliente e le penali entrano nella tua liquidazione. Se annulli tu o V Concierge, il cliente recupera tutto. Le prenotazioni esistenti mantengono la loro politica.
Condiciones adicionales (opcional)¦Additional conditions (optional)¦Zusätzliche Bedingungen (optional)¦Conditions supplémentaires (facultatif)¦Condizioni aggiuntive (facoltativo)
@Por ejemplo: con mal tiempo se cambia la fecha sin coste¦For example: in bad weather the date can be changed at no cost¦Zum Beispiel: bei schlechtem Wetter kostenlose Umbuchung¦Par exemple : en cas de mauvais temps, changement de date sans frais¦Per esempio: con maltempo si cambia data senza costi
Gastos para el proveedor¦Fees for the provider¦Gebühren für den Anbieter¦Frais pour le prestataire¦Penali per il fornitore
Devolución¦Refund¦Erstattung¦Remboursement¦Rimborso
Reembolso a la tarjeta¦Card refund¦Erstattung auf die Karte¦Remboursement sur la carte¦Rimborso sulla carta
Reembolsar en Stripe¦Refund in Stripe¦In Stripe erstatten¦Rembourser dans Stripe¦Rimborsa su Stripe
Marcar reembolso hecho¦Mark refund as done¦Erstattung als erledigt markieren¦Marquer le remboursement comme effectué¦Segna rimborso effettuato
¿Cancelar la reserva?¦Cancel the booking?¦Buchung stornieren?¦Annuler la réservation ?¦Annullare la prenotazione?
Política¦Policy¦Richtlinie¦Politique¦Politica
Gastos de cancelación¦Cancellation fee¦Stornogebühr¦Frais d'annulation¦Penale di cancellazione
Sin gastos de cancelación.¦No cancellation fee.¦Keine Stornogebühr.¦Pas de frais d'annulation.¦Nessuna penale di cancellazione.
Te devolvemos¦We'll refund you¦Wir erstatten Ihnen¦Nous vous remboursons¦Ti rimborsiamo
a tu saldo¦to your balance¦auf Ihr Guthaben¦sur votre solde¦sul tuo saldo
a tu tarjeta¦to your card¦auf Ihre Karte¦sur votre carte¦sulla tua carta
No has pagado nada todavía.¦You haven't paid anything yet.¦Sie haben noch nichts bezahlt.¦Vous n'avez encore rien payé.¦Non hai ancora pagato nulla.
Confirmar cancelación¦Confirm cancellation¦Stornierung bestätigen¦Confirmer l'annulation¦Conferma cancellazione
Reserva cancelada¦Booking cancelled¦Buchung storniert¦Réservation annulée¦Prenotazione annullata
Esta reserva no se pagó con Stripe: devuélvelo a mano y márcalo como hecho¦This booking wasn't paid through Stripe: refund it manually and mark it as done¦Diese Buchung wurde nicht über Stripe bezahlt: manuell erstatten und als erledigt markieren¦Cette réservation n'a pas été payée via Stripe : remboursez-la manuellement et marquez-la comme effectuée¦Questa prenotazione non è stata pagata con Stripe: rimborsala a mano e segnala come fatta
Reembolso hecho¦Refund done¦Erstattung erledigt¦Remboursement effectué¦Rimborso effettuato
Reembolso marcado como hecho¦Refund marked as done¦Erstattung als erledigt markiert¦Remboursement marqué comme effectué¦Rimborso segnato come effettuato
Reembolso hecho a mano¦Refund done manually¦Erstattung manuell erledigt¦Remboursement effectué manuellement¦Rimborso effettuato a mano
Sin importe que devolver a la tarjeta¦Nothing to refund to the card¦Kein Betrag auf die Karte zu erstatten¦Rien à rembourser sur la carte¦Nessun importo da rimborsare sulla carta
Solo V Concierge¦Only V Concierge¦Nur V Concierge¦Seulement V Concierge¦Solo V Concierge
Los reembolsos con tarjeta todavía no están activados¦Card refunds aren't enabled yet¦Kartenerstattungen sind noch nicht aktiviert¦Les remboursements par carte ne sont pas encore activés¦I rimborsi con carta non sono ancora attivi
Stripe no ha aceptado el reembolso. Lo revisará V Concierge.¦Stripe didn't accept the refund. V Concierge will review it.¦Stripe hat die Erstattung nicht angenommen. V Concierge prüft das.¦Stripe n'a pas accepté le remboursement. V Concierge va vérifier.¦Stripe non ha accettato il rimborso. Lo verificherà V Concierge.
Las reservas que el cliente cancela con gastos cuentan solo por los gastos.¦Bookings the client cancels with a fee count only for the fee.¦Vom Kunden mit Gebühr stornierte Buchungen zählen nur mit der Gebühr.¦Les réservations annulées par le client avec frais ne comptent que pour les frais.¦Le prenotazioni annullate dal cliente con penale contano solo per la penale.
Trato¦Service¦Service¦Accueil¦Trattamento
Calidad¦Quality¦Qualität¦Qualité¦Qualità
Puntualidad¦Punctuality¦Pünktlichkeit¦Ponctualité¦Puntualità
Excelente¦Excellent¦Ausgezeichnet¦Excellent¦Eccellente
Muy bien¦Very good¦Sehr gut¦Très bien¦Molto bene
Bien¦Good¦Gut¦Bien¦Bene
Regular¦Fair¦Mittelmäßig¦Moyen¦Discreto
Mal¦Poor¦Schlecht¦Mauvais¦Scarso
Falsa o engañosa¦False or misleading¦Falsch oder irreführend¦Fausse ou trompeuse¦Falsa o ingannevole
Ofensiva¦Offensive¦Beleidigend¦Offensante¦Offensiva
Contiene datos personales¦Contains personal data¦Enthält persönliche Daten¦Contient des données personnelles¦Contiene dati personali
No fue cliente¦Wasn't a client¦War kein Kunde¦N'était pas client¦Non era cliente
Spam o publicidad¦Spam or advertising¦Spam oder Werbung¦Spam ou publicité¦Spam o pubblicità
Otro motivo¦Other reason¦Anderer Grund¦Autre motif¦Altro motivo
Mantenida¦Kept¦Beibehalten¦Maintenue¦Mantenuta
Ocultada¦Hidden¦Ausgeblendet¦Masquée¦Nascosta
Oculta¦Hidden¦Ausgeblendet¦Masquée¦Nascosta
Reserva verificada¦Verified booking¦Verifizierte Buchung¦Réservation vérifiée¦Prenotazione verificata
Motivo:¦Reason:¦Grund:¦Motif :¦Motivo:
Respuesta del proveedor¦Provider's reply¦Antwort des Anbieters¦Réponse du prestataire¦Risposta del fornitore
Editar respuesta¦Edit reply¦Antwort bearbeiten¦Modifier la réponse¦Modifica risposta
Responder¦Reply¦Antworten¦Répondre¦Rispondi
Respuesta pública¦Public reply¦Öffentliche Antwort¦Réponse publique¦Risposta pubblica
Publicar respuesta¦Post reply¦Antwort veröffentlichen¦Publier la réponse¦Pubblica risposta
Denunciar¦Report¦Melden¦Signaler¦Segnala
Detalle (opcional)¦Details (optional)¦Details (optional)¦Détails (facultatif)¦Dettagli (facoltativo)
Enviar denuncia¦Send report¦Meldung senden¦Envoyer le signalement¦Invia segnalazione
V Concierge revisa cada denuncia y decide si la opinión se mantiene o se oculta.¦V Concierge reviews every report and decides whether the review stays or is hidden.¦V Concierge prüft jede Meldung und entscheidet, ob die Bewertung bleibt oder ausgeblendet wird.¦V Concierge examine chaque signalement et décide si l'avis reste ou est masqué.¦V Concierge esamina ogni segnalazione e decide se la recensione resta o viene nascosta.
Opiniones verificadas:¦Verified reviews:¦Verifizierte Bewertungen:¦Avis vérifiés :¦Recensioni verificate:
Respuesta publicada¦Reply posted¦Antwort veröffentlicht¦Réponse publiée¦Risposta pubblicata
Denuncia enviada. La revisaremos.¦Report sent. We'll review it.¦Meldung gesendet. Wir prüfen sie.¦Signalement envoyé. Nous allons l'examiner.¦Segnalazione inviata. La esamineremo.
Opiniones¦Reviews¦Bewertungen¦Avis¦Recensioni
@Opiniones¦Reviews¦Bewertungen¦Avis¦Recensioni
Todavía no hay opiniones. Solo pueden opinar los clientes que han completado una reserva.¦No reviews yet. Only clients who have completed a booking can review.¦Noch keine Bewertungen. Nur Kunden mit abgeschlossener Buchung können bewerten.¦Pas encore d'avis. Seuls les clients ayant terminé une réservation peuvent donner leur avis.¦Ancora nessuna recensione. Possono recensire solo i clienti che hanno completato una prenotazione.
Tu opinión¦Your review¦Ihre Bewertung¦Votre avis¦La tua recensione
¿Qué tal fue?¦How was it?¦Wie war es?¦Comment ça s'est passé ?¦Com'è andata?
Puedes corregirla durante 14 días.¦You can edit it for 14 days.¦Sie können sie 14 Tage lang bearbeiten.¦Vous pouvez le modifier pendant 14 jours.¦Puoi modificarla per 14 giorni.
Tu opinión se publica con tu nombre y la inicial del apellido, y ayuda a otros viajeros.¦Your review is published with your first name and surname initial, and helps other travellers.¦Ihre Bewertung wird mit Vornamen und Initiale des Nachnamens veröffentlicht und hilft anderen Reisenden.¦Votre avis est publié avec votre prénom et l'initiale de votre nom, et aide d'autres voyageurs.¦La tua recensione viene pubblicata con nome e iniziale del cognome, e aiuta altri viaggiatori.
Valoración general¦Overall rating¦Gesamtbewertung¦Note globale¦Valutazione generale
Cuéntanos tu experiencia (opcional)¦Tell us about your experience (optional)¦Erzählen Sie von Ihrer Erfahrung (optional)¦Racontez-nous votre expérience (facultatif)¦Raccontaci la tua esperienza (facoltativo)
Guardar cambios¦Save changes¦Änderungen speichern¦Enregistrer les modifications¦Salva modifiche
Publicar opinión¦Post review¦Bewertung veröffentlichen¦Publier l'avis¦Pubblica recensione
¡Gracias por tu opinión!¦Thanks for your review!¦Danke für Ihre Bewertung!¦Merci pour votre avis !¦Grazie per la tua recensione!
Opiniones de clientes con reserva completada. Tu respuesta es pública. Si una opinión es falsa u ofensiva, denúnciala: V Concierge la revisará.¦Reviews from clients with a completed booking. Your reply is public. If a review is false or offensive, report it: V Concierge will review it.¦Bewertungen von Kunden mit abgeschlossener Buchung. Ihre Antwort ist öffentlich. Ist eine Bewertung falsch oder beleidigend, melden Sie sie: V Concierge prüft sie.¦Avis de clients ayant terminé une réservation. Votre réponse est publique. Si un avis est faux ou offensant, signalez-le : V Concierge l'examinera.¦Recensioni di clienti con prenotazione completata. La tua risposta è pubblica. Se una recensione è falsa od offensiva, segnalala: V Concierge la esaminerà.
valoración media¦average rating¦Durchschnittsbewertung¦note moyenne¦valutazione media
opiniones publicadas¦published reviews¦veröffentlichte Bewertungen¦avis publiés¦recensioni pubblicate
sin responder¦unanswered¦unbeantwortet¦sans réponse¦senza risposta
Todavía no tienes opiniones. Llegan cuando los clientes completan sus reservas.¦You have no reviews yet. They arrive when clients complete their bookings.¦Sie haben noch keine Bewertungen. Sie kommen, wenn Kunden ihre Buchungen abschließen.¦Vous n'avez pas encore d'avis. Ils arrivent quand les clients terminent leurs réservations.¦Non hai ancora recensioni. Arrivano quando i clienti completano le prenotazioni.
denuncias pendientes¦pending reports¦offene Meldungen¦signalements en attente¦segnalazioni in sospeso
publicadas¦published¦veröffentlicht¦publiés¦pubblicate
ocultas¦hidden¦ausgeblendet¦masqués¦nascoste
Mostrar¦Show¦Anzeigen¦Afficher¦Mostra
Con denuncias pendientes¦With pending reports¦Mit offenen Meldungen¦Avec signalements en attente¦Con segnalazioni in sospeso
Ocultas¦Hidden¦Ausgeblendet¦Masqués¦Nascoste
Denuncias¦Reports¦Meldungen¦Signalements¦Segnalazioni
@Nota de la decisión (opcional)¦Decision note (optional)¦Notiz zur Entscheidung (optional)¦Note de décision (facultatif)¦Nota della decisione (facoltativa)
Ocultar¦Hide¦Ausblenden¦Masquer¦Nascondi
Mantener publicada¦Keep published¦Veröffentlicht lassen¦Laisser publié¦Mantieni pubblicata
No hay denuncias pendientes.¦No pending reports.¦Keine offenen Meldungen.¦Aucun signalement en attente.¦Nessuna segnalazione in sospeso.
No hay opiniones.¦No reviews.¦Keine Bewertungen.¦Aucun avis.¦Nessuna recensione.
Opinión ocultada¦Review hidden¦Bewertung ausgeblendet¦Avis masqué¦Recensione nascosta
Opinión publicada¦Review published¦Bewertung veröffentlicht¦Avis publié¦Recensione pubblicata
Solo quien hizo la reserva puede valorarla¦Only the person who booked can review it¦Nur wer gebucht hat, kann bewerten¦Seule la personne qui a réservé peut donner son avis¦Solo chi ha prenotato può recensire
Solo se pueden valorar reservas completadas¦Only completed bookings can be reviewed¦Nur abgeschlossene Buchungen können bewertet werden¦Seules les réservations terminées peuvent être évaluées¦Si possono recensire solo prenotazioni completate
Elige de 1 a 5 estrellas¦Choose 1 to 5 stars¦Wählen Sie 1 bis 5 Sterne¦Choisissez de 1 à 5 étoiles¦Scegli da 1 a 5 stelle
No escribas teléfonos ni emails en la opinión¦Don't write phone numbers or emails in the review¦Keine Telefonnummern oder E-Mails in die Bewertung schreiben¦N'écrivez ni téléphone ni e-mail dans l'avis¦Non scrivere telefoni né email nella recensione
Las opiniones se pueden corregir durante 14 días¦Reviews can be edited for 14 days¦Bewertungen können 14 Tage lang bearbeitet werden¦Les avis peuvent être modifiés pendant 14 jours¦Le recensioni si possono modificare per 14 giorni
Solo el proveedor puede responder¦Only the provider can reply¦Nur der Anbieter kann antworten¦Seul le prestataire peut répondre¦Solo il fornitore può rispondere
No escribas teléfonos ni emails en la respuesta¦Don't write phone numbers or emails in the reply¦Keine Telefonnummern oder E-Mails in die Antwort schreiben¦N'écrivez ni téléphone ni e-mail dans la réponse¦Non scrivere telefoni né email nella risposta
Opinión no encontrada¦Review not found¦Bewertung nicht gefunden¦Avis introuvable¦Recensione non trovata
Ya has denunciado esta opinión; la estamos revisando¦You've already reported this review; we're looking into it¦Sie haben diese Bewertung bereits gemeldet; wir prüfen sie¦Vous avez déjà signalé cet avis ; nous l'examinons¦Hai già segnalato questa recensione; la stiamo esaminando
Documentos y fianza¦Documents and deposit¦Dokumente und Kaution¦Documents et caution¦Documenti e cauzione
DNI o pasaporte¦ID card or passport¦Ausweis oder Reisepass¦Carte d'identité ou passeport¦Carta d'identità o passaporto
Carnet de conducir (mínimo 3 años)¦Driving licence (at least 3 years)¦Führerschein (mindestens 3 Jahre)¦Permis de conduire (3 ans minimum)¦Patente di guida (almeno 3 anni)
Titulación náutica¦Boating licence¦Bootsführerschein¦Permis bateau¦Patente nautica
Lista de huéspedes (registro de viajeros)¦Guest list (traveller register)¦Gästeliste (Reisendenregister)¦Liste des voyageurs (registre)¦Elenco ospiti (registro viaggiatori)
Pendiente de revisar¦Awaiting review¦Wird geprüft¦En attente de vérification¦In attesa di verifica
Validado¦Approved¦Bestätigt¦Validé¦Convalidato
Sin fianza¦No deposit¦Keine Kaution¦Sans caution¦Senza cauzione
Retenida¦Held¦Reserviert¦Bloquée¦Trattenuta
Liberada¦Released¦Freigegeben¦Libérée¦Svincolata
Daños cobrados¦Damage charged¦Schäden berechnet¦Dommages facturés¦Danni addebitati
Número¦Number¦Nummer¦Numéro¦Numero
Nacionalidad¦Nationality¦Staatsangehörigkeit¦Nationalité¦Nazionalità
Nacimiento¦Date of birth¦Geburtsdatum¦Naissance¦Nascita
Firmado por¦Signed by¦Unterschrieben von¦Signé par¦Firmato da
Ver contrato¦View contract¦Vertrag ansehen¦Voir le contrat¦Vedi contratto
Ver archivo¦View file¦Datei ansehen¦Voir le fichier¦Vedi file
Expedido:¦Issued:¦Ausgestellt:¦Délivré :¦Rilasciato:
@Motivo del rechazo¦Reason for rejection¦Ablehnungsgrund¦Motif du refus¦Motivo del rifiuto
Subir otra vez¦Upload again¦Erneut hochladen¦Envoyer à nouveau¦Carica di nuovo
Subir foto o PDF¦Upload photo or PDF¦Foto oder PDF hochladen¦Envoyer une photo ou un PDF¦Carica foto o PDF
Fecha de expedición¦Issue date¦Ausstellungsdatum¦Date de délivrance¦Data di rilascio
Obligatorio para alojamientos (registro de viajeros). Solo lo ven el proveedor y V Concierge.¦Required for accommodation (traveller register). Only the provider and V Concierge can see it.¦Pflicht für Unterkünfte (Reisendenregister). Nur der Anbieter und V Concierge sehen sie.¦Obligatoire pour les hébergements (registre des voyageurs). Seuls le prestataire et V Concierge la voient.¦Obbligatorio per gli alloggi (registro viaggiatori). Lo vedono solo il fornitore e V Concierge.
Añadir huésped¦Add guest¦Gast hinzufügen¦Ajouter un voyageur¦Aggiungi ospite
Guardar lista¦Save list¦Liste speichern¦Enregistrer la liste¦Salva elenco
Número de documento¦Document number¦Dokumentnummer¦Numéro du document¦Numero del documento
Fecha de nacimiento¦Date of birth¦Geburtsdatum¦Date de naissance¦Data di nascita
DNI¦ID card¦Personalausweis¦Carte d'identité¦Carta d'identità
NIE¦Foreigner ID (NIE)¦Ausländer-ID (NIE)¦Carte d'étranger (NIE)¦Codice stranieri (NIE)
Pasaporte¦Passport¦Reisepass¦Passeport¦Passaporto
He leído el contrato y lo acepto¦I have read the contract and accept it¦Ich habe den Vertrag gelesen und akzeptiere ihn¦J'ai lu le contrat et je l'accepte¦Ho letto il contratto e lo accetto
Firmar el contrato¦Sign the contract¦Vertrag unterschreiben¦Signer le contrat¦Firma il contratto
Retención en tarjeta¦Card hold¦Kartenreservierung¦Blocage sur la carte¦Blocco sulla carta
Registrada a mano¦Recorded manually¦Manuell erfasst¦Enregistrée manuellement¦Registrata a mano
caduca el¦expires on¦läuft ab am¦expire le¦scade il
Cargo por daños:¦Damage charge:¦Schadensbelastung:¦Frais de dommages :¦Addebito per danni:
No es un cargo: el importe se retiene en tu tarjeta y se libera después de la devolución si no hay daños. Se deja en los 6 días anteriores al servicio, con la reserva pagada.¦It's not a charge: the amount is held on your card and released after the return if there's no damage. You leave it in the 6 days before the service, once the booking is paid.¦Keine Belastung: Der Betrag wird auf Ihrer Karte reserviert und nach der Rückgabe freigegeben, wenn es keine Schäden gibt. Sie hinterlegen ihn in den 6 Tagen vor dem Service, wenn die Buchung bezahlt ist.¦Ce n'est pas un débit : le montant est bloqué sur votre carte et libéré après la restitution s'il n'y a pas de dommages. Vous la laissez dans les 6 jours précédant le service, réservation payée.¦Non è un addebito: l'importo viene bloccato sulla tua carta e svincolato dopo la restituzione se non ci sono danni. Si lascia nei 6 giorni prima del servizio, con la prenotazione pagata.
Dejar la fianza con tarjeta¦Leave the deposit by card¦Kaution per Karte hinterlegen¦Laisser la caution par carte¦Lascia la cauzione con carta
Registrar fianza recibida (efectivo o transferencia)¦Record deposit received (cash or transfer)¦Erhaltene Kaution erfassen (bar oder Überweisung)¦Enregistrer la caution reçue (espèces ou virement)¦Registra cauzione ricevuta (contanti o bonifico)
Liberar la fianza¦Release the deposit¦Kaution freigeben¦Libérer la caution¦Svincola la cauzione
Daños (€)¦Damage (€)¦Schäden (€)¦Dommages (€)¦Danni (€)
@Rayón en la puerta, falta combustible…¦Scratch on the door, missing fuel…¦Kratzer an der Tür, fehlender Kraftstoff…¦Rayure sur la porte, carburant manquant…¦Graffio sulla porta, manca carburante…
Cobrar daños¦Charge damage¦Schäden berechnen¦Facturer les dommages¦Addebita danni
Entrega y devolución¦Delivery and return¦Übergabe und Rückgabe¦Remise et restitution¦Consegna e restituzione
Entrega¦Delivery¦Übergabe¦Remise¦Consegna
Sin registrar¦Not recorded¦Nicht erfasst¦Non enregistré¦Non registrato
Km:¦Km:¦Km:¦Km :¦Km:
Combustible:¦Fuel:¦Kraftstoff:¦Carburant :¦Carburante:
Foto¦Photo¦Foto¦Photo¦Foto
Corregir¦Correct¦Korrigieren¦Corriger¦Correggi
Km¦Km¦Km¦Km¦Km
Combustible¦Fuel¦Kraftstoff¦Carburant¦Carburante
Notas (estado, daños, faltas)¦Notes (condition, damage, missing items)¦Notizen (Zustand, Schäden, Fehlendes)¦Notes (état, dommages, manques)¦Note (stato, danni, mancanze)
Documento enviado¦Document sent¦Dokument gesendet¦Document envoyé¦Documento inviato
Lista de huéspedes guardada¦Guest list saved¦Gästeliste gespeichert¦Liste des voyageurs enregistrée¦Elenco ospiti salvato
Documento validado¦Document approved¦Dokument bestätigt¦Document validé¦Documento convalidato
Documento rechazado¦Document rejected¦Dokument abgelehnt¦Document refusé¦Documento rifiutato
Entrega registrada¦Delivery recorded¦Übergabe erfasst¦Remise enregistrée¦Consegna registrata
Devolución registrada¦Return recorded¦Rückgabe erfasst¦Restitution enregistrée¦Restituzione registrata
Fianza registrada¦Deposit recorded¦Kaution erfasst¦Caution enregistrée¦Cauzione registrata
Fianza liberada¦Deposit released¦Kaution freigegeben¦Caution libérée¦Cauzione svincolata
Fianza recibida (registrada a mano)¦Deposit received (recorded manually)¦Kaution erhalten (manuell erfasst)¦Caution reçue (enregistrée manuellement)¦Cauzione ricevuta (registrata a mano)
Fianza retenida en la tarjeta¦Deposit held on the card¦Kaution auf der Karte reserviert¦Caution bloquée sur la carte¦Cauzione bloccata sulla carta
La fianza se retiene en la tarjeta del cliente (no se cobra) en los 6 días anteriores al servicio. Validas los documentos, registras la entrega y la devolución y liberas la fianza o cobras daños desde cada reserva.¦The deposit is held on the client's card (not charged) in the 6 days before the service. You approve the documents, record delivery and return, and release the deposit or charge damage from each booking.¦Die Kaution wird in den 6 Tagen vor dem Service auf der Karte des Kunden reserviert (nicht belastet). In jeder Buchung bestätigen Sie die Dokumente, erfassen Übergabe und Rückgabe und geben die Kaution frei oder berechnen Schäden.¦La caution est bloquée sur la carte du client (non débitée) dans les 6 jours précédant le service. Depuis chaque réservation, vous validez les documents, enregistrez la remise et la restitution, et libérez la caution ou facturez les dommages.¦La cauzione viene bloccata sulla carta del cliente (non addebitata) nei 6 giorni prima del servizio. Da ogni prenotazione convalidi i documenti, registri consegna e restituzione e svincoli la cauzione o addebiti i danni.
Fianza (€, 0 = sin fianza)¦Deposit (€, 0 = none)¦Kaution (€, 0 = keine)¦Caution (€, 0 = aucune)¦Cauzione (€, 0 = nessuna)
Documentos que pides al cliente¦Documents you ask the client for¦Dokumente, die Sie vom Kunden verlangen¦Documents demandés au client¦Documenti richiesti al cliente
Solo el cliente puede entregar documentos¦Only the client can submit documents¦Nur der Kunde kann Dokumente einreichen¦Seul le client peut fournir des documents¦Solo il cliente può consegnare documenti
La reserva ya no admite documentos¦This booking no longer accepts documents¦Diese Buchung nimmt keine Dokumente mehr an¦Cette réservation n'accepte plus de documents¦La prenotazione non accetta più documenti
Este servicio no pide ese documento¦This service doesn't require that document¦Dieser Service verlangt dieses Dokument nicht¦Ce service ne demande pas ce document¦Questo servizio non richiede quel documento
Sube el archivo del documento¦Upload the document file¦Laden Sie die Datei des Dokuments hoch¦Envoyez le fichier du document¦Carica il file del documento
Indica la fecha de expedición del carnet¦Enter the licence issue date¦Geben Sie das Ausstellungsdatum des Führerscheins an¦Indiquez la date de délivrance du permis¦Indica la data di rilascio della patente
El carnet debe tener al menos 3 años de antigüedad¦The licence must be at least 3 years old¦Der Führerschein muss mindestens 3 Jahre alt sein¦Le permis doit avoir au moins 3 ans¦La patente deve avere almeno 3 anni
Añade al menos un huésped¦Add at least one guest¦Fügen Sie mindestens einen Gast hinzu¦Ajoutez au moins un voyageur¦Aggiungi almeno un ospite
Cada huésped necesita nombre y número de documento¦Each guest needs a name and document number¦Jeder Gast braucht Namen und Dokumentnummer¦Chaque voyageur doit avoir un nom et un numéro de document¦Ogni ospite deve avere nome e numero di documento
Solo el proveedor valida los documentos¦Only the provider approves documents¦Nur der Anbieter bestätigt Dokumente¦Seul le prestataire valide les documents¦Solo il fornitore convalida i documenti
Indica el motivo del rechazo¦Give the reason for rejection¦Geben Sie den Ablehnungsgrund an¦Indiquez le motif du refus¦Indica il motivo del rifiuto
Solo el proveedor registra la entrega y la devolución¦Only the provider records delivery and return¦Nur der Anbieter erfasst Übergabe und Rückgabe¦Seul le prestataire enregistre la remise et la restitution¦Solo il fornitore registra consegna e restituzione
La reserva tiene que estar pagada¦The booking has to be paid¦Die Buchung muss bezahlt sein¦La réservation doit être payée¦La prenotazione deve essere pagata
Registra primero la entrega¦Record the delivery first¦Erfassen Sie zuerst die Übergabe¦Enregistrez d'abord la remise¦Registra prima la consegna
Los km de devolución no pueden ser menos que los de entrega¦Return km can't be lower than delivery km¦Die Rückgabe-km dürfen nicht unter den Übergabe-km liegen¦Les km au retour ne peuvent pas être inférieurs à ceux de la remise¦I km alla restituzione non possono essere inferiori a quelli alla consegna
Solo el proveedor gestiona la fianza¦Only the provider manages the deposit¦Nur der Anbieter verwaltet die Kaution¦Seul le prestataire gère la caution¦Solo il fornitore gestisce la cauzione
No hay ninguna fianza retenida¦There's no deposit held¦Es ist keine Kaution reserviert¦Aucune caution n'est bloquée¦Nessuna cauzione bloccata
El importe de los daños tiene que estar entre 0 y la fianza¦The damage amount must be between 0 and the deposit¦Der Schadensbetrag muss zwischen 0 und der Kaution liegen¦Le montant des dommages doit être compris entre 0 et la caution¦L'importo dei danni deve essere tra 0 e la cauzione
Explica el motivo del cargo¦Explain the reason for the charge¦Erläutern Sie den Grund der Belastung¦Expliquez le motif du débit¦Spiega il motivo dell'addebito
La retención de fianzas con tarjeta todavía no está activada¦Card deposit holds aren't enabled yet¦Kautionsreservierungen per Karte sind noch nicht aktiviert¦Le blocage de caution par carte n'est pas encore activé¦Il blocco della cauzione con carta non è ancora attivo
La fianza se deja en los 6 días anteriores al servicio¦The deposit is left in the 6 days before the service¦Die Kaution wird in den 6 Tagen vor dem Service hinterlegt¦La caution se laisse dans les 6 jours précédant le service¦La cauzione si lascia nei 6 giorni prima del servizio
Primero hay que pagar la reserva¦The booking must be paid first¦Zuerst muss die Buchung bezahlt werden¦La réservation doit d'abord être payée¦Prima bisogna pagare la prenotazione
Stripe no ha aceptado la operación. Puede que la retención haya caducado.¦Stripe didn't accept the operation. The hold may have expired.¦Stripe hat den Vorgang nicht angenommen. Die Reservierung ist möglicherweise abgelaufen.¦Stripe n'a pas accepté l'opération. Le blocage a peut-être expiré.¦Stripe non ha accettato l'operazione. Il blocco potrebbe essere scaduto.
El archivo pesa más de 10 MB¦The file is larger than 10 MB¦Die Datei ist größer als 10 MB¦Le fichier dépasse 10 Mo¦Il file supera i 10 MB
Enviada¦Sent¦Gesendet¦Envoyée¦Inviata
Aceptada¦Accepted¦Angenommen¦Acceptée¦Accettata
Cambios pedidos¦Changes requested¦Änderungen angefragt¦Modifications demandées¦Modifiche richieste
Sustituida¦Superseded¦Ersetzt¦Remplacée¦Sostituita
Catálogo¦Catalogue¦Katalog¦Catalogue¦Catalogo
Honorarios de gestión¦Management fee¦Bearbeitungsgebühr¦Frais de gestion¦Onorari di gestione
Total del viaje¦Trip total¦Gesamtpreis der Reise¦Total du voyage¦Totale del viaggio
Válida hasta el¦Valid until¦Gültig bis¦Valable jusqu'au¦Valida fino al
Comentario del cliente:¦Client's comment:¦Kommentar des Kunden:¦Commentaire du client :¦Commento del cliente:
Ver el viaje¦View the trip¦Reise ansehen¦Voir le voyage¦Vedi il viaggio
Viaje a medida¦Tailor-made trip¦Maßgeschneiderte Reise¦Voyage sur mesure¦Viaggio su misura
Lo que pediste¦What you asked for¦Ihre Anfrage¦Votre demande¦Cosa hai chiesto
Estamos preparando tu propuesta. Te avisaremos en cuanto esté lista.¦We're preparing your proposal. We'll let you know as soon as it's ready.¦Wir bereiten Ihr Angebot vor. Wir melden uns, sobald es fertig ist.¦Nous préparons votre proposition. Nous vous préviendrons dès qu'elle sera prête.¦Stiamo preparando la tua proposta. Ti avviseremo appena è pronta.
Tu propuesta¦Your proposal¦Ihr Angebot¦Votre proposition¦La tua proposta
¿Qué te parece?¦What do you think?¦Wie finden Sie es?¦Qu'en pensez-vous ?¦Cosa ne pensi?
Al aceptar se crea tu viaje con todas las reservas y podrás pagarlo de una vez. Si quieres cambiar algo, cuéntanoslo y te enviamos una nueva versión.¦When you accept, your trip is created with all its bookings and you can pay for it in one go. If you'd like to change anything, tell us and we'll send you a new version.¦Mit der Annahme wird Ihre Reise mit allen Buchungen angelegt und Sie können sie auf einmal bezahlen. Wenn Sie etwas ändern möchten, sagen Sie es uns und wir senden eine neue Version.¦En acceptant, votre voyage est créé avec toutes les réservations et vous pouvez le payer en une fois. Si vous souhaitez modifier quelque chose, dites-le-nous et nous enverrons une nouvelle version.¦Accettando si crea il viaggio con tutte le prenotazioni e potrai pagarlo in un'unica volta. Se vuoi cambiare qualcosa, dicci e ti invieremo una nuova versione.
Comentario (opcional para aceptar)¦Comment (optional to accept)¦Kommentar (für die Annahme optional)¦Commentaire (facultatif pour accepter)¦Commento (facoltativo per accettare)
Aceptar la propuesta¦Accept the proposal¦Angebot annehmen¦Accepter la proposition¦Accetta la proposta
Pedir cambios¦Request changes¦Änderungen anfragen¦Demander des modifications¦Chiedi modifiche
Hemos recibido tus cambios. Te enviaremos una nueva versión.¦We've received your changes. We'll send you a new version.¦Wir haben Ihre Änderungen erhalten. Wir senden Ihnen eine neue Version.¦Nous avons bien reçu vos modifications. Nous vous enverrons une nouvelle version.¦Abbiamo ricevuto le tue modifiche. Ti invieremo una nuova versione.
Versiones anteriores¦Previous versions¦Frühere Versionen¦Versions précédentes¦Versioni precedenti
¡Propuesta aceptada! Ya puedes pagar tu viaje.¦Proposal accepted! You can now pay for your trip.¦Angebot angenommen! Sie können Ihre Reise jetzt bezahlen.¦Proposition acceptée ! Vous pouvez maintenant payer votre voyage.¦Proposta accettata! Ora puoi pagare il tuo viaggio.
Cambios enviados¦Changes sent¦Änderungen gesendet¦Modifications envoyées¦Modifiche inviate
Estamos confirmando tu pago. Puede tardar unos segundos.¦We're confirming your payment. It may take a few seconds.¦Wir bestätigen Ihre Zahlung. Das kann ein paar Sekunden dauern.¦Nous confirmons votre paiement. Cela peut prendre quelques secondes.¦Stiamo confermando il pagamento. Può richiedere qualche secondo.
Un solo pago para todo el viaje. Pago seguro con Stripe.¦A single payment for the whole trip. Secure payment with Stripe.¦Eine einzige Zahlung für die ganze Reise. Sichere Zahlung mit Stripe.¦Un seul paiement pour tout le voyage. Paiement sécurisé avec Stripe.¦Un unico pagamento per tutto il viaggio. Pagamento sicuro con Stripe.
Viaje pagado¦Trip paid¦Reise bezahlt¦Voyage payé¦Viaggio pagato
Las reservas están confirmadas.¦The bookings are confirmed.¦Die Buchungen sind bestätigt.¦Les réservations sont confirmées.¦Le prenotazioni sono confermate.
Reservas del viaje¦Trip bookings¦Buchungen der Reise¦Réservations du voyage¦Prenotazioni del viaggio
Esta reserva forma parte de un viaje a medida y se paga con el viaje.¦This booking is part of a tailor-made trip and is paid with the trip.¦Diese Buchung gehört zu einer maßgeschneiderten Reise und wird mit der Reise bezahlt.¦Cette réservation fait partie d'un voyage sur mesure et se paie avec le voyage.¦Questa prenotazione fa parte di un viaggio su misura e si paga con il viaggio.
Solicitud no encontrada¦Request not found¦Anfrage nicht gefunden¦Demande introuvable¦Richiesta non trovata
Viaje no encontrado¦Trip not found¦Reise nicht gefunden¦Voyage introuvable¦Viaggio non trovato
Solo el cliente puede responder¦Only the client can respond¦Nur der Kunde kann antworten¦Seul le client peut répondre¦Solo il cliente può rispondere
Esta propuesta ya no está abierta¦This proposal is no longer open¦Dieses Angebot ist nicht mehr offen¦Cette proposition n'est plus ouverte¦Questa proposta non è più aperta
Cuéntanos qué quieres cambiar¦Tell us what you'd like to change¦Sagen Sie uns, was Sie ändern möchten¦Dites-nous ce que vous souhaitez modifier¦Dicci cosa vuoi cambiare
La propuesta ha caducado: pide una nueva versión¦The proposal has expired: ask for a new version¦Das Angebot ist abgelaufen: Fordern Sie eine neue Version an¦La proposition a expiré : demandez une nouvelle version¦La proposta è scaduta: chiedi una nuova versione
Este viaje no está pendiente de pago¦This trip isn't awaiting payment¦Diese Reise wartet nicht auf Zahlung¦Ce voyage n'est pas en attente de paiement¦Questo viaggio non è in attesa di pagamento
Versión¦Version¦Version¦Version¦Versione
borrador¦draft¦Entwurf¦brouillon¦bozza
Nueva versión¦New version¦Neue Version¦Nouvelle version¦Nuova versione
Válida hasta¦Valid until¦Gültig bis¦Valable jusqu'au¦Valida fino al
@Fin de semana de aniversario en Ibiza¦Anniversary weekend in Ibiza¦Jubiläumswochenende auf Ibiza¦Week-end d'anniversaire à Ibiza¦Weekend di anniversario a Ibiza
Presentación para el cliente¦Introduction for the client¦Einleitung für den Kunden¦Présentation pour le client¦Presentazione per il cliente
Precio unitario (€)¦Unit price (€)¦Einzelpreis (€)¦Prix unitaire (€)¦Prezzo unitario (€)
Añadir servicio del catálogo¦Add catalogue service¦Katalogservice hinzufügen¦Ajouter un service du catalogue¦Aggiungi servizio del catalogo
Añadir línea libre¦Add free line¦Freie Zeile hinzufügen¦Ajouter une ligne libre¦Aggiungi riga libera
Honorarios de gestión (€)¦Management fee (€)¦Bearbeitungsgebühr (€)¦Frais de gestion (€)¦Onorari di gestione (€)
Las líneas del catálogo se convierten en reservas de cada proveedor cuando el cliente acepta. Las líneas libres y los honorarios los gestiona V Concierge.¦Catalogue lines become bookings with each provider when the client accepts. Free lines and the fee are handled by V Concierge.¦Katalogzeilen werden bei Annahme zu Buchungen beim jeweiligen Anbieter. Freie Zeilen und die Gebühr verwaltet V Concierge.¦Les lignes du catalogue deviennent des réservations auprès de chaque prestataire quand le client accepte. Les lignes libres et les frais sont gérés par V Concierge.¦Le righe del catalogo diventano prenotazioni presso ciascun fornitore quando il cliente accetta. Le righe libere e gli onorari li gestisce V Concierge.
Guardar borrador¦Save draft¦Entwurf speichern¦Enregistrer le brouillon¦Salva bozza
Guardar y enviar al cliente¦Save and send to the client¦Speichern und an den Kunden senden¦Enregistrer et envoyer au client¦Salva e invia al cliente
Nueva versión a partir de la última¦New version based on the latest¦Neue Version auf Basis der letzten¦Nouvelle version à partir de la dernière¦Nuova versione a partire dall'ultima
Preparar la propuesta¦Prepare the proposal¦Angebot vorbereiten¦Préparer la proposition¦Prepara la proposta
Propuesta enviada al cliente¦Proposal sent to the client¦Angebot an den Kunden gesendet¦Proposition envoyée au client¦Proposta inviata al cliente
Borrador guardado¦Draft saved¦Entwurf gespeichert¦Brouillon enregistré¦Bozza salvata
Propuesta y viaje¦Proposal and trip¦Angebot und Reise¦Proposition et voyage¦Proposta e viaggio
Marcar el viaje como pagado¦Mark the trip as paid¦Reise als bezahlt markieren¦Marquer le voyage comme payé¦Segna il viaggio come pagato
Pago registrado a mano por V Concierge¦Payment recorded manually by V Concierge¦Zahlung manuell von V Concierge erfasst¦Paiement enregistré manuellement par V Concierge¦Pagamento registrato a mano da V Concierge
Solo V Concierge o el gestor asignado¦Only V Concierge or the assigned manager¦Nur V Concierge oder der zuständige Betreuer¦Seulement V Concierge ou le gestionnaire assigné¦Solo V Concierge o il gestore assegnato
Añade al menos una línea¦Add at least one line¦Fügen Sie mindestens eine Zeile hinzu¦Ajoutez au moins une ligne¦Aggiungi almeno una riga
Solo se puede editar un borrador; crea una nueva versión¦Only a draft can be edited; create a new version¦Nur ein Entwurf kann bearbeitet werden; erstellen Sie eine neue Version¦Seul un brouillon peut être modifié ; créez une nouvelle version¦Si può modificare solo una bozza; crea una nuova versione
Esta versión ya se envió¦This version has already been sent¦Diese Version wurde bereits gesendet¦Cette version a déjà été envoyée¦Questa versione è già stata inviata
Servicio del catálogo¦Catalogue service¦Katalogservice¦Service du catalogue¦Servizio del catalogo
Línea libre¦Free line¦Freie Zeile¦Ligne libre¦Riga libera
Mis viajes¦My trips¦Meine Reisen¦Mes voyages¦I miei viaggi
Vuelo¦Flight¦Flug¦Vol¦Volo
Alojamiento¦Accommodation¦Unterkunft¦Hébergement¦Alloggio
Traslado¦Transfer¦Transfer¦Transfert¦Transfer
Restaurante¦Restaurant¦Restaurant¦Restaurant¦Ristorante
Durante todo el viaje¦Throughout the trip¦Während der ganzen Reise¦Pendant tout le voyage¦Per tutto il viaggio
Plan propio¦Own plan¦Eigener Plan¦Activité ajoutée¦Piano personale
Ver en el mapa¦View on the map¦Auf der Karte ansehen¦Voir sur la carte¦Vedi sulla mappa
Día libre.¦Free day.¦Freier Tag.¦Journée libre.¦Giornata libera.
Ideas para este día:¦Ideas for this day:¦Ideen für diesen Tag:¦Idées pour cette journée :¦Idee per questo giorno:
+ Añadir un plan este día¦+ Add a plan for this day¦+ Plan für diesen Tag hinzufügen¦+ Ajouter une activité ce jour-là¦+ Aggiungi un piano per questo giorno
reserva¦booking¦Buchung¦réservation¦prenotazione
reservas¦bookings¦Buchungen¦réservations¦prenotazioni
Volver a Mis viajes¦Back to My trips¦Zurück zu Meine Reisen¦Retour à Mes voyages¦Torna a I miei viaggi
← Mis viajes¦← My trips¦← Meine Reisen¦← Mes voyages¦← I miei viaggi
← Mi cuenta¦← My account¦← Mein Konto¦← Mon compte¦← Il mio account
Organiza tu viaje día a día: tus reservas y entradas aparecen solas, y puedes añadir vuelos, alojamiento, traslados, restaurantes o notas. Compártelo con quien viaja contigo y llévalo a tu calendario.¦Plan your trip day by day: your bookings and tickets appear automatically, and you can add flights, accommodation, transfers, restaurants or notes. Share it with the people travelling with you and add it to your calendar.¦Plane deine Reise Tag für Tag: Deine Buchungen und Tickets erscheinen automatisch, und du kannst Flüge, Unterkünfte, Transfers, Restaurants oder Notizen hinzufügen. Teile sie mit deinen Mitreisenden und übernimm sie in deinen Kalender.¦Organisez votre voyage jour par jour : vos réservations et billets apparaissent automatiquement, et vous pouvez ajouter vols, hébergement, transferts, restaurants ou notes. Partagez-le avec vos compagnons de voyage et ajoutez-le à votre agenda.¦Organizza il tuo viaggio giorno per giorno: prenotazioni e biglietti compaiono da soli, e puoi aggiungere voli, alloggio, transfer, ristoranti o note. Condividilo con chi viaggia con te e portalo nel tuo calendario.
Reservas próximas que no están en ningún viaje:¦Upcoming bookings not in any trip:¦Anstehende Buchungen ohne Reise:¦Réservations à venir hors de vos voyages :¦Prenotazioni in arrivo non incluse in nessun viaggio:
Crear un viaje con esas fechas¦Create a trip with those dates¦Reise mit diesen Daten erstellen¦Créer un voyage à ces dates¦Crea un viaggio con queste date
Próximos¦Upcoming¦Anstehend¦À venir¦In arrivo
Anteriores¦Past¦Vergangen¦Passés¦Passati
Nuevo viaje¦New trip¦Neue Reise¦Nouveau voyage¦Nuovo viaggio
Nombre del viaje¦Trip name¦Name der Reise¦Nom du voyage¦Nome del viaggio
@Por ejemplo: Ibiza en familia¦For example: Ibiza with the family¦Zum Beispiel: Ibiza mit der Familie¦Par exemple : Ibiza en famille¦Per esempio: Ibiza in famiglia
Crear viaje¦Create trip¦Reise erstellen¦Créer le voyage¦Crea viaggio
Máximo 60 días.¦Up to 60 days.¦Höchstens 60 Tage.¦60 jours maximum.¦Massimo 60 giorni.
planes propios¦own plans¦eigene Pläne¦activités ajoutées¦piani personali
Compartido¦Shared¦Geteilt¦Partagé¦Condiviso
Aún no tienes viajes. Crea uno con las fechas de tu estancia.¦You have no trips yet. Create one with the dates of your stay.¦Du hast noch keine Reisen. Erstelle eine mit den Daten deines Aufenthalts.¦Vous n'avez pas encore de voyage. Créez-en un avec les dates de votre séjour.¦Non hai ancora viaggi. Creane uno con le date del tuo soggiorno.
La fecha de fin no puede ser anterior a la de inicio¦The end date cannot be before the start date¦Das Enddatum darf nicht vor dem Startdatum liegen¦La date de fin ne peut pas précéder la date de début¦La data di fine non può essere precedente a quella di inizio
Un viaje puede durar como máximo 60 días¦A trip can last up to 60 days¦Eine Reise darf höchstens 60 Tage dauern¦Un voyage peut durer 60 jours maximum¦Un viaggio può durare al massimo 60 giorni
Añadir un plan¦Add a plan¦Plan hinzufügen¦Ajouter une activité¦Aggiungi un piano
Exportar al calendario¦Export to calendar¦In den Kalender exportieren¦Exporter vers l'agenda¦Esporta nel calendario
Compartir¦Share¦Teilen¦Partager¦Condividi
Editar el viaje¦Edit the trip¦Reise bearbeiten¦Modifier le voyage¦Modifica il viaggio
Notas del viaje¦Trip notes¦Notizen zur Reise¦Notes du voyage¦Note del viaggio
Borrar el viaje¦Delete the trip¦Reise löschen¦Supprimer le voyage¦Elimina il viaggio
Se borrarán el viaje y sus planes propios. Tus reservas y entradas no se tocan.¦The trip and its own plans will be deleted. Your bookings and tickets are not affected.¦Die Reise und ihre eigenen Pläne werden gelöscht. Deine Buchungen und Tickets bleiben unverändert.¦Le voyage et ses activités ajoutées seront supprimés. Vos réservations et billets ne sont pas touchés.¦Verranno eliminati il viaggio e i suoi piani personali. Prenotazioni e biglietti restano invariati.
Nuevo plan¦New plan¦Neuer Plan¦Nouvelle activité¦Nuovo piano
Editar el plan¦Edit the plan¦Plan bearbeiten¦Modifier l'activité¦Modifica il piano
@Por ejemplo: Vuelo IB 1234 Madrid → Ibiza¦For example: Flight IB 1234 Madrid → Ibiza¦Zum Beispiel: Flug IB 1234 Madrid → Ibiza¦Par exemple : Vol IB 1234 Madrid → Ibiza¦Per esempio: Volo IB 1234 Madrid → Ibiza
Hasta el día (opcional)¦Until (optional)¦Bis zum Tag (optional)¦Jusqu'au (facultatif)¦Fino al giorno (facoltativo)
Hasta la hora¦Until time¦Bis Uhrzeit¦Jusqu'à¦Fino alle ore
Lugar o dirección¦Place or address¦Ort oder Adresse¦Lieu ou adresse¦Luogo o indirizzo
@Para verlo en el mapa¦To see it on the map¦Um es auf der Karte zu sehen¦Pour le voir sur la carte¦Per vederlo sulla mappa
Código de reserva¦Booking reference¦Buchungscode¦Code de réservation¦Codice di prenotazione
Detalles¦Details¦Details¦Détails¦Dettagli
Guardar el plan¦Save the plan¦Plan speichern¦Enregistrer l'activité¦Salva il piano
Plan borrado¦Plan deleted¦Plan gelöscht¦Activité supprimée¦Piano eliminato
El final no puede ser anterior al inicio¦The end cannot be before the start¦Das Ende darf nicht vor dem Beginn liegen¦La fin ne peut pas précéder le début¦La fine non può essere precedente all'inizio
Plan añadido al viaje¦Plan added to the trip¦Plan zur Reise hinzugefügt¦Activité ajoutée au voyage¦Piano aggiunto al viaggio
Calendario descargado: ábrelo para añadirlo a tu calendario¦Calendar downloaded: open it to add it to your calendar¦Kalender heruntergeladen: Öffne ihn, um ihn deinem Kalender hinzuzufügen¦Agenda téléchargé : ouvrez-le pour l'ajouter à votre agenda¦Calendario scaricato: aprilo per aggiungerlo al tuo calendario
Viaje guardado¦Trip saved¦Reise gespeichert¦Voyage enregistré¦Viaggio salvato
Viaje borrado¦Trip deleted¦Reise gelöscht¦Voyage supprimé¦Viaggio eliminato
Quien tenga este enlace verá el viaje día a día, sin precios ni datos de pago.¦Anyone with this link will see the trip day by day, without prices or payment details.¦Wer diesen Link hat, sieht die Reise Tag für Tag, ohne Preise oder Zahlungsdaten.¦Toute personne disposant de ce lien verra le voyage jour par jour, sans prix ni données de paiement.¦Chi ha questo link vedrà il viaggio giorno per giorno, senza prezzi né dati di pagamento.
Enlace para tus acompañantes¦Link for your travel companions¦Link für deine Mitreisenden¦Lien pour vos compagnons de voyage¦Link per i tuoi compagni di viaggio
Copiar el enlace¦Copy the link¦Link kopieren¦Copier le lien¦Copia il link
Enviar por WhatsApp¦Send via WhatsApp¦Per WhatsApp senden¦Envoyer par WhatsApp¦Invia con WhatsApp
Cambiar el enlace¦Change the link¦Link ändern¦Changer le lien¦Cambia il link
Dejar de compartir¦Stop sharing¦Nicht mehr teilen¦Ne plus partager¦Smetti di condividere
Comparte el viaje con quien viaja contigo: verán el plan día a día, sin precios ni datos de pago. Puedes dejar de compartirlo cuando quieras.¦Share the trip with the people travelling with you: they will see the plan day by day, without prices or payment details. You can stop sharing whenever you like.¦Teile die Reise mit deinen Mitreisenden: Sie sehen den Plan Tag für Tag, ohne Preise oder Zahlungsdaten. Du kannst das Teilen jederzeit beenden.¦Partagez le voyage avec vos compagnons : ils verront le programme jour par jour, sans prix ni données de paiement. Vous pouvez arrêter le partage quand vous voulez.¦Condividi il viaggio con chi viaggia con te: vedranno il programma giorno per giorno, senza prezzi né dati di pagamento. Puoi smettere di condividerlo quando vuoi.
Crear un enlace¦Create a link¦Link erstellen¦Créer un lien¦Crea un link
Enlace listo¦Link ready¦Link bereit¦Lien prêt¦Link pronto
Ya no se comparte¦No longer shared¦Wird nicht mehr geteilt¦N'est plus partagé¦Non è più condiviso
Selecciona el enlace y cópialo¦Select the link and copy it¦Link markieren und kopieren¦Sélectionnez le lien et copiez-le¦Seleziona il link e copialo
Viaje compartido¦Shared trip¦Geteilte Reise¦Voyage partagé¦Viaggio condiviso
Viaje compartido contigo¦Trip shared with you¦Mit dir geteilte Reise¦Voyage partagé avec vous¦Viaggio condiviso con te
Este enlace ya no está activo¦This link is no longer active¦Dieser Link ist nicht mehr aktiv¦Ce lien n'est plus actif¦Questo link non è più attivo
Enlace no válido¦Invalid link¦Ungültiger Link¦Lien non valide¦Link non valido
Descubre V Concierge¦Discover V Concierge¦Entdecke V Concierge¦Découvrez V Concierge¦Scopri V Concierge
Organizado con¦Organised with¦Organisiert mit¦Organisé avec¦Organizzato con
Tu viaje día a día, para compartir y llevar al calendario.¦Your trip day by day, to share and add to your calendar.¦Deine Reise Tag für Tag, zum Teilen und für deinen Kalender.¦Votre voyage jour par jour, à partager et à ajouter à votre agenda.¦Il tuo viaggio giorno per giorno, da condividere e portare nel calendario.
Tienes demasiados viajes guardados: borra alguno antiguo¦You have too many saved trips: delete an old one¦Du hast zu viele gespeicherte Reisen: Lösche eine alte¦Vous avez trop de voyages enregistrés : supprimez-en un ancien¦Hai troppi viaggi salvati: eliminane uno vecchio
Este viaje ya tiene demasiados planes¦This trip already has too many plans¦Diese Reise hat bereits zu viele Pläne¦Ce voyage contient déjà trop d'activités¦Questo viaggio ha già troppi piani
Chat¦Chat¦Chat¦Chat¦Chat
@Chat con V Concierge¦Chat with V Concierge¦Chat mit V Concierge¦Discuter avec V Concierge¦Chat con V Concierge
Chat con V Concierge¦Chat with V Concierge¦Chat mit V Concierge¦Discuter avec V Concierge¦Chat con V Concierge
Te respondemos aquí mismo¦We'll reply right here¦Wir antworten dir direkt hier¦Nous vous répondons ici même¦Ti rispondiamo proprio qui
@Cerrar el chat¦Close the chat¦Chat schließen¦Fermer la discussion¦Chiudi la chat
Escribo¦I'm writing¦Ich schreibe¦J'écris¦Scrivo
Como cliente¦As a client¦Als Kunde¦En tant que client¦Come cliente
@Escribe tu mensaje¦Write your message¦Schreib deine Nachricht¦Écrivez votre message¦Scrivi il tuo messaggio
Escríbenos lo que necesites: una reserva, un cambio, una duda sobre un pago. El equipo de V Concierge te responde en este chat.¦Tell us what you need: a booking, a change, a question about a payment. The V Concierge team will reply in this chat.¦Schreib uns, was du brauchst: eine Buchung, eine Änderung, eine Frage zu einer Zahlung. Das Team von V Concierge antwortet dir in diesem Chat.¦Écrivez-nous ce dont vous avez besoin : une réservation, une modification, une question sur un paiement. L'équipe V Concierge vous répond dans cette discussion.¦Scrivici ciò che ti serve: una prenotazione, una modifica, un dubbio su un pagamento. Il team di V Concierge ti risponde in questa chat.
Escríbenos lo que necesites: una reserva, un cambio, una duda sobre un pago o sobre tu panel. El equipo de V Concierge te responde en este chat.¦Tell us what you need: a booking, a change, a question about a payment or your dashboard. The V Concierge team will reply in this chat.¦Schreib uns, was du brauchst: eine Buchung, eine Änderung, eine Frage zu einer Zahlung oder zu deinem Panel. Das Team von V Concierge antwortet dir in diesem Chat.¦Écrivez-nous ce dont vous avez besoin : une réservation, une modification, une question sur un paiement ou sur votre espace. L'équipe V Concierge vous répond dans cette discussion.¦Scrivici ciò che ti serve: una prenotazione, una modifica, un dubbio su un pagamento o sul tuo pannello. Il team di V Concierge ti risponde in questa chat.
Conversación resuelta. Si escribes, la reabrimos.¦Conversation resolved. If you write, we'll reopen it.¦Gespräch erledigt. Wenn du schreibst, öffnen wir es wieder.¦Conversation résolue. Si vous écrivez, nous la rouvrons.¦Conversazione risolta. Se scrivi, la riapriamo.
El mensaje es demasiado largo¦The message is too long¦Die Nachricht ist zu lang¦Le message est trop long¦Il messaggio è troppo lungo
Has enviado muchos mensajes seguidos. Espera un poco, te respondemos enseguida.¦You have sent many messages in a row. Please wait a moment, we'll reply shortly.¦Du hast viele Nachrichten hintereinander gesendet. Warte kurz, wir antworten gleich.¦Vous avez envoyé beaucoup de messages d'affilée. Patientez un peu, nous vous répondons tout de suite.¦Hai inviato molti messaggi di seguito. Attendi un attimo, ti rispondiamo subito.
No se ha podido cargar el chat¦The chat could not be loaded¦Der Chat konnte nicht geladen werden¦Impossible de charger la discussion¦Impossibile caricare la chat
No perteneces a esa empresa¦You are not a member of that company¦Du gehörst nicht zu diesem Unternehmen¦Vous n'appartenez pas à cette entreprise¦Non fai parte di quell'azienda
Estándar:¦Standard:¦Standard:¦Standard :¦Standard:
Descargar PDF¦Download PDF¦PDF herunterladen¦Télécharger le PDF¦Scarica il PDF
El PDF se descarga en inglés.¦The PDF downloads in English.¦Das PDF wird auf Englisch heruntergeladen.¦Le PDF est téléchargé en anglais.¦Il PDF viene scaricato in inglese.
PDF descargado¦PDF downloaded¦PDF heruntergeladen¦PDF téléchargé¦PDF scaricato
No se ha podido generar el PDF¦The PDF could not be generated¦Das PDF konnte nicht erstellt werden¦Impossible de générer le PDF¦Impossibile generare il PDF
Firma electrónica¦Electronic signature¦Elektronische Signatur¦Signature électronique¦Firma elettronica
Abrir el documento¦Open the document¦Dokument öffnen¦Ouvrir le document¦Apri il documento
Léelo antes de firmar.¦Read it before signing.¦Lies es vor dem Unterschreiben.¦Lisez-le avant de signer.¦Leggilo prima di firmare.
Firma con el dedo o el ratón (opcional)¦Sign with your finger or mouse (optional)¦Mit Finger oder Maus unterschreiben (optional)¦Signez avec le doigt ou la souris (facultatif)¦Firma con il dito o il mouse (facoltativo)
Recuadro para dibujar la firma¦Box to draw your signature¦Feld zum Zeichnen der Unterschrift¦Zone pour dessiner la signature¦Riquadro per disegnare la firma
He leído el documento y lo firmo electrónicamente¦I have read the document and sign it electronically¦Ich habe das Dokument gelesen und unterschreibe es elektronisch¦J'ai lu le document et je le signe électroniquement¦Ho letto il documento e lo firmo elettronicamente
Para confirmar que eres tú, escribe la contraseña de tu cuenta¦To confirm it's you, enter your account password¦Gib zur Bestätigung das Passwort deines Kontos ein¦Pour confirmer que c'est bien vous, saisissez le mot de passe de votre compte¦Per confermare che sei tu, inserisci la password del tuo account
Guardamos el documento firmado con la fecha y la hora, tu IP y tu navegador como prueba de la firma. Podrás descargarlo en PDF.¦We keep the signed document with the date and time, your IP and your browser as proof of the signature. You can download it as a PDF.¦Wir speichern das unterschriebene Dokument mit Datum und Uhrzeit, deiner IP und deinem Browser als Nachweis der Unterschrift. Du kannst es als PDF herunterladen.¦Nous conservons le document signé avec la date et l'heure, votre IP et votre navigateur comme preuve de la signature. Vous pourrez le télécharger en PDF.¦Conserviamo il documento firmato con data e ora, il tuo IP e il tuo browser come prova della firma. Potrai scaricarlo in PDF.
Cerrar¦Close¦Schließen¦Fermer¦Chiudi
Descargar¦Download¦Herunterladen¦Télécharger¦Scarica
Firmado electrónicamente por¦Signed electronically by¦Elektronisch unterschrieben von¦Signé électroniquement par¦Firmato elettronicamente da
Descargar firmado¦Download signed copy¦Unterschriebene Fassung herunterladen¦Télécharger la version signée¦Scarica la copia firmata
Fírmalo con la firma electrónica: lo lees, firmas con el dedo o el ratón y confirmas con tu contraseña. Recibes el contrato firmado en PDF.¦Sign it electronically: read it, sign with your finger or mouse and confirm with your password. You get the signed contract as a PDF.¦Unterschreibe elektronisch: lesen, mit Finger oder Maus unterschreiben und mit deinem Passwort bestätigen. Du erhältst den unterschriebenen Vertrag als PDF.¦Signez-le électroniquement : lisez-le, signez avec le doigt ou la souris et confirmez avec votre mot de passe. Vous recevez le contrat signé en PDF.¦Firmalo elettronicamente: lo leggi, firmi con il dito o il mouse e confermi con la tua password. Ricevi il contratto firmato in PDF.
Revisar y firmar¦Review and sign¦Prüfen und unterschreiben¦Vérifier et signer¦Rivedi e firma
Pendiente de firma del titular o un gestor¦Awaiting signature by the owner or a manager¦Wartet auf Unterschrift durch Inhaber oder Manager¦En attente de signature du titulaire ou d'un gestionnaire¦In attesa della firma del titolare o di un responsabile
El contrato se firma aquí con firma electrónica (lo firma el titular o un gestor de la empresa). Para cualquier cambio en las condiciones, habla con tu gestor.¦The contract is signed here electronically (by the owner or a manager of the company). For any change to the terms, talk to your account manager.¦Der Vertrag wird hier elektronisch unterschrieben (vom Inhaber oder einem Manager des Unternehmens). Für Änderungen der Bedingungen sprich mit deinem Betreuer.¦Le contrat se signe ici électroniquement (par le titulaire ou un gestionnaire de l'entreprise). Pour toute modification des conditions, parlez à votre gestionnaire.¦Il contratto si firma qui con firma elettronica (lo firma il titolare o un responsabile dell'azienda). Per qualsiasi modifica alle condizioni, parla con il tuo referente.
Tus nóminas y documentos personales solo los ves tú y Recursos Humanos. Los documentos que piden firma se firman con firma electrónica: confirmas con tu contraseña y queda el PDF firmado con las pruebas.¦Only you and Human Resources can see your payslips and personal documents. Documents that need a signature are signed electronically: you confirm with your password and the signed PDF is kept with the evidence.¦Deine Gehaltsabrechnungen und persönlichen Dokumente sehen nur du und die Personalabteilung. Dokumente mit Unterschrift werden elektronisch unterschrieben: Du bestätigst mit deinem Passwort und das unterschriebene PDF wird mit den Nachweisen gespeichert.¦Seuls vous et les Ressources humaines voyez vos fiches de paie et documents personnels. Les documents à signer se signent électroniquement : vous confirmez avec votre mot de passe et le PDF signé est conservé avec les preuves.¦Le tue buste paga e i tuoi documenti personali li vedete solo tu e le Risorse Umane. I documenti da firmare si firmano con firma elettronica: confermi con la tua password e il PDF firmato resta con le prove.
Verificar un documento firmado¦Verify a signed document¦Unterschriebenes Dokument prüfen¦Vérifier un document signé¦Verifica un documento firmato
Sube el PDF firmado en V Concierge para comprobar que es auténtico y que no se ha modificado desde la firma. El archivo no sale de tu dispositivo: solo se compara su huella digital.¦Upload the PDF signed on V Concierge to check that it is genuine and has not been changed since it was signed. The file never leaves your device: only its digital fingerprint is compared.¦Lade das bei V Concierge unterschriebene PDF hoch, um zu prüfen, ob es echt ist und seit der Unterschrift nicht verändert wurde. Die Datei verlässt dein Gerät nicht: Nur ihr digitaler Fingerabdruck wird verglichen.¦Téléversez le PDF signé sur V Concierge pour vérifier qu'il est authentique et qu'il n'a pas été modifié depuis la signature. Le fichier ne quitte pas votre appareil : seule son empreinte numérique est comparée.¦Carica il PDF firmato su V Concierge per verificare che sia autentico e che non sia stato modificato dopo la firma. Il file non lascia il tuo dispositivo: si confronta solo la sua impronta digitale.
Documento firmado (PDF)¦Signed document (PDF)¦Unterschriebenes Dokument (PDF)¦Document signé (PDF)¦Documento firmato (PDF)
Comprobando la firma¦Checking signature¦Signatur wird geprüft¦Vérification de la signature¦Verifica della firma
Firma registrada¦Signature on record¦Signatur registriert¦Signature enregistrée¦Firma registrata
La firma¦The signature¦Die Signatur¦La signature¦La firma
existe y se hizo el¦exists and was made on¦existiert und wurde erstellt am¦existe et a été faite le¦esiste ed è stata apposta il
Para comprobar que tu copia no se ha modificado, sube el PDF.¦To check that your copy has not been changed, upload the PDF.¦Lade das PDF hoch, um zu prüfen, ob deine Kopie unverändert ist.¦Pour vérifier que votre copie n'a pas été modifiée, téléversez le PDF.¦Per verificare che la tua copia non sia stata modificata, carica il PDF.
No encontrada¦Not found¦Nicht gefunden¦Introuvable¦Non trovata
No hay ninguna firma con esa referencia.¦There is no signature with that reference.¦Es gibt keine Signatur mit dieser Referenz.¦Aucune signature ne correspond à cette référence.¦Non esiste nessuna firma con questo riferimento.
El archivo es demasiado grande.¦The file is too large.¦Die Datei ist zu groß.¦Le fichier est trop volumineux.¦Il file è troppo grande.
Comprobando…¦Checking…¦Wird geprüft…¦Vérification…¦Verifica in corso…
Contrato de alquiler¦Rental agreement¦Mietvertrag¦Contrat de location¦Contratto di noleggio
Contrato de colaboración¦Partnership agreement¦Kooperationsvertrag¦Contrat de collaboration¦Contratto di collaborazione
Documento auténtico¦Genuine document¦Echtes Dokument¦Document authentique¦Documento autentico
El archivo es exactamente el que se firmó: no se ha modificado.¦The file is exactly the one that was signed: it has not been changed.¦Die Datei ist genau die unterschriebene: Sie wurde nicht verändert.¦Le fichier est exactement celui qui a été signé : il n'a pas été modifié.¦Il file è esattamente quello firmato: non è stato modificato.
No coincide¦No match¦Keine Übereinstimmung¦Ne correspond pas¦Non corrisponde
Este archivo no coincide con ningún documento firmado en V Concierge. Puede que se haya modificado o que no se firmara aquí.¦This file does not match any document signed on V Concierge. It may have been changed, or it was not signed here.¦Diese Datei stimmt mit keinem bei V Concierge unterschriebenen Dokument überein. Sie wurde möglicherweise verändert oder nicht hier unterschrieben.¦Ce fichier ne correspond à aucun document signé sur V Concierge. Il a peut-être été modifié ou n'a pas été signé ici.¦Questo file non corrisponde a nessun documento firmato su V Concierge. Potrebbe essere stato modificato o non firmato qui.
Firma el contrato con la firma electrónica¦Sign the contract with the electronic signature¦Unterschreibe den Vertrag mit der elektronischen Signatur¦Signez le contrat avec la signature électronique¦Firma il contratto con la firma elettronica
Firma el documento con la firma electrónica¦Sign the document with the electronic signature¦Unterschreibe das Dokument mit der elektronischen Signatur¦Signez le document avec la signature électronique¦Firma il documento con la firma elettronica
Solo el cliente puede firmar el contrato¦Only the client can sign the contract¦Nur der Kunde kann den Vertrag unterschreiben¦Seul le client peut signer le contrat¦Solo il cliente può firmare il contratto
Este servicio no pide contrato¦This service does not require a contract¦Für diesen Service ist kein Vertrag nötig¦Ce service ne demande pas de contrat¦Questo servizio non richiede un contratto
El contrato ya está firmado¦The contract is already signed¦Der Vertrag ist bereits unterschrieben¦Le contrat est déjà signé¦Il contratto è già firmato
Contrato no encontrado¦Contract not found¦Vertrag nicht gefunden¦Contrat introuvable¦Contratto non trovato
Solo el titular o un gestor de la empresa puede firmar¦Only the owner or a manager of the company can sign¦Nur der Inhaber oder ein Manager des Unternehmens kann unterschreiben¦Seul le titulaire ou un gestionnaire de l'entreprise peut signer¦Solo il titolare o un responsabile dell'azienda può firmare
Este contrato no está pendiente de firma¦This contract is not awaiting signature¦Dieser Vertrag wartet nicht auf eine Unterschrift¦Ce contrat n'est pas en attente de signature¦Questo contratto non è in attesa di firma
El contrato cambió mientras firmabas¦The contract changed while you were signing¦Der Vertrag hat sich beim Unterschreiben geändert¦Le contrat a changé pendant que vous signiez¦Il contratto è cambiato mentre firmavi
Documento no encontrado¦Document not found¦Dokument nicht gefunden¦Document introuvable¦Documento non trovato
Este documento no pide firma¦This document does not require a signature¦Dieses Dokument benötigt keine Unterschrift¦Ce document ne demande pas de signature¦Questo documento non richiede la firma
Ya has firmado este documento¦You have already signed this document¦Du hast dieses Dokument bereits unterschrieben¦Vous avez déjà signé ce document¦Hai già firmato questo documento
No se ha podido abrir el documento¦The document could not be opened¦Das Dokument konnte nicht geöffnet werden¦Impossible d'ouvrir le document¦Impossibile aprire il documento
Escribe tu nombre completo¦Enter your full name¦Gib deinen vollständigen Namen ein¦Saisissez votre nom complet¦Scrivi il tuo nome completo
Marca que has leído el documento¦Tick that you have read the document¦Bestätige, dass du das Dokument gelesen hast¦Cochez que vous avez lu le document¦Segna che hai letto il documento
Demasiados intentos. Espera 15 minutos y vuelve a probar.¦Too many attempts. Wait 15 minutes and try again.¦Zu viele Versuche. Warte 15 Minuten und versuche es erneut.¦Trop de tentatives. Attendez 15 minutes et réessayez.¦Troppi tentativi. Attendi 15 minuti e riprova.
La contraseña no es correcta¦The password is not correct¦Das Passwort ist nicht korrekt¦Le mot de passe est incorrect¦La password non è corretta
No se ha podido guardar el documento firmado¦The signed document could not be saved¦Das unterschriebene Dokument konnte nicht gespeichert werden¦Impossible d'enregistrer le document signé¦Impossibile salvare il documento firmato
No se ha podido registrar la firma¦The signature could not be recorded¦Die Signatur konnte nicht registriert werden¦Impossible d'enregistrer la signature¦Impossibile registrare la firma
Firmado en papel¦Signed on paper¦Auf Papier unterschrieben¦Signé sur papier¦Firmato su carta
Solo si la empresa lo ha firmado en papel¦Only if the company signed it on paper¦Nur wenn das Unternehmen auf Papier unterschrieben hat¦Uniquement si l'entreprise l'a signé sur papier¦Solo se l'azienda l'ha firmato su carta
Firmado electrónicamente · PDF¦Signed electronically · PDF¦Elektronisch unterschrieben · PDF¦Signé électroniquement · PDF¦Firmato elettronicamente · PDF
Facturación¦Invoicing¦Rechnungen¦Facturation¦Fatturazione
V Concierge factura a cada proveedor su comisión con el IVA aparte, al cerrar el mes, y el importe se descuenta de su liquidación. Las facturas no se pueden cambiar ni borrar: si hay un error se anula con una rectificativa y se vuelve a emitir.¦V Concierge invoices each provider for its commission plus VAT when the month closes, and the amount is deducted from its payout. Invoices cannot be changed or deleted: if there is a mistake, the invoice is cancelled with a corrective invoice and issued again.¦V Concierge stellt jedem Anbieter zum Monatsabschluss seine Provision zuzüglich MwSt. in Rechnung; der Betrag wird von seiner Abrechnung abgezogen. Rechnungen können nicht geändert oder gelöscht werden: Bei einem Fehler wird die Rechnung mit einer Korrekturrechnung storniert und neu ausgestellt.¦V Concierge facture à chaque prestataire sa commission, TVA en sus, à la clôture du mois, et le montant est déduit de son versement. Les factures ne peuvent être ni modifiées ni supprimées : en cas d'erreur, elles sont annulées par une facture rectificative puis réémises.¦V Concierge fattura a ogni fornitore la sua commissione con l'IVA a parte, alla chiusura del mese, e l'importo viene detratto dalla sua liquidazione. Le fatture non si possono modificare né cancellare: in caso di errore si annullano con una nota di credito e si riemettono.
Antes de emitir facturas, completa abajo los datos fiscales de V Concierge.¦Before issuing invoices, fill in V Concierge's tax details below.¦Bevor du Rechnungen ausstellst, trage unten die Steuerdaten von V Concierge ein.¦Avant d'émettre des factures, complétez ci-dessous les données fiscales de V Concierge.¦Prima di emettere fatture, completa qui sotto i dati fiscali di V Concierge.
facturas¦invoices¦Rechnungen¦factures¦fatture
base imponible¦taxable base¦Bemessungsgrundlage¦base imposable¦imponibile
total¦total¦gesamt¦total¦totale
El mes todavía no ha terminado.¦The month has not ended yet.¦Der Monat ist noch nicht vorbei.¦Le mois n'est pas encore terminé.¦Il mese non è ancora finito.
El mes todavía no ha terminado¦The month has not ended yet¦Der Monat ist noch nicht vorbei¦Le mois n'est pas encore terminé¦Il mese non è ancora finito
Libro de facturas emitidas (CSV)¦Issued invoices ledger (CSV)¦Ausgangsrechnungsbuch (CSV)¦Registre des factures émises (CSV)¦Registro fatture emesse (CSV)
Comprobar la cadena de facturas¦Check the invoice chain¦Rechnungskette prüfen¦Vérifier la chaîne de factures¦Verifica la catena delle fatture
Todavía no hay facturas de este mes.¦There are no invoices for this month yet.¦Für diesen Monat gibt es noch keine Rechnungen.¦Il n'y a pas encore de factures pour ce mois.¦Non ci sono ancora fatture per questo mese.
Base¦Base¦Basis¦Base¦Imponibile
IVA¦VAT¦MwSt.¦TVA¦IVA
Emitida¦Issued¦Ausgestellt¦Émise¦Emessa
Rectificativa¦Corrective invoice¦Korrekturrechnung¦Facture rectificative¦Nota di credito
Rectifica¦Corrects¦Korrigiert¦Rectifie¦Rettifica
Rectificada en¦Corrected in¦Korrigiert in¦Rectifiée par¦Rettificata con
Emitir rectificativa¦Issue corrective invoice¦Korrekturrechnung ausstellen¦Émettre une facture rectificative¦Emetti nota di credito
Motivo de la anulación¦Reason for cancellation¦Grund der Stornierung¦Motif de l'annulation¦Motivo dell'annullamento
Indica el motivo de la anulación¦Enter the reason for the cancellation¦Gib den Grund der Stornierung an¦Indiquez le motif de l'annulation¦Indica il motivo dell'annullamento
Facturar una reserva ya¦Invoice a booking now¦Eine Buchung jetzt abrechnen¦Facturer une réservation maintenant¦Fattura subito una prenotazione
Para proveedores que piden la factura de una reserva sin esperar al cierre del mes. La reserva tiene que estar pagada o completada.¦For providers who ask for a booking's invoice without waiting for the month to close. The booking must be paid or completed.¦Für Anbieter, die die Rechnung einer Buchung vor Monatsabschluss möchten. Die Buchung muss bezahlt oder abgeschlossen sein.¦Pour les prestataires qui demandent la facture d'une réservation sans attendre la clôture du mois. La réservation doit être payée ou terminée.¦Per i fornitori che chiedono la fattura di una prenotazione senza attendere la chiusura del mese. La prenotazione deve essere pagata o completata.
Referencia de la reserva (VC-…)¦Booking reference (VC-…)¦Buchungsreferenz (VC-…)¦Référence de la réservation (VC-…)¦Riferimento della prenotazione (VC-…)
Referencia de la reserva¦Booking reference¦Buchungsreferenz¦Référence de la réservation¦Riferimento della prenotazione
Emitir factura¦Issue invoice¦Rechnung ausstellen¦Émettre la facture¦Emetti fattura
Forma de facturar a cada proveedor¦How each provider is invoiced¦Abrechnungsart je Anbieter¦Mode de facturation par prestataire¦Modalità di fatturazione per fornitore
Por defecto, una factura al mes. Solo V Concierge lo cambia; afecta a lo que aún no se ha facturado.¦By default, one invoice per month. Only V Concierge can change it; it applies to anything not yet invoiced.¦Standardmäßig eine Rechnung pro Monat. Nur V Concierge kann das ändern; es gilt für alles noch nicht Abgerechnete.¦Par défaut, une facture par mois. Seul V Concierge peut le modifier ; cela s'applique à ce qui n'est pas encore facturé.¦Di norma, una fattura al mese. Solo V Concierge può cambiarlo; vale per quanto non è ancora fatturato.
Datos fiscales¦Tax details¦Steuerdaten¦Données fiscales¦Dati fiscali
Incompletos¦Incomplete¦Unvollständig¦Incomplètes¦Incompleti
Una factura al mes¦One invoice per month¦Eine Rechnung pro Monat¦Une facture par mois¦Una fattura al mese
Una factura por reserva¦One invoice per booking¦Eine Rechnung pro Buchung¦Une facture par réservation¦Una fattura per prenotazione
Forma de facturar guardada¦Invoicing method saved¦Abrechnungsart gespeichert¦Mode de facturation enregistré¦Modalità di fatturazione salvata
Datos fiscales de V Concierge¦V Concierge tax details¦Steuerdaten von V Concierge¦Données fiscales de V Concierge¦Dati fiscali di V Concierge
IVA de la comisión (%)¦VAT on commission (%)¦MwSt. auf Provision (%)¦TVA sur la commission (%)¦IVA sulla commissione (%)
Salen en cada factura que se emite a partir de ahora; las ya emitidas conservan los datos con los que se emitieron.¦They appear on every invoice issued from now on; invoices already issued keep the details they were issued with.¦Sie erscheinen auf jeder ab jetzt ausgestellten Rechnung; bereits ausgestellte behalten ihre ursprünglichen Daten.¦Elles figurent sur chaque facture émise à partir de maintenant ; les factures déjà émises conservent leurs données d'origine.¦Compaiono in ogni fattura emessa d'ora in poi; quelle già emesse mantengono i dati con cui sono state emesse.
Datos fiscales guardados¦Tax details saved¦Steuerdaten gespeichert¦Données fiscales enregistrées¦Dati fiscali salvati
Sin emitir¦Not issued¦Nicht ausgestellt¦Non émises¦Non emesse
facturas emitidas¦invoices issued¦Rechnungen ausgestellt¦factures émises¦fatture emesse
No había nada pendiente de facturar.¦There was nothing left to invoice.¦Es gab nichts abzurechnen.¦Il n'y avait rien à facturer.¦Non c'era nulla da fatturare.
Factura descargada¦Invoice downloaded¦Rechnung heruntergeladen¦Facture téléchargée¦Fattura scaricata
Factura¦Invoice¦Rechnung¦Facture¦Fattura
PDF¦PDF¦PDF¦PDF¦PDF
IVA comisión¦VAT on commission¦MwSt. auf Provision¦TVA sur commission¦IVA sulla commissione
estimado¦estimated¦geschätzt¦estimée¦stimata
sin facturar¦not invoiced¦nicht abgerechnet¦non facturée¦non fatturata
(rectificativa)¦(corrective)¦(Korrektur)¦(rectificative)¦(nota di credito)
(anulada)¦(cancelled)¦(storniert)¦(annulée)¦(annullata)
Al cerrar el mes¦When the month closes¦Zum Monatsabschluss¦À la clôture du mois¦Alla chiusura del mese
Facturación de la comisión:¦Commission invoicing:¦Abrechnung der Provision:¦Facturation de la commission :¦Fatturazione della commissione:
Si necesitas otra forma, pídesela a tu gestor.¦If you need a different method, ask your account manager.¦Wenn du eine andere Art brauchst, frag deinen Betreuer.¦Si vous avez besoin d'un autre mode, demandez-le à votre gestionnaire.¦Se ti serve un'altra modalità, chiedila al tuo referente.
Reservas pagadas o completadas, agrupadas por el mes del servicio. V Concierge liquida cada mes el importe «Para ti»: lo vendido menos la comisión y su IVA, que te facturamos al cerrar el mes. Descarga el detalle en CSV para tu gestoría o para Excel.¦Paid or completed bookings, grouped by the month of the service. Each month V Concierge pays out the "For you" amount: sales minus the commission and its VAT, which we invoice to you when the month closes. Download the details as CSV for your accountant or for Excel.¦Bezahlte oder abgeschlossene Buchungen, nach Monat der Leistung gruppiert. V Concierge zahlt jeden Monat den Betrag „Für dich“ aus: Umsatz abzüglich Provision und deren MwSt., die wir dir zum Monatsabschluss in Rechnung stellen. Lade die Details als CSV für deine Steuerberatung oder für Excel herunter.¦Réservations payées ou terminées, regroupées par mois du service. Chaque mois, V Concierge verse le montant « Pour vous » : les ventes moins la commission et sa TVA, que nous vous facturons à la clôture du mois. Téléchargez le détail en CSV pour votre comptable ou pour Excel.¦Prenotazioni pagate o completate, raggruppate per mese del servizio. Ogni mese V Concierge liquida l'importo «Per te»: il venduto meno la commissione e la sua IVA, che ti fatturiamo alla chiusura del mese. Scarica il dettaglio in CSV per il tuo commercialista o per Excel.
País¦Country¦Land¦Pays¦Paese
Con estos datos te facturamos la comisión. Si tu empresa está en otro país de la UE, pon como NIF tu NIF-IVA con el código del país (por ejemplo, FR12345678901).¦We use these details to invoice your commission. If your company is in another EU country, enter your VAT number with the country code as the tax ID (for example, FR12345678901).¦Mit diesen Daten stellen wir dir die Provision in Rechnung. Wenn dein Unternehmen in einem anderen EU-Land sitzt, gib als Steuernummer deine USt-IdNr. mit Ländercode an (z. B. FR12345678901).¦Nous utilisons ces données pour vous facturer la commission. Si votre entreprise est dans un autre pays de l'UE, indiquez comme numéro fiscal votre numéro de TVA avec le code du pays (par exemple, FR12345678901).¦Con questi dati ti fatturiamo la commissione. Se la tua azienda è in un altro paese dell'UE, indica come codice fiscale la tua partita IVA con il codice del paese (ad esempio, FR12345678901).
España¦Spain¦Spanien¦Espagne¦Spagna
Portugal¦Portugal¦Portugal¦Portugal¦Portogallo
Francia¦France¦Frankreich¦France¦Francia
Italia¦Italy¦Italien¦Italie¦Italia
Alemania¦Germany¦Deutschland¦Allemagne¦Germania
Países Bajos¦Netherlands¦Niederlande¦Pays-Bas¦Paesi Bassi
Bélgica¦Belgium¦Belgien¦Belgique¦Belgio
Irlanda¦Ireland¦Irland¦Irlande¦Irlanda
Austria¦Austria¦Österreich¦Autriche¦Austria
Luxemburgo¦Luxembourg¦Luxemburg¦Luxembourg¦Lussemburgo
Suecia¦Sweden¦Schweden¦Suède¦Svezia
Dinamarca¦Denmark¦Dänemark¦Danemark¦Danimarca
Finlandia¦Finland¦Finnland¦Finlande¦Finlandia
Polonia¦Poland¦Polen¦Pologne¦Polonia
Grecia¦Greece¦Griechenland¦Grèce¦Grecia
Malta¦Malta¦Malta¦Malte¦Malta
Chipre¦Cyprus¦Zypern¦Chypre¦Cipro
Reino Unido¦United Kingdom¦Vereinigtes Königreich¦Royaume-Uni¦Regno Unito
Suiza¦Switzerland¦Schweiz¦Suisse¦Svizzera
Noruega¦Norway¦Norwegen¦Norvège¦Norvegia
Estados Unidos¦United States¦Vereinigte Staaten¦États-Unis¦Stati Uniti
Emiratos Árabes Unidos¦United Arab Emirates¦Vereinigte Arabische Emirate¦Émirats arabes unis¦Emirati Arabi Uniti
México¦Mexico¦Mexiko¦Mexique¦Messico
Otro país¦Other country¦Anderes Land¦Autre pays¦Altro paese
Inversión del sujeto pasivo¦Reverse charge¦Reverse-Charge¦Autoliquidation¦Inversione contabile
No sujeta a IVA¦Not subject to VAT¦Nicht umsatzsteuerbar¦Non soumise à la TVA¦Non soggetta a IVA
Completa antes los datos fiscales de V Concierge (razón social, NIF y dirección)¦First fill in V Concierge's tax details (legal name, tax ID and address)¦Trage zuerst die Steuerdaten von V Concierge ein (Firmenname, Steuernummer und Adresse)¦Complétez d'abord les données fiscales de V Concierge (raison sociale, numéro fiscal et adresse)¦Completa prima i dati fiscali di V Concierge (ragione sociale, codice fiscale e indirizzo)
Faltan los datos fiscales del proveedor (razón social, NIF y dirección)¦The provider's tax details are missing (legal name, tax ID and address)¦Die Steuerdaten des Anbieters fehlen (Firmenname, Steuernummer und Adresse)¦Les données fiscales du prestataire manquent (raison sociale, numéro fiscal et adresse)¦Mancano i dati fiscali del fornitore (ragione sociale, codice fiscale e indirizzo)
Proveedor de otro país de la UE: su NIF-IVA debe empezar por el código del país¦Provider in another EU country: its VAT number must start with the country code¦Anbieter aus einem anderen EU-Land: Die USt-IdNr. muss mit dem Ländercode beginnen¦Prestataire d'un autre pays de l'UE : son numéro de TVA doit commencer par le code du pays¦Fornitore di un altro paese UE: la partita IVA deve iniziare con il codice del paese
Esta factura ya está anulada¦This invoice is already cancelled¦Diese Rechnung ist bereits storniert¦Cette facture est déjà annulée¦Questa fattura è già annullata
Indica el motivo de la rectificación¦Enter the reason for the correction¦Gib den Grund der Korrektur an¦Indiquez le motif de la rectification¦Indica il motivo della rettifica
Una factura emitida no se puede modificar ni borrar: se anula con una factura rectificativa¦An issued invoice cannot be changed or deleted: it is cancelled with a corrective invoice¦Eine ausgestellte Rechnung kann nicht geändert oder gelöscht werden: Sie wird mit einer Korrekturrechnung storniert¦Une facture émise ne peut être ni modifiée ni supprimée : elle s'annule par une facture rectificative¦Una fattura emessa non si può modificare né cancellare: si annulla con una nota di credito
Las facturas se emiten desde Plataforma → Facturación¦Invoices are issued from Platform → Invoicing¦Rechnungen werden unter Plattform → Rechnungen ausgestellt¦Les factures s'émettent depuis Plateforme → Facturation¦Le fatture si emettono da Piattaforma → Fatturazione
La forma de facturar la comisión la cambia V Concierge¦Only V Concierge can change how the commission is invoiced¦Nur V Concierge kann die Abrechnungsart der Provision ändern¦Seul V Concierge peut modifier le mode de facturation de la commission¦Solo V Concierge può cambiare la modalità di fatturazione della commissione
Solo V Concierge emite facturas¦Only V Concierge issues invoices¦Nur V Concierge stellt Rechnungen aus¦Seul V Concierge émet des factures¦Solo V Concierge emette fatture
Solo V Concierge rectifica facturas¦Only V Concierge corrects invoices¦Nur V Concierge korrigiert Rechnungen¦Seul V Concierge rectifie les factures¦Solo V Concierge rettifica le fatture
Factura no encontrada¦Invoice not found¦Rechnung nicht gefunden¦Facture introuvable¦Fattura non trovata
No hay ninguna reserva con esa referencia¦There is no booking with that reference¦Es gibt keine Buchung mit dieser Referenz¦Aucune réservation ne correspond à cette référence¦Non c'è nessuna prenotazione con questo riferimento
La reserva todavía no está pagada¦The booking is not paid yet¦Die Buchung ist noch nicht bezahlt¦La réservation n'est pas encore payée¦La prenotazione non è ancora pagata
Esa reserva ya está facturada o no tiene comisión¦That booking is already invoiced or has no commission¦Diese Buchung ist bereits abgerechnet oder hat keine Provision¦Cette réservation est déjà facturée ou n'a pas de commission¦Questa prenotazione è già fatturata o non ha commissione
Huésped¦Guest¦Gast¦Client¦Ospite
Sexo¦Sex¦Geschlecht¦Sexe¦Sesso
Hombre¦Male¦Männlich¦Homme¦Uomo
Mujer¦Female¦Weiblich¦Femme¦Donna
Primer apellido¦First surname¦Erster Nachname¦Premier nom de famille¦Primo cognome
Segundo apellido¦Second surname¦Zweiter Nachname¦Second nom de famille¦Secondo cognome
Número de soporte (DNI o NIE)¦Support number (Spanish DNI or NIE)¦Dokumentnummer des Trägers (spanischer DNI oder NIE)¦Numéro de support (DNI ou NIE espagnol)¦Numero di supporto (DNI o NIE spagnolo)
Dirección de residencia¦Home address¦Wohnadresse¦Adresse de résidence¦Indirizzo di residenza
País de residencia¦Country of residence¦Wohnsitzland¦Pays de résidence¦Paese di residenza
Parentesco (solo menores)¦Relationship (minors only)¦Verwandtschaft (nur Minderjährige)¦Lien de parenté (mineurs uniquement)¦Parentela (solo minori)
Hijo o hija¦Son or daughter¦Sohn oder Tochter¦Fils ou fille¦Figlio o figlia
Nieto o nieta¦Grandson or granddaughter¦Enkel oder Enkelin¦Petit-fils ou petite-fille¦Nipote (di nonni)
Sobrino o sobrina¦Nephew or niece¦Neffe oder Nichte¦Neveu ou nièce¦Nipote (di zii)
Hermano o hermana¦Brother or sister¦Bruder oder Schwester¦Frère ou sœur¦Fratello o sorella
Otro parentesco¦Other relationship¦Andere Verwandtschaft¦Autre lien de parenté¦Altra parentela
DNI español¦Spanish DNI¦Spanischer DNI¦DNI espagnol¦DNI spagnolo
Otro documento¦Other document¦Anderes Dokument¦Autre document¦Altro documento
Quitar huésped¦Remove guest¦Gast entfernen¦Retirer le client¦Rimuovi ospite
La ley española obliga a los alojamientos a registrar a todos los huéspedes (Real Decreto 933/2021). Los datos van cifrados y solo los ven el alojamiento y V Concierge, que los comunican al Ministerio del Interior. Los menores de edad no necesitan documento, pero sí el parentesco con el adulto que les acompaña.¦Spanish law requires accommodation to register every guest (Royal Decree 933/2021). The data is encrypted and only seen by the property and V Concierge, who report it to the Ministry of the Interior. Minors don't need an ID document, but their relationship to the accompanying adult is required.¦Das spanische Gesetz verpflichtet Unterkünfte, alle Gäste zu registrieren (Königliches Dekret 933/2021). Die Daten werden verschlüsselt und nur von der Unterkunft und V Concierge eingesehen, die sie an das Innenministerium melden. Minderjährige brauchen kein Ausweisdokument, wohl aber die Angabe der Verwandtschaft mit dem begleitenden Erwachsenen.¦La loi espagnole oblige les hébergements à enregistrer tous les clients (décret royal 933/2021). Les données sont chiffrées et ne sont vues que par l'hébergement et V Concierge, qui les transmettent au ministère de l'Intérieur. Les mineurs n'ont pas besoin de pièce d'identité, mais leur lien de parenté avec l'adulte qui les accompagne est requis.¦La legge spagnola obbliga le strutture a registrare tutti gli ospiti (Regio Decreto 933/2021). I dati sono cifrati e li vedono solo la struttura e V Concierge, che li comunicano al Ministero dell'Interno. I minori non hanno bisogno di documento, ma serve la parentela con l'adulto che li accompagna.
falta el nombre o el primer apellido¦the first name or first surname is missing¦Vorname oder erster Nachname fehlt¦le prénom ou le premier nom de famille manque¦manca il nome o il primo cognome
indica el sexo¦enter the sex¦Geschlecht angeben¦indiquez le sexe¦indica il sesso
fecha de nacimiento no válida¦invalid date of birth¦ungültiges Geburtsdatum¦date de naissance non valide¦data di nascita non valida
indica la nacionalidad y el país de residencia¦enter the nationality and country of residence¦Staatsangehörigkeit und Wohnsitzland angeben¦indiquez la nationalité et le pays de résidence¦indica la nazionalità e il paese di residenza
indica la dirección y la localidad de residencia¦enter the home address and town¦Wohnadresse und Ort angeben¦indiquez l'adresse et la ville de résidence¦indica l'indirizzo e la località di residenza
indica el tipo y el número de documento¦enter the document type and number¦Dokumentart und -nummer angeben¦indiquez le type et le numéro du document¦indica il tipo e il numero di documento
indica el número de soporte del DNI o NIE¦enter the support number of the DNI or NIE¦Trägernummer des DNI oder NIE angeben¦indiquez le numéro de support du DNI ou du NIE¦indica il numero di supporto del DNI o NIE
con DNI español hace falta el segundo apellido¦a Spanish DNI requires the second surname¦beim spanischen DNI ist der zweite Nachname nötig¦avec un DNI espagnol, le second nom de famille est requis¦con il DNI spagnolo serve il secondo cognome
indica un teléfono o un email¦enter a phone number or an email¦Telefon oder E-Mail angeben¦indiquez un téléphone ou un e-mail¦indica un telefono o un'email
es menor de edad, indica su parentesco con el adulto que le acompaña¦is a minor; enter their relationship to the accompanying adult¦ist minderjährig; Verwandtschaft mit dem begleitenden Erwachsenen angeben¦est mineur ; indiquez son lien de parenté avec l'adulte qui l'accompagne¦è minorenne, indica la parentela con l'adulto che lo accompagna
Tiene que haber al menos un huésped mayor de edad¦There must be at least one adult guest¦Mindestens ein Gast muss volljährig sein¦Il doit y avoir au moins un client majeur¦Deve esserci almeno un ospite maggiorenne
Demasiados huéspedes¦Too many guests¦Zu viele Gäste¦Trop de clients¦Troppi ospiti
Residencia¦Residence¦Wohnsitz¦Résidence¦Residenza
Parte de viajeros (SES.HOSPEDAJES)¦Guest report (SES.HOSPEDAJES)¦Gästemeldung (SES.HOSPEDAJES)¦Fiche voyageurs (SES.HOSPEDAJES)¦Schedina alloggiati (SES.HOSPEDAJES)
Comunicado¦Reported¦Gemeldet¦Déclaré¦Comunicato
Sin comunicar¦Not reported¦Nicht gemeldet¦Non déclaré¦Non comunicato
lote¦batch¦Stapel¦lot¦lotto
Falta el código de establecimiento de SES.HOSPEDAJES en la ficha del servicio.¦The service is missing its SES.HOSPEDAJES establishment code.¦In der Leistung fehlt der Betriebscode von SES.HOSPEDAJES.¦Le code d'établissement SES.HOSPEDAJES manque dans la fiche du service.¦Nella scheda del servizio manca il codice struttura di SES.HOSPEDAJES.
Súbelo en SES.HOSPEDAJES → Alta masiva → Parte de viajeros en las 24 horas siguientes a la entrada, y márcalo aquí como comunicado.¦Upload it in SES.HOSPEDAJES → Bulk upload → Guest report within 24 hours of check-in, then mark it here as reported.¦Lade sie innerhalb von 24 Stunden nach der Anreise in SES.HOSPEDAJES → Massenupload → Gästemeldung hoch und markiere sie hier als gemeldet.¦Téléversez-la dans SES.HOSPEDAJES → Envoi massif → Fiche voyageurs dans les 24 heures suivant l'arrivée, puis marquez-la ici comme déclarée.¦Caricala in SES.HOSPEDAJES → Caricamento massivo → Schedina alloggiati entro 24 ore dall'arrivo e segnala qui come comunicata.
Descargar parte de viajeros (XML)¦Download guest report (XML)¦Gästemeldung herunterladen (XML)¦Télécharger la fiche voyageurs (XML)¦Scarica la schedina (XML)
Descargar comunicación de la reserva (XML)¦Download booking report (XML)¦Buchungsmeldung herunterladen (XML)¦Télécharger la déclaration de réservation (XML)¦Scarica la comunicazione della prenotazione (XML)
Nº de lote (opcional)¦Batch no. (optional)¦Stapelnr. (optional)¦N° de lot (facultatif)¦N. lotto (facoltativo)
Número de lote¦Batch number¦Stapelnummer¦Numéro de lot¦Numero di lotto
Marcar como comunicado¦Mark as reported¦Als gemeldet markieren¦Marquer comme déclaré¦Segna come comunicato
Marcado como comunicado¦Marked as reported¦Als gemeldet markiert¦Marqué comme déclaré¦Segnato come comunicato
Código de establecimiento en SES.HOSPEDAJES (alojamientos)¦SES.HOSPEDAJES establishment code (accommodation)¦Betriebscode in SES.HOSPEDAJES (Unterkünfte)¦Code d'établissement SES.HOSPEDAJES (hébergements)¦Codice struttura SES.HOSPEDAJES (alloggi)
Te lo da el Ministerio del Interior al registrar el alojamiento en SES.HOSPEDAJES. Hace falta para el parte de viajeros.¦The Ministry of the Interior gives it to you when you register the property in SES.HOSPEDAJES. It is needed for the guest report.¦Das Innenministerium vergibt ihn bei der Registrierung der Unterkunft in SES.HOSPEDAJES. Er wird für die Gästemeldung benötigt.¦Le ministère de l'Intérieur vous le donne lors de l'enregistrement de l'hébergement dans SES.HOSPEDAJES. Il est nécessaire pour la fiche voyageurs.¦Te lo assegna il Ministero dell'Interno quando registri l'alloggio in SES.HOSPEDAJES. Serve per la schedina alloggiati.
Registro de viajeros¦Guest registry¦Gästeregister¦Registre des voyageurs¦Registro ospiti
Como plataforma intermediaria, V Concierge tiene que comunicar cada reserva de alojamiento a SES.HOSPEDAJES (Ministerio del Interior) en las 24 horas siguientes a hacerse o cancelarse. El alojamiento comunica además el parte de viajeros en las 24 horas siguientes a la entrada. Descarga el fichero, súbelo en SES.HOSPEDAJES → Alta masiva y márcalo aquí como comunicado.¦As an intermediary platform, V Concierge must report every accommodation booking to SES.HOSPEDAJES (Ministry of the Interior) within 24 hours of it being made or cancelled. The property also reports the guest data within 24 hours of check-in. Download the file, upload it in SES.HOSPEDAJES → Bulk upload and mark it here as reported.¦Als Vermittlungsplattform muss V Concierge jede Unterkunftsbuchung innerhalb von 24 Stunden nach Buchung oder Stornierung an SES.HOSPEDAJES (Innenministerium) melden. Die Unterkunft meldet zusätzlich die Gästedaten innerhalb von 24 Stunden nach der Anreise. Lade die Datei herunter, lade sie in SES.HOSPEDAJES → Massenupload hoch und markiere sie hier als gemeldet.¦En tant que plateforme intermédiaire, V Concierge doit déclarer chaque réservation d'hébergement à SES.HOSPEDAJES (ministère de l'Intérieur) dans les 24 heures suivant sa création ou son annulation. L'hébergement déclare en outre la fiche voyageurs dans les 24 heures suivant l'arrivée. Téléchargez le fichier, téléversez-le dans SES.HOSPEDAJES → Envoi massif et marquez-le ici comme déclaré.¦Come piattaforma intermediaria, V Concierge deve comunicare ogni prenotazione di alloggio a SES.HOSPEDAJES (Ministero dell'Interno) entro 24 ore dalla creazione o cancellazione. L'alloggio comunica inoltre la schedina alloggiati entro 24 ore dall'arrivo. Scarica il file, caricalo in SES.HOSPEDAJES → Caricamento massivo e segnalo qui come comunicato.
reservas sin comunicar¦bookings not reported¦nicht gemeldete Buchungen¦réservations non déclarées¦prenotazioni non comunicate
fuera de plazo¦overdue¦überfällig¦hors délai¦fuori termine
partes de viajeros pendientes¦guest reports pending¦ausstehende Gästemeldungen¦fiches voyageurs en attente¦schedine in sospeso
Reserva (V Concierge)¦Booking (V Concierge)¦Buchung (V Concierge)¦Réservation (V Concierge)¦Prenotazione (V Concierge)
Parte de viajeros¦Guest report¦Gästemeldung¦Fiche voyageurs¦Schedina alloggiati
Huéspedes¦Guests¦Gäste¦Clients¦Ospiti
sin código SES¦no SES code¦kein SES-Code¦sans code SES¦senza codice SES
Falta la lista¦List missing¦Liste fehlt¦Liste manquante¦Manca la lista
Fuera de plazo¦Overdue¦Überfällig¦Hors délai¦Fuori termine
No hay reservas de alojamiento en los últimos 30 días ni próximas.¦There are no accommodation bookings in the last 30 days or upcoming.¦Es gibt keine Unterkunftsbuchungen der letzten 30 Tage oder kommende.¦Aucune réservation d'hébergement ces 30 derniers jours ni à venir.¦Non ci sono prenotazioni di alloggio negli ultimi 30 giorni né in arrivo.
Los códigos de tipo de documento, pago (PLATF: plataforma de pago) y parentesco siguen el ejemplo oficial de SES.HOSPEDAJES. Para residentes en España, SES puede pedir el código INE del municipio: si al subir el fichero da error, añádelo en la propia plataforma.¦Document type, payment (PLATF: payment platform) and relationship codes follow the official SES.HOSPEDAJES example. For residents of Spain, SES may ask for the municipality's INE code: if the upload fails, add it on the platform itself.¦Die Codes für Dokumentart, Zahlung (PLATF: Zahlungsplattform) und Verwandtschaft folgen dem offiziellen Beispiel von SES.HOSPEDAJES. Für Einwohner Spaniens kann SES den INE-Gemeindecode verlangen: Wenn der Upload fehlschlägt, ergänze ihn direkt auf der Plattform.¦Les codes de type de document, de paiement (PLATF : plateforme de paiement) et de parenté suivent l'exemple officiel de SES.HOSPEDAJES. Pour les résidents en Espagne, SES peut demander le code INE de la commune : si l'envoi échoue, ajoutez-le sur la plateforme elle-même.¦I codici di tipo documento, pagamento (PLATF: piattaforma di pagamento) e parentela seguono l'esempio ufficiale di SES.HOSPEDAJES. Per i residenti in Spagna, SES può chiedere il codice INE del comune: se il caricamento dà errore, aggiungilo sulla piattaforma stessa.
La comunicación de la reserva la hace V Concierge¦The booking report is made by V Concierge¦Die Buchungsmeldung macht V Concierge¦La déclaration de la réservation est faite par V Concierge¦La comunicazione della prenotazione la fa V Concierge
El parte de viajeros lo comunica el alojamiento¦The guest report is submitted by the property¦Die Gästemeldung macht die Unterkunft¦La fiche voyageurs est déclarée par l'hébergement¦La schedina la comunica l'alloggio
Mensaje enviado. Te responderemos a la mayor brevedad.¦Message sent. We'll reply as soon as possible.¦Nachricht gesendet. Wir antworten so schnell wie möglich.¦Message envoyé. Nous vous répondrons dans les plus brefs délais.¦Messaggio inviato. Ti risponderemo il prima possibile.
@Villa blanca de estilo ibicenco con lámina de agua y jardín mediterráneo¦White Ibiza-style villa with a reflecting pool and Mediterranean garden¦Weiße Villa im Ibiza-Stil mit Wasserbecken und mediterranem Garten¦Villa blanche de style ibicenco avec bassin miroir et jardin méditerranéen¦Villa bianca in stile ibizenco con specchio d'acqua e giardino mediterraneo
Ibiza, exactamente como la imaginas¦Ibiza, exactly as you imagine it¦Ibiza, genau so, wie Sie es sich vorstellen¦Ibiza, exactement comme vous l'imaginez¦Ibiza, esattamente come la immagini
Villas privadas, yates, chófer, las mejores mesas de la isla y experiencias que no aparecen en ninguna guía. Un único interlocutor lo reserva todo por ti, con total discreción y precio final confirmado antes de pagar.¦Private villas, yachts, chauffeurs, the best tables on the island and experiences you won't find in any guide. A single point of contact books everything for you, with complete discretion and a final price confirmed before you pay.¦Private Villen, Yachten, Chauffeure, die besten Tische der Insel und Erlebnisse, die in keinem Reiseführer stehen. Ein einziger Ansprechpartner bucht alles für Sie – mit absoluter Diskretion und einem Endpreis, der vor der Zahlung bestätigt wird.¦Villas privées, yachts, chauffeurs, les meilleures tables de l'île et des expériences introuvables dans les guides. Un interlocuteur unique réserve tout pour vous, en toute discrétion, avec un prix final confirmé avant le paiement.¦Ville private, yacht, autisti, i migliori tavoli dell'isola ed esperienze che non troverai in nessuna guida. Un unico referente prenota tutto per te, con la massima discrezione e un prezzo finale confermato prima del pagamento.
Descubrir la colección¦Discover the collection¦Kollektion entdecken¦Découvrir la collection¦Scopri la collezione
Diseñar mi estancia¦Design my stay¦Meinen Aufenthalt gestalten¦Concevoir mon séjour¦Progetta il mio soggiorno
La colección Ibiza¦The Ibiza collection¦Die Ibiza-Kollektion¦La collection Ibiza¦La collezione Ibiza
Tu estancia, diseñada a medida¦Your stay, tailor-made¦Ihr Aufenthalt, maßgeschneidert¦Votre séjour, sur mesure¦Il tuo soggiorno, su misura
Cuéntanos cómo imaginas tu estancia y diseñaremos una propuesta privada que reúne todos los servicios en un único precio. Nuestro departamento comercial estudia cada solicitud personalmente y te responderá a la mayor brevedad. Al confirmar la reserva, un concierge personal se ocupará de cada detalle.¦Tell us how you imagine your stay and we'll design a private proposal that brings every service together at a single price. Our sales team reviews each request personally and will get back to you as soon as possible. Once you confirm your booking, a personal concierge will take care of every detail.¦Erzählen Sie uns, wie Sie sich Ihren Aufenthalt vorstellen, und wir gestalten ein privates Angebot, das alle Leistungen zu einem Gesamtpreis vereint. Unser Vertriebsteam prüft jede Anfrage persönlich und meldet sich so schnell wie möglich. Sobald Sie buchen, kümmert sich ein persönlicher Concierge um jedes Detail.¦Dites-nous comment vous imaginez votre séjour et nous concevrons une proposition privée réunissant tous les services pour un prix unique. Notre service commercial étudie chaque demande personnellement et vous répondra dans les plus brefs délais. Dès la confirmation de votre réservation, un concierge personnel s'occupera de chaque détail.¦Raccontaci come immagini il tuo soggiorno e creeremo una proposta privata che riunisce tutti i servizi in un unico prezzo. Il nostro reparto commerciale esamina personalmente ogni richiesta e ti risponderà il prima possibile. Alla conferma della prenotazione, un concierge personale si occuperà di ogni dettaglio.
. Nuestro departamento comercial está estudiando tu solicitud y te responderá a la mayor brevedad. Al confirmar la reserva, un concierge personal se ocupará de cada detalle.¦. Our sales team is reviewing your request and will get back to you as soon as possible. Once you confirm your booking, a personal concierge will take care of every detail.¦. Unser Vertriebsteam prüft Ihre Anfrage und meldet sich so schnell wie möglich. Sobald Sie buchen, kümmert sich ein persönlicher Concierge um jedes Detail.¦. Notre service commercial étudie votre demande et vous répondra dans les plus brefs délais. Dès la confirmation de votre réservation, un concierge personnel s'occupera de chaque détail.¦. Il nostro reparto commerciale sta esaminando la tua richiesta e ti risponderà il prima possibile. Alla conferma della prenotazione, un concierge personale si occuperà di ogni dettaglio.
Oportunidades exclusivas por tiempo limitado: noches libres en villas, yates y vuelos privados en vacío a precio preferente. Fechas y precio ya confirmados por el proveedor.¦Exclusive, limited-time opportunities: open nights in villas, yachts and empty-leg private flights at a preferential price. Dates and price already confirmed by the provider.¦Exklusive Gelegenheiten für kurze Zeit: freie Nächte in Villen, Yachten und Leerflüge im Privatjet zu Vorzugspreisen. Termine und Preis sind vom Anbieter bereits bestätigt.¦Des opportunités exclusives pour une durée limitée : nuits libres en villa, yachts et vols privés à vide à prix préférentiel. Dates et prix déjà confirmés par le prestataire.¦Opportunità esclusive per un tempo limitato: notti libere in villa, yacht e voli privati a vuoto a prezzo preferenziale. Date e prezzo già confermati dal fornitore.
Un círculo privado para quienes vuelven a Ibiza: crédito en cada reserva, traslados incluidos y un concierge que ya conoce tus preferencias.¦A private circle for those who keep coming back to Ibiza: credit on every booking, transfers included and a concierge who already knows your preferences.¦Ein privater Kreis für alle, die immer wieder nach Ibiza kommen: Guthaben bei jeder Buchung, inklusive Transfers und ein Concierge, der Ihre Vorlieben bereits kennt.¦Un cercle privé pour ceux qui reviennent à Ibiza : du crédit sur chaque réservation, les transferts inclus et un concierge qui connaît déjà vos préférences.¦Un circolo privato per chi torna a Ibiza: credito su ogni prenotazione, transfer inclusi e un concierge che conosce già le tue preferenze.
Las fiestas, cenas y conciertos más exclusivos de Ibiza. Asegura tus entradas y llévalas en el móvil, cada una con su código QR.¦The most exclusive parties, dinners and concerts in Ibiza. Secure your tickets and keep them on your phone, each with its own QR code.¦Die exklusivsten Partys, Dinner und Konzerte auf Ibiza. Sichern Sie sich Ihre Tickets und tragen Sie sie auf dem Handy bei sich, jedes mit eigenem QR-Code.¦Les fêtes, dîners et concerts les plus exclusifs d'Ibiza. Réservez vos billets et gardez-les sur votre téléphone, chacun avec son code QR.¦Le feste, le cene e i concerti più esclusivi di Ibiza. Assicurati i biglietti e portali sul telefono, ognuno con il suo codice QR.
Tu concierge personal se ocupa de todo durante tu estancia: reservas imposibles, cambios de última hora, traslados y cualquier petición especial. Escríbenos y te responderemos a la mayor brevedad.¦Your personal concierge takes care of everything during your stay: impossible reservations, last-minute changes, transfers and any special request. Write to us and we'll reply as soon as possible.¦Ihr persönlicher Concierge kümmert sich während Ihres Aufenthalts um alles: unmögliche Reservierungen, kurzfristige Änderungen, Transfers und jeden besonderen Wunsch. Schreiben Sie uns, wir antworten so schnell wie möglich.¦Votre concierge personnel s'occupe de tout pendant votre séjour : réservations impossibles, changements de dernière minute, transferts et toute demande particulière. Écrivez-nous, nous vous répondrons dans les plus brefs délais.¦Il tuo concierge personale si occupa di tutto durante il soggiorno: prenotazioni impossibili, cambi dell'ultimo minuto, transfer e qualsiasi richiesta speciale. Scrivici e ti risponderemo il prima possibile.
Presenta tu empresa y tus servicios a una clientela internacional de alto nivel. Revisamos cada propuesta y, una vez aprobada, tus servicios se publican en la web y en la app. Solo pagas una comisión por cada reserva.¦Present your company and services to a high-end international clientele. We review every application and, once approved, your services are published on the website and in the app. You only pay a commission on each booking.¦Präsentieren Sie Ihr Unternehmen und Ihre Leistungen einer anspruchsvollen internationalen Kundschaft. Wir prüfen jede Bewerbung; nach der Freigabe erscheinen Ihre Leistungen auf der Website und in der App. Sie zahlen nur eine Provision pro Buchung.¦Présentez votre entreprise et vos services à une clientèle internationale haut de gamme. Nous étudions chaque candidature et, une fois approuvée, vos services sont publiés sur le site et dans l'application. Vous ne payez qu'une commission sur chaque réservation.¦Presenta la tua azienda e i tuoi servizi a una clientela internazionale di alto livello. Esaminiamo ogni proposta e, una volta approvata, i tuoi servizi vengono pubblicati sul sito e nell'app. Paghi solo una commissione su ogni prenotazione.
V Concierge · Concierge privado de lujo en Ibiza¦V Concierge · Private luxury concierge in Ibiza¦V Concierge · Privater Luxus-Concierge auf Ibiza¦V Concierge · Conciergerie privée de luxe à Ibiza¦V Concierge · Concierge privato di lusso a Ibiza
Concierge privado de lujo en Ibiza: villas, yates, chófer, mesas VIP, alta gastronomía y experiencias exclusivas, reservadas con total discreción.¦Private luxury concierge in Ibiza: villas, yachts, chauffeurs, VIP tables, fine dining and exclusive experiences, booked with complete discretion.¦Privater Luxus-Concierge auf Ibiza: Villen, Yachten, Chauffeure, VIP-Tische, Spitzengastronomie und exklusive Erlebnisse – mit absoluter Diskretion gebucht.¦Conciergerie privée de luxe à Ibiza : villas, yachts, chauffeurs, tables VIP, haute gastronomie et expériences exclusives, réservés en toute discrétion.¦Concierge privato di lusso a Ibiza: ville, yacht, autisti, tavoli VIP, alta cucina ed esperienze esclusive, prenotati con la massima discrezione.
Incluido en el total del viaje¦Included in the trip total¦Im Gesamtpreis der Reise enthalten¦Inclus dans le total du voyage¦Incluso nel totale del viaggio
Apertura · febrero 2027¦Opening · February 2027¦Eröffnung · Februar 2027¦Ouverture · février 2027¦Apertura · febbraio 2027
Sé de los primeros en Ibiza¦Be among the first in Ibiza¦Gehören Sie zu den Ersten auf Ibiza¦Soyez parmi les premiers à Ibiza¦Sii tra i primi a Ibiza
Invitación de¦Invitation from¦Einladung von¦Invitation de¦Invito di
Abrimos en febrero. Apúntate y te avisaremos antes que a nadie, con acceso preferente a villas, barcos y las mesas más buscadas de la temporada.¦We open in February. Sign up and we will let you know before anyone else, with priority access to villas, boats and the most sought-after tables of the season.¦Wir eröffnen im Februar. Tragen Sie sich ein, und wir informieren Sie vor allen anderen – mit bevorzugtem Zugang zu Villen, Booten und den begehrtesten Tischen der Saison.¦Nous ouvrons en février. Inscrivez-vous et vous serez informé avant tout le monde, avec un accès prioritaire aux villas, aux bateaux et aux tables les plus convoitées de la saison.¦Apriamo a febbraio. Iscriviti e ti avviseremo prima di chiunque altro, con accesso prioritario a ville, barche e ai tavoli più ambiti della stagione.
¿Cuándo piensas viajar?¦When are you planning to travel?¦Wann möchten Sie reisen?¦Quand pensez-vous voyager ?¦Quando pensi di viaggiare?
Aún no lo sé¦I don't know yet¦Ich weiß es noch nicht¦Je ne sais pas encore¦Non lo so ancora
Primavera 2027¦Spring 2027¦Frühling 2027¦Printemps 2027¦Primavera 2027
Verano 2027¦Summer 2027¦Sommer 2027¦Été 2027¦Estate 2027
Otoño 2027¦Autumn 2027¦Herbst 2027¦Automne 2027¦Autunno 2027
Lo que te interesa¦What interests you¦Was Sie interessiert¦Ce qui vous intéresse¦Cosa ti interessa
Barcos y yates¦Boats and yachts¦Boote und Yachten¦Bateaux et yachts¦Barche e yacht
Chófer y coches¦Chauffeur and cars¦Chauffeur und Fahrzeuge¦Chauffeur et voitures¦Autista e auto
Bienestar y spa¦Wellness and spa¦Wellness und Spa¦Bien-être et spa¦Benessere e spa
Seguridad privada¦Private security¦Privater Personenschutz¦Sécurité privée¦Sicurezza privata
Quiero que V Concierge me avise de la apertura y he leído la política de privacidad.¦I would like V Concierge to let me know when it opens, and I have read the privacy policy.¦Ich möchte, dass V Concierge mich über die Eröffnung informiert, und habe die Datenschutzerklärung gelesen.¦Je souhaite que V Concierge me prévienne de l'ouverture et j'ai lu la politique de confidentialité.¦Desidero che V Concierge mi avvisi dell'apertura e ho letto l'informativa sulla privacy.
Además, quiero recibir propuestas y novedades de V Concierge por email. Puedo darme de baja cuando quiera.¦I would also like to receive offers and news from V Concierge by email. I can unsubscribe at any time.¦Außerdem möchte ich Angebote und Neuigkeiten von V Concierge per E-Mail erhalten. Ich kann mich jederzeit abmelden.¦Je souhaite aussi recevoir par email des propositions et des nouveautés de V Concierge. Je peux me désinscrire à tout moment.¦Desidero inoltre ricevere via email proposte e novità di V Concierge. Posso annullare l'iscrizione in qualsiasi momento.
Responsable: V Concierge. Usamos tu email solo para avisarte de la apertura y, si lo marcas, para enviarte propuestas. No lo compartimos con nadie, tampoco con quien te ha invitado. Cada email lleva un enlace para darte de baja.¦Data controller: V Concierge. We use your email only to let you know about the opening and, if you tick the box, to send you offers. We do not share it with anyone, including whoever invited you. Every email includes an unsubscribe link.¦Verantwortlicher: V Concierge. Wir verwenden Ihre E-Mail-Adresse nur, um Sie über die Eröffnung zu informieren und – wenn Sie es ankreuzen – Ihnen Angebote zu senden. Wir geben sie an niemanden weiter, auch nicht an die Person, die Sie eingeladen hat. Jede E-Mail enthält einen Abmeldelink.¦Responsable du traitement : V Concierge. Nous utilisons votre email uniquement pour vous prévenir de l'ouverture et, si vous cochez la case, pour vous envoyer des propositions. Nous ne le partageons avec personne, pas même avec qui vous a invité. Chaque email contient un lien de désinscription.¦Titolare del trattamento: V Concierge. Usiamo la tua email solo per avvisarti dell'apertura e, se lo selezioni, per inviarti proposte. Non la condividiamo con nessuno, nemmeno con chi ti ha invitato. Ogni email contiene un link per annullare l'iscrizione.
Apuntarme¦Sign me up¦Eintragen¦M'inscrire¦Iscrivimi
Escribe un email válido¦Enter a valid email¦Geben Sie eine gültige E-Mail-Adresse ein¦Saisissez un email valide¦Inserisci un'email valida
Marca la casilla para que podamos avisarte¦Tick the box so we can let you know¦Bitte kreuzen Sie das Kästchen an, damit wir Sie informieren können¦Cochez la case pour que nous puissions vous prévenir¦Seleziona la casella così possiamo avvisarti
No se ha podido guardar. Inténtalo de nuevo.¦It could not be saved. Please try again.¦Speichern fehlgeschlagen. Bitte versuchen Sie es erneut.¦L'enregistrement a échoué. Veuillez réessayer.¦Impossibile salvare. Riprova.
Ya estás en la lista¦You're on the list¦Sie stehen auf der Liste¦Vous êtes sur la liste¦Sei nella lista
Gracias. Te escribiremos antes de abrir. Mientras tanto, puedes ver la colección o contarnos tu viaje.¦Thank you. We will write to you before we open. In the meantime, you can browse the collection or tell us about your trip.¦Vielen Dank. Wir schreiben Ihnen vor der Eröffnung. Bis dahin können Sie die Kollektion ansehen oder uns von Ihrer Reise erzählen.¦Merci. Nous vous écrirons avant l'ouverture. En attendant, vous pouvez découvrir la collection ou nous parler de votre voyage.¦Grazie. Ti scriveremo prima dell'apertura. Nel frattempo puoi scoprire la collezione o raccontarci il tuo viaggio.
Ver la colección¦View the collection¦Kollektion ansehen¦Voir la collection¦Scopri la collezione
Abrimos en febrero: apúntate a la lista de espera →¦We open in February: join the waiting list →¦Eröffnung im Februar: Tragen Sie sich in die Warteliste ein →¦Ouverture en février : inscrivez-vous sur la liste d'attente →¦Apriamo a febbraio: iscriviti alla lista d'attesa →
Te has dado de baja. No volveremos a escribirte.¦You have unsubscribed. We will not write to you again.¦Sie haben sich abgemeldet. Wir schreiben Ihnen nicht mehr.¦Vous êtes désinscrit. Nous ne vous écrirons plus.¦Hai annullato l'iscrizione. Non ti scriveremo più.
Este enlace de baja ya no es válido.¦This unsubscribe link is no longer valid.¦Dieser Abmeldelink ist nicht mehr gültig.¦Ce lien de désinscription n'est plus valide.¦Questo link per annullare l'iscrizione non è più valido.
Invitar clientes¦Invite clients¦Kunden einladen¦Inviter des clients¦Invita clienti
Invita a tus clientes a la lista de espera¦Invite your clients to the waiting list¦Laden Sie Ihre Kunden auf die Warteliste ein¦Invitez vos clients sur la liste d'attente¦Invita i tuoi clienti alla lista d'attesa
Comparte este enlace con tus clientes. Cada persona se apunta ella misma y nos da su permiso; por eso no vemos ni te pedimos sus datos, y tú tampoco los recibes. Aquí ves cuántas personas se han apuntado con tu enlace.¦Share this link with your clients. Each person signs up themselves and gives us their consent, so we do not ask you for their details and you do not receive them either. Here you can see how many people have signed up with your link.¦Teilen Sie diesen Link mit Ihren Kunden. Jede Person trägt sich selbst ein und gibt uns ihre Einwilligung; deshalb fragen wir Sie nicht nach ihren Daten, und Sie erhalten sie auch nicht. Hier sehen Sie, wie viele Personen sich über Ihren Link eingetragen haben.¦Partagez ce lien avec vos clients. Chaque personne s'inscrit elle-même et nous donne son accord ; c'est pourquoi nous ne vous demandons pas leurs données et vous ne les recevez pas non plus. Vous voyez ici combien de personnes se sont inscrites avec votre lien.¦Condividi questo link con i tuoi clienti. Ogni persona si iscrive da sé e ci dà il proprio consenso; per questo non ti chiediamo i loro dati e nemmeno tu li ricevi. Qui vedi quante persone si sono iscritte con il tuo link.
personas apuntadas con tu enlace¦people signed up with your link¦Personen über Ihren Link eingetragen¦personnes inscrites avec votre lien¦persone iscritte con il tuo link
Copiar¦Copy¦Kopieren¦Copier¦Copia
@Tu enlace¦Your link¦Ihr Link¦Votre lien¦Il tuo link
No se ha podido cargar tu enlace.¦Your link could not be loaded.¦Ihr Link konnte nicht geladen werden.¦Impossible de charger votre lien.¦Impossibile caricare il tuo link.
Los vuelos privados se pagan por transferencia bancaria o con el TPV de nuestro banco. Tu concierge te envía los datos de pago y la referencia de tu reserva.¦Private flights are paid by bank transfer or through our bank's card terminal. Your concierge will send you the payment details and your booking reference.¦Privatflüge werden per Banküberweisung oder über das Kartenterminal unserer Bank bezahlt. Ihr Concierge sendet Ihnen die Zahlungsdaten und die Referenz Ihrer Buchung.¦Les vols privés se règlent par virement bancaire ou via le terminal de paiement de notre banque. Votre concierge vous envoie les coordonnées de paiement et la référence de votre réservation.¦I voli privati si pagano con bonifico bancario o tramite il POS della nostra banca. Il tuo concierge ti invia i dati per il pagamento e il riferimento della prenotazione.
Pedir los datos de pago¦Request payment details¦Zahlungsdaten anfordern¦Demander les coordonnées de paiement¦Richiedi i dati di pagamento
Solo 500 plazas para la apertura · quedan¦Only 500 places for the opening · remaining:¦Nur 500 Plätze zur Eröffnung · noch frei:¦Seulement 500 places pour l'ouverture · restantes :¦Solo 500 posti per l'apertura · ne restano
Las 500 plazas de la apertura están completas. Puedes apuntarte en reserva: si se libera una plaza, es tuya por orden de llegada.¦All 500 places for the opening are taken. You can join the reserve list: if a place becomes free, it goes to the next person in line.¦Alle 500 Plätze zur Eröffnung sind vergeben. Sie können sich auf die Reserveliste setzen lassen: Wird ein Platz frei, geht er an den Nächsten in der Reihenfolge der Anmeldung.¦Les 500 places de l'ouverture sont prises. Vous pouvez vous inscrire sur la liste de réserve : si une place se libère, elle revient au suivant par ordre d'arrivée.¦I 500 posti per l'apertura sono esauriti. Puoi iscriverti alla lista di riserva: se si libera un posto, è tuo in ordine di arrivo.
Estás en la lista de reserva¦You're on the reserve list¦Sie stehen auf der Reserveliste¦Vous êtes sur la liste de réserve¦Sei nella lista di riserva
Las 500 plazas de la apertura están completas. Si se libera una, te avisamos por orden de llegada.¦All 500 places for the opening are taken. If one becomes free, we will let you know in order of sign-up.¦Alle 500 Plätze zur Eröffnung sind vergeben. Wird einer frei, informieren wir Sie in der Reihenfolge der Anmeldung.¦Les 500 places de l'ouverture sont prises. Si une place se libère, nous vous prévenons par ordre d'arrivée.¦I 500 posti per l'apertura sono esauriti. Se se ne libera uno, ti avvisiamo in ordine di arrivo.
Apellidos¦Surname¦Nachname¦Nom¦Cognome
Idioma preferido¦Preferred language¦Bevorzugte Sprache¦Langue préférée¦Lingua preferita
Acepta WhatsApp en este teléfono¦Accepts WhatsApp on this number¦Akzeptiert WhatsApp unter dieser Nummer¦Accepte WhatsApp sur ce numéro¦Accetta WhatsApp su questo numero
Documento de identidad¦Identity document¦Ausweisdokument¦Pièce d'identité¦Documento d'identità
Tipo de documento¦Document type¦Dokumentart¦Type de document¦Tipo di documento
Otro documento oficial¦Other official document¦Anderes amtliches Dokument¦Autre document officiel¦Altro documento ufficiale
País de expedición¦Issuing country¦Ausstellungsland¦Pays de délivrance¦Paese di rilascio
Fecha de caducidad¦Expiry date¦Ablaufdatum¦Date d'expiration¦Data di scadenza
Estancia y referencia¦Stay and reference¦Aufenthalt und Referenz¦Séjour et référence¦Soggiorno e riferimento
Tu referencia (n.º de reserva o expediente)¦Your reference (booking or file no.)¦Ihre Referenz (Buchungs- oder Vorgangsnr.)¦Votre référence (n° de réservation ou de dossier)¦Il tuo riferimento (n. di prenotazione o pratica)
N.º de habitación o suite¦Room or suite no.¦Zimmer- oder Suitennummer¦N° de chambre ou suite¦N. di camera o suite
N.º de personas¦No. of guests¦Anzahl Personen¦Nombre de personnes¦N. di persone
Dirección (opcional, para facturas)¦Address (optional, for invoices)¦Adresse (optional, für Rechnungen)¦Adresse (facultative, pour les factures)¦Indirizzo (facoltativo, per le fatture)
Estos datos solo los ven tu empresa y V Concierge. Se usan para la reserva y, cuando la ley lo exige (por ejemplo, en alojamientos o alquiler de vehículos), para el registro de viajeros. Pide los datos del documento solo si el servicio los necesita.¦Only your company and V Concierge can see these details. They are used for the booking and, where the law requires it (for example for accommodation or vehicle rental), for the traveller register. Only ask for document details if the service needs them.¦Diese Daten sehen nur Ihr Unternehmen und V Concierge. Sie werden für die Buchung und, wo gesetzlich vorgeschrieben (z. B. bei Unterkünften oder Fahrzeugmiete), für die Gästeregistrierung verwendet. Fragen Sie Ausweisdaten nur ab, wenn der Service sie erfordert.¦Seuls votre entreprise et V Concierge voient ces données. Elles servent à la réservation et, lorsque la loi l'exige (par exemple pour un hébergement ou une location de véhicule), au registre des voyageurs. Ne demandez les données du document que si le service les exige.¦Questi dati li vedono solo la tua azienda e V Concierge. Servono per la prenotazione e, quando la legge lo richiede (ad esempio per alloggi o noleggio di veicoli), per la registrazione dei viaggiatori. Chiedi i dati del documento solo se il servizio li richiede.
Estancia y notas¦Stay and notes¦Aufenthalt und Notizen¦Séjour et notes¦Soggiorno e note
Escribe el nombre del cliente¦Enter the client's name¦Geben Sie den Namen des Kunden ein¦Saisissez le nom du client¦Inserisci il nome del cliente
Elige el tipo de documento¦Choose the document type¦Wählen Sie die Dokumentart¦Choisissez le type de document¦Scegli il tipo di documento
El DNI no es válido: revisa los números y la letra¦The DNI is not valid: check the numbers and the letter¦Die DNI ist ungültig: Prüfen Sie Ziffern und Buchstaben¦Le DNI n'est pas valide : vérifiez les chiffres et la lettre¦Il DNI non è valido: controlla i numeri e la lettera
El NIE no es válido: revisa la letra inicial, los números y la letra final¦The NIE is not valid: check the first letter, the numbers and the last letter¦Die NIE ist ungültig: Prüfen Sie den ersten Buchstaben, die Ziffern und den letzten Buchstaben¦Le NIE n'est pas valide : vérifiez la lettre initiale, les chiffres et la lettre finale¦Il NIE non è valido: controlla la lettera iniziale, i numeri e la lettera finale
La salida no puede ser antes de la llegada¦Departure cannot be before arrival¦Die Abreise kann nicht vor der Anreise liegen¦Le départ ne peut pas être avant l'arrivée¦La partenza non può essere prima dell'arrivo
Solo 500 plazas para la apertura¦Only 500 places for the opening¦Nur 500 Plätze zur Eröffnung¦Seulement 500 places pour l'ouverture¦Solo 500 posti per l'apertura
Cartel para tus clientes¦Poster for your clients¦Plakat für Ihre Kunden¦Affiche pour vos clients¦Locandina per i tuoi clienti
Un cartel con tu nombre y tu código QR para la recepción, las habitaciones o tus emails a clientes. Elige el idioma, ábrelo y guárdalo como PDF o imprímelo.¦A poster with your name and your QR code for reception, the rooms or your emails to clients. Choose the language, open it and save it as a PDF or print it.¦Ein Plakat mit Ihrem Namen und Ihrem QR-Code für die Rezeption, die Zimmer oder Ihre E-Mails an Kunden. Wählen Sie die Sprache, öffnen Sie es und speichern Sie es als PDF oder drucken Sie es.¦Une affiche avec votre nom et votre QR code pour la réception, les chambres ou vos emails aux clients. Choisissez la langue, ouvrez-la et enregistrez-la en PDF ou imprimez-la.¦Una locandina con il tuo nome e il tuo QR code per la reception, le camere o le tue email ai clienti. Scegli la lingua, aprila e salvala in PDF o stampala.
Idioma del cartel¦Poster language¦Sprache des Plakats¦Langue de l'affiche¦Lingua della locandina
Abrir el cartel¦Open the poster¦Plakat öffnen¦Ouvrir l'affiche¦Apri la locandina
Permite las ventanas emergentes para abrir el cartel¦Allow pop-ups to open the poster¦Erlauben Sie Pop-ups, um das Plakat zu öffnen¦Autorisez les fenêtres contextuelles pour ouvrir l'affiche¦Consenti le finestre pop-up per aprire la locandina
@QR de tu enlace¦QR code for your link¦QR-Code Ihres Links¦QR code de votre lien¦QR code del tuo link
Asistente¦Assistant¦Assistent¦Assistant¦Assistente
Hablar con el asistente¦Talk to the assistant¦Mit dem Assistenten sprechen¦Parler à l'assistant¦Parla con l'assistente
¿Prefiere contárnoslo conversando? Hable con nuestro asistente de viajes →¦Would you rather tell us in a conversation? Talk to our travel assistant →¦Erzählen Sie es uns lieber im Gespräch? Sprechen Sie mit unserem Reiseassistenten →¦Vous préférez nous le raconter en conversant ? Parlez à notre assistant de voyage →¦Preferisce raccontarcelo conversando? Parli con il nostro assistente di viaggio →
Asistente de viajes¦Travel assistant¦Reiseassistent¦Assistant de voyage¦Assistente di viaggio
Su viaje, conversando¦Your trip, in conversation¦Ihre Reise im Gespräch¦Votre voyage, en conversation¦Il Suo viaggio, conversando
Cuéntenos a dónde quiere ir y cómo lo imagina. Le recomendamos el mejor momento, los planes de nuestra colección y las alternativas más exclusivas; cuando el plan le guste, su concierge le envía un presupuesto cerrado y sin compromiso.¦Tell us where you would like to go and how you imagine it. We recommend the best time, the plans in our collection and the most exclusive alternatives; when you like the plan, your concierge sends you a fixed, no-obligation quote.¦Erzählen Sie uns, wohin Sie reisen möchten und wie Sie es sich vorstellen. Wir empfehlen Ihnen die beste Reisezeit, die Pläne unserer Kollektion und die exklusivsten Alternativen; wenn Ihnen der Plan gefällt, sendet Ihnen Ihr Concierge ein Festpreisangebot ohne Verpflichtung.¦Dites-nous où vous souhaitez aller et comment vous l'imaginez. Nous vous recommandons le meilleur moment, les plans de notre collection et les alternatives les plus exclusives ; quand le plan vous plaît, votre concierge vous envoie un devis ferme et sans engagement.¦Ci dica dove desidera andare e come lo immagina. Le consigliamo il momento migliore, i piani della nostra collezione e le alternative più esclusive; quando il piano Le piace, il Suo concierge Le invia un preventivo definitivo e senza impegno.
¿Cuál es la mejor época para viajar a Ibiza?¦When is the best time to travel to Ibiza?¦Wann ist die beste Reisezeit für Ibiza?¦Quelle est la meilleure période pour aller à Ibiza ?¦Qual è il periodo migliore per andare a Ibiza?
Un fin de semana romántico en Ibiza¦A romantic weekend in Ibiza¦Ein romantisches Wochenende auf Ibiza¦Un week-end romantique à Ibiza¦Un weekend romantico a Ibiza
Ideas para un viaje en familia¦Ideas for a family trip¦Ideen für eine Familienreise¦Des idées pour un voyage en famille¦Idee per un viaggio in famiglia
Qué está de moda este verano¦What's in fashion this summer¦Was diesen Sommer angesagt ist¦Ce qui est tendance cet été¦Cosa va di moda quest'estate
Su mensaje¦Your message¦Ihre Nachricht¦Votre message¦Il Suo messaggio
Las respuestas las genera una inteligencia artificial con información actualizada a diario; los precios y la disponibilidad los confirma su concierge en el presupuesto.¦Answers are generated by artificial intelligence with information updated daily; prices and availability are confirmed by your concierge in the quote.¦Die Antworten erstellt eine künstliche Intelligenz mit täglich aktualisierten Informationen; Preise und Verfügbarkeit bestätigt Ihr Concierge im Angebot.¦Les réponses sont générées par une intelligence artificielle avec des informations mises à jour chaque jour ; les prix et la disponibilité sont confirmés par votre concierge dans le devis.¦Le risposte sono generate da un'intelligenza artificiale con informazioni aggiornate ogni giorno; prezzi e disponibilità li conferma il Suo concierge nel preventivo.
Empezar de nuevo¦Start again¦Neu beginnen¦Recommencer¦Ricomincia
Bienvenido a V Concierge. Soy su asistente de viajes: le recomiendo el mejor momento para viajar, qué hacer y los lugares más deseados, y le preparo un plan a su medida.¦Welcome to V Concierge. I am your travel assistant: I recommend the best time to travel, what to do and the most sought-after places, and I prepare a plan tailored to you.¦Willkommen bei V Concierge. Ich bin Ihr Reiseassistent: Ich empfehle Ihnen die beste Reisezeit, was Sie unternehmen können und die begehrtesten Orte, und ich erstelle Ihnen einen Plan nach Maß.¦Bienvenue chez V Concierge. Je suis votre assistant de voyage : je vous recommande le meilleur moment pour voyager, que faire et les lieux les plus prisés, et je vous prépare un plan sur mesure.¦Benvenuto in V Concierge. Sono il Suo assistente di viaggio: Le consiglio il momento migliore per partire, cosa fare e i luoghi più ambiti, e Le preparo un piano su misura.
¿A dónde le gustaría ir y en qué fechas?¦Where would you like to go, and on what dates?¦Wohin möchten Sie reisen und wann?¦Où souhaiteriez-vous aller, et à quelles dates ?¦Dove le piacerebbe andare e in quali date?
Plan propuesto¦Proposed plan¦Vorgeschlagener Plan¦Plan proposé¦Piano proposto
Presupuesto pedido. Referencia:¦Quote requested. Reference:¦Angebot angefragt. Referenz:¦Devis demandé. Référence :¦Preventivo richiesto. Riferimento:
Pedir presupuesto sin compromiso¦Request a no-obligation quote¦Unverbindliches Angebot anfragen¦Demander un devis sans engagement¦Richiedi un preventivo senza impegno
Preparando su respuesta…¦Preparing your answer…¦Ihre Antwort wird vorbereitet…¦Préparation de votre réponse…¦Sto preparando la risposta…
Fuentes¦Sources¦Quellen¦Sources¦Fonti
Modo demostración¦Demo mode¦Demomodus¦Mode démonstration¦Modalità dimostrativa
Ha alcanzado el límite de mensajes de hoy para visitantes. Inicie sesión para seguir conversando, o cuéntenos su viaje en «A medida».¦You have reached today's message limit for visitors. Sign in to keep talking, or tell us about your trip in «Tailor-made».¦Sie haben das heutige Nachrichtenlimit für Besucher erreicht. Melden Sie sich an, um weiterzuschreiben, oder erzählen Sie uns von Ihrer Reise unter «Maßgeschneidert».¦Vous avez atteint la limite de messages du jour pour les visiteurs. Connectez-vous pour continuer, ou racontez-nous votre voyage dans « Sur mesure ».¦Ha raggiunto il limite di messaggi di oggi per i visitatori. Acceda per continuare a conversare, oppure ci racconti il Suo viaggio in «Su misura».
Ha alcanzado el límite de mensajes de hoy. Mañana seguimos encantados; mientras tanto, su concierge le atiende en el chat.¦You have reached today's message limit. We will gladly continue tomorrow; meanwhile, your concierge is available in the chat.¦Sie haben das heutige Nachrichtenlimit erreicht. Morgen geht es gerne weiter; bis dahin ist Ihr Concierge im Chat für Sie da.¦Vous avez atteint la limite de messages du jour. Nous reprendrons volontiers demain ; en attendant, votre concierge vous répond dans le chat.¦Ha raggiunto il limite di messaggi di oggi. Domani proseguiamo volentieri; nel frattempo il Suo concierge La assiste in chat.
No he podido responder en este momento. Inténtelo de nuevo en unos minutos.¦I could not answer right now. Please try again in a few minutes.¦Ich konnte gerade nicht antworten. Bitte versuchen Sie es in einigen Minuten erneut.¦Je n'ai pas pu répondre pour le moment. Veuillez réessayer dans quelques minutes.¦Non sono riuscito a rispondere in questo momento. Riprovi tra qualche minuto.
Su concierge le enviará un presupuesto cerrado a la mayor brevedad. Sin compromiso: usted decide después.¦Your concierge will send you a fixed quote as soon as possible. No obligation: you decide afterwards.¦Ihr Concierge sendet Ihnen so bald wie möglich ein Festpreisangebot. Unverbindlich: Sie entscheiden danach.¦Votre concierge vous enverra un devis ferme dans les meilleurs délais. Sans engagement : vous décidez ensuite.¦Il Suo concierge Le invierà un preventivo definitivo al più presto. Senza impegno: decide Lei dopo.
Algo más que deba saber su concierge¦Anything else your concierge should know¦Was Ihr Concierge sonst noch wissen sollte¦Autre chose que votre concierge doit savoir¦Altro che il Suo concierge dovrebbe sapere
Acepto que V Concierge use estos datos para preparar mi presupuesto.¦I agree that V Concierge may use these details to prepare my quote.¦Ich bin einverstanden, dass V Concierge diese Daten zur Erstellung meines Angebots verwendet.¦J'accepte que V Concierge utilise ces données pour préparer mon devis.¦Accetto che V Concierge utilizzi questi dati per preparare il mio preventivo.
Gracias. Su solicitud ya está en manos de su concierge, que le enviará un presupuesto cerrado y sin compromiso a la mayor brevedad. Si lo desea, seguimos afinando el plan.¦Thank you. Your request is now with your concierge, who will send you a fixed, no-obligation quote as soon as possible. If you wish, we can keep refining the plan.¦Vielen Dank. Ihre Anfrage liegt jetzt bei Ihrem Concierge, der Ihnen so bald wie möglich ein unverbindliches Festpreisangebot sendet. Wenn Sie möchten, verfeinern wir den Plan weiter.¦Merci. Votre demande est entre les mains de votre concierge, qui vous enverra un devis ferme et sans engagement dans les meilleurs délais. Si vous le souhaitez, nous continuons à affiner le plan.¦Grazie. La Sua richiesta è ora nelle mani del Suo concierge, che Le invierà al più presto un preventivo definitivo e senza impegno. Se desidera, continuiamo a perfezionare il piano.
@Escriba aquí: destino, fechas, con quién viaja…¦Write here: destination, dates, who you are travelling with…¦Schreiben Sie hier: Reiseziel, Daten, mit wem Sie reisen…¦Écrivez ici : destination, dates, avec qui vous voyagez…¦Scriva qui: destinazione, date, con chi viaggia…
Trabaja con nosotros¦Work with us¦Arbeiten Sie mit uns¦Travaillez avec nous¦Lavora con noi
Buscamos personas que disfruten haciendo fácil lo difícil: concierges, comerciales y perfiles de operaciones con trato exquisito e idiomas. Si no ves tu puesto, envíanos tu candidatura espontánea.¦We are looking for people who enjoy making the difficult easy: concierges, sales and operations profiles with impeccable manners and languages. If you don't see your role, send us an open application.¦Wir suchen Menschen, die gerne Schwieriges einfach machen: Concierges, Vertriebs- und Operations-Profile mit tadellosen Umgangsformen und Sprachkenntnissen. Wenn Ihre Stelle nicht dabei ist, senden Sie uns eine Initiativbewerbung.¦Nous recherchons des personnes qui aiment rendre facile ce qui est difficile : concierges, commerciaux et profils opérations, au sens du service irréprochable et parlant plusieurs langues. Si votre poste n'apparaît pas, envoyez-nous une candidature spontanée.¦Cerchiamo persone a cui piace rendere facile ciò che è difficile: concierge, commerciali e profili operativi con un tratto impeccabile e conoscenza delle lingue. Se non trovi il tuo ruolo, inviaci una candidatura spontanea.
Envías tu CV en un minuto, sin crear cuenta¦Send your CV in one minute, no account needed¦Lebenslauf in einer Minute senden, ohne Konto¦Envoyez votre CV en une minute, sans créer de compte¦Invii il CV in un minuto, senza creare un account
Te confirmamos por email que lo hemos recibido¦We confirm by email that we have received it¦Wir bestätigen den Eingang per E-Mail¦Nous vous confirmons sa réception par e-mail¦Ti confermiamo per email di averlo ricevuto
Lo revisamos en 15 días y te contamos el resultado¦We review it within 15 days and tell you the outcome¦Wir prüfen ihn innerhalb von 15 Tagen und teilen Ihnen das Ergebnis mit¦Nous l'étudions sous 15 jours et vous donnons la réponse¦Lo valutiamo entro 15 giorni e ti comunichiamo l'esito
Ofertas abiertas¦Open positions¦Offene Stellen¦Offres ouvertes¦Posizioni aperte
Ahora mismo no hay ofertas abiertas. Puedes enviarnos tu candidatura espontánea.¦There are no open positions right now. You can send us an open application.¦Derzeit gibt es keine offenen Stellen. Sie können uns eine Initiativbewerbung senden.¦Aucune offre n'est ouverte pour le moment. Vous pouvez nous envoyer une candidature spontanée.¦Al momento non ci sono posizioni aperte. Puoi inviarci una candidatura spontanea.
Envía tu candidatura¦Send your application¦Bewerbung senden¦Envoyez votre candidature¦Invia la tua candidatura
Candidatura espontánea¦Open application¦Initiativbewerbung¦Candidature spontanée¦Candidatura spontanea
Área que te interesa¦Area you are interested in¦Bereich, der Sie interessiert¦Domaine qui vous intéresse¦Area che ti interessa
Concierge y atención al cliente¦Concierge and customer service¦Concierge und Kundenservice¦Conciergerie et service client¦Concierge e assistenza clienti
Marketing y redes¦Marketing and social media¦Marketing und soziale Medien¦Marketing et réseaux sociaux¦Marketing e social media
Ciudad donde vives¦City where you live¦Wohnort¦Ville de résidence¦Città in cui vivi
Idiomas¦Languages¦Sprachen¦Langues¦Lingue
Cuéntanos por qué quieres trabajar con nosotros¦Tell us why you want to work with us¦Erzählen Sie uns, warum Sie mit uns arbeiten möchten¦Dites-nous pourquoi vous voulez travailler avec nous¦Raccontaci perché vuoi lavorare con noi
Tu CV¦Your CV¦Ihr Lebenslauf¦Votre CV¦Il tuo CV
(PDF o Word, 5 MB como máximo)¦(PDF or Word, 5 MB maximum)¦(PDF oder Word, maximal 5 MB)¦(PDF ou Word, 5 Mo maximum)¦(PDF o Word, massimo 5 MB)
No hace falta que incluyas foto, fecha de nacimiento, estado civil ni datos de salud: no los necesitamos para valorar tu candidatura. En V Concierge seleccionamos sin discriminación por origen, sexo, edad, orientación sexual, religión, discapacidad o cualquier otra circunstancia personal.¦You don't need to include a photo, date of birth, marital status or health data: we don't need them to assess your application. At V Concierge we select without discrimination on grounds of origin, sex, age, sexual orientation, religion, disability or any other personal circumstance.¦Sie müssen weder Foto, Geburtsdatum, Familienstand noch Gesundheitsdaten angeben: Wir brauchen sie nicht, um Ihre Bewerbung zu bewerten. Bei V Concierge wählen wir ohne Diskriminierung aufgrund von Herkunft, Geschlecht, Alter, sexueller Orientierung, Religion, Behinderung oder anderen persönlichen Umständen aus.¦Inutile d'indiquer photo, date de naissance, situation familiale ou données de santé : nous n'en avons pas besoin pour évaluer votre candidature. Chez V Concierge, nous recrutons sans discrimination liée à l'origine, au sexe, à l'âge, à l'orientation sexuelle, à la religion, au handicap ou à toute autre situation personnelle.¦Non serve includere foto, data di nascita, stato civile o dati sanitari: non ci servono per valutare la tua candidatura. In V Concierge selezioniamo senza discriminazioni per origine, sesso, età, orientamento sessuale, religione, disabilità o qualsiasi altra condizione personale.
Información sobre protección de datos¦Data protection information¦Informationen zum Datenschutz¦Informations sur la protection des données¦Informazioni sulla protezione dei dati
Responsable.¦Controller.¦Verantwortlicher.¦Responsable.¦Titolare.
Finalidad.¦Purpose.¦Zweck.¦Finalité.¦Finalità.
Gestionar tu candidatura y, si lo aceptas, tenerte en cuenta para futuras vacantes.¦To manage your application and, if you agree, to consider you for future vacancies.¦Ihre Bewerbung bearbeiten und Sie, wenn Sie zustimmen, für künftige Stellen berücksichtigen.¦Gérer votre candidature et, si vous l'acceptez, vous proposer de futurs postes.¦Gestire la tua candidatura e, se lo accetti, considerarti per future posizioni.
Base legal.¦Legal basis.¦Rechtsgrundlage.¦Base juridique.¦Base giuridica.
Tu consentimiento, que puedes retirar cuando quieras.¦Your consent, which you can withdraw at any time.¦Ihre Einwilligung, die Sie jederzeit widerrufen können.¦Votre consentement, que vous pouvez retirer à tout moment.¦Il tuo consenso, che puoi revocare quando vuoi.
Conservación.¦Retention.¦Speicherdauer.¦Conservation.¦Conservazione.
Hasta terminar el proceso, con un máximo de 6 meses; 12 meses si aceptas futuras vacantes.¦Until the process ends, for a maximum of 6 months; 12 months if you agree to future vacancies.¦Bis zum Ende des Verfahrens, höchstens 6 Monate; 12 Monate, wenn Sie künftigen Stellen zustimmen.¦Jusqu'à la fin du processus, 6 mois au maximum ; 12 mois si vous acceptez les futurs postes.¦Fino alla fine del processo, al massimo 6 mesi; 12 mesi se accetti le posizioni future.
Destinatarios.¦Recipients.¦Empfänger.¦Destinataires.¦Destinatari.
No cedemos tus datos. Los tratan nuestros proveedores de alojamiento y de email, con contrato de encargado del tratamiento.¦We do not share your data. It is processed by our hosting and email providers under a data processing agreement.¦Wir geben Ihre Daten nicht weiter. Sie werden von unseren Hosting- und E-Mail-Anbietern mit Auftragsverarbeitungsvertrag verarbeitet.¦Nous ne cédons pas vos données. Elles sont traitées par nos prestataires d'hébergement et d'e-mail, sous contrat de sous-traitance.¦Non cediamo i tuoi dati. Li trattano i nostri fornitori di hosting ed email, con contratto di responsabile del trattamento.
Derechos.¦Rights.¦Rechte.¦Droits.¦Diritti.
Acceso, rectificación, supresión, oposición, limitación y portabilidad: escríbenos o retira la candidatura con el enlace del email que te enviaremos. Puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).¦Access, rectification, erasure, objection, restriction and portability: write to us or withdraw your application with the link in the email we will send you. You can lodge a complaint with the Spanish Data Protection Agency (aepd.es).¦Auskunft, Berichtigung, Löschung, Widerspruch, Einschränkung und Übertragbarkeit: Schreiben Sie uns oder ziehen Sie die Bewerbung über den Link in unserer E-Mail zurück. Sie können sich bei der spanischen Datenschutzbehörde beschweren (aepd.es).¦Accès, rectification, effacement, opposition, limitation et portabilité : écrivez-nous ou retirez votre candidature avec le lien de l'e-mail que nous vous enverrons. Vous pouvez déposer une réclamation auprès de l'Agence espagnole de protection des données (aepd.es).¦Accesso, rettifica, cancellazione, opposizione, limitazione e portabilità: scrivici o ritira la candidatura con il link dell'email che ti invieremo. Puoi presentare reclamo all'Agenzia spagnola per la protezione dei dati (aepd.es).
He leído la información sobre protección de datos y acepto que V Concierge trate mis datos para este proceso de selección.¦I have read the data protection information and agree that V Concierge may process my data for this recruitment process.¦Ich habe die Datenschutzinformationen gelesen und bin einverstanden, dass V Concierge meine Daten für dieses Auswahlverfahren verarbeitet.¦J'ai lu les informations sur la protection des données et j'accepte que V Concierge traite mes données pour ce recrutement.¦Ho letto le informazioni sulla protezione dei dati e accetto che V Concierge tratti i miei dati per questa selezione.
Acepto que guardéis mi CV durante 12 meses para tenerme en cuenta en futuras vacantes (opcional).¦I agree that you keep my CV for 12 months to consider me for future vacancies (optional).¦Ich bin einverstanden, dass Sie meinen Lebenslauf 12 Monate für künftige Stellen aufbewahren (optional).¦J'accepte que vous conserviez mon CV pendant 12 mois pour de futurs postes (facultatif).¦Accetto che conserviate il mio CV per 12 mesi per future posizioni (facoltativo).
Enviar candidatura¦Send application¦Bewerbung senden¦Envoyer la candidature¦Invia candidatura
Presentarme a esta oferta¦Apply for this position¦Auf diese Stelle bewerben¦Postuler à cette offre¦Candidati a questa posizione
Buscamos:¦We are looking for:¦Wir suchen:¦Nous recherchons :¦Cerchiamo:
¡Candidatura enviada!¦Application sent!¦Bewerbung gesendet!¦Candidature envoyée !¦Candidatura inviata!
Te hemos enviado un email de confirmación con los siguientes pasos y un enlace para retirar tu candidatura cuando quieras. Si no lo ves en unos minutos, revisa la carpeta de correo no deseado.¦We have sent you a confirmation email with the next steps and a link to withdraw your application whenever you want. If you don't see it in a few minutes, check your spam folder.¦Wir haben Ihnen eine Bestätigungs-E-Mail mit den nächsten Schritten und einem Link geschickt, mit dem Sie Ihre Bewerbung jederzeit zurückziehen können. Wenn Sie sie in einigen Minuten nicht sehen, prüfen Sie den Spam-Ordner.¦Nous vous avons envoyé un e-mail de confirmation avec les prochaines étapes et un lien pour retirer votre candidature quand vous le souhaitez. Si vous ne le voyez pas d'ici quelques minutes, vérifiez vos courriers indésirables.¦Ti abbiamo inviato un'email di conferma con i prossimi passi e un link per ritirare la candidatura quando vuoi. Se non la vedi tra qualche minuto, controlla la cartella spam.
Volver al inicio¦Back to home¦Zur Startseite¦Retour à l'accueil¦Torna alla home
Candidatura retirada¦Application withdrawn¦Bewerbung zurückgezogen¦Candidature retirée¦Candidatura ritirata
Hemos retirado tu candidatura y borrado tus datos y tu CV. Gracias por tu interés en V Concierge.¦We have withdrawn your application and deleted your data and your CV. Thank you for your interest in V Concierge.¦Wir haben Ihre Bewerbung zurückgezogen und Ihre Daten und Ihren Lebenslauf gelöscht. Danke für Ihr Interesse an V Concierge.¦Nous avons retiré votre candidature et supprimé vos données et votre CV. Merci de votre intérêt pour V Concierge.¦Abbiamo ritirato la tua candidatura e cancellato i tuoi dati e il tuo CV. Grazie per l'interesse verso V Concierge.
Ver ofertas¦See positions¦Stellen ansehen¦Voir les offres¦Vedi le posizioni
Esta candidatura ya no existe o ya se retiró. Si necesitas algo, escríbenos a¦This application no longer exists or has already been withdrawn. If you need anything, write to us at¦Diese Bewerbung existiert nicht mehr oder wurde bereits zurückgezogen. Wenn Sie etwas brauchen, schreiben Sie uns an¦Cette candidature n'existe plus ou a déjà été retirée. Pour toute demande, écrivez-nous à¦Questa candidatura non esiste più o è già stata ritirata. Per qualsiasi cosa scrivici a
Adjunta tu CV¦Attach your CV¦Lebenslauf anhängen¦Joignez votre CV¦Allega il tuo CV
El CV puede ocupar 5 MB como máximo¦Your CV can be 5 MB at most¦Der Lebenslauf darf höchstens 5 MB groß sein¦Le CV ne doit pas dépasser 5 Mo¦Il CV può pesare al massimo 5 MB
El CV tiene que ser PDF o Word¦Your CV must be a PDF or Word file¦Der Lebenslauf muss eine PDF- oder Word-Datei sein¦Le CV doit être un fichier PDF ou Word¦Il CV deve essere un file PDF o Word
@Español, inglés…¦Spanish, English…¦Spanisch, Englisch…¦Espagnol, anglais…¦Spagnolo, inglese…
Su propia web, sin comisión¦Their own website, no commission¦Eigene Website, ohne Provision¦Son propre site, sans commission¦Il proprio sito, senza commissione
El organizador vende las entradas en su propia web, con sus precios y condiciones.¦The organiser sells tickets on their own website, with their own prices and terms.¦Der Veranstalter verkauft die Tickets auf seiner eigenen Website, zu seinen Preisen und Bedingungen.¦L'organisateur vend les billets sur son propre site, avec ses prix et ses conditions.¦L'organizzatore vende i biglietti sul proprio sito, con i suoi prezzi e le sue condizioni.
Este establecimiento gestiona sus reservas en su propia web, con sus precios y condiciones.¦This venue handles its bookings on its own website, with its own prices and terms.¦Dieses Lokal verwaltet seine Reservierungen auf seiner eigenen Website, zu seinen Preisen und Bedingungen.¦Cet établissement gère ses réservations sur son propre site, avec ses prix et ses conditions.¦Questo locale gestisce le prenotazioni sul proprio sito, con i suoi prezzi e le sue condizioni.
Comprar en la web del organizador¦Buy on the organiser's website¦Auf der Website des Veranstalters kaufen¦Acheter sur le site de l'organisateur¦Acquista sul sito dell'organizzatore
Reservar en la web del establecimiento¦Book on the venue's website¦Auf der Website des Lokals reservieren¦Réserver sur le site de l'établissement¦Prenota sul sito del locale
Se abre en una pestaña nueva. El pago y la atención de esa compra los da el propio organizador.¦Opens in a new tab. Payment and support for that purchase are provided by the organiser.¦Öffnet sich in einem neuen Tab. Zahlung und Betreuung dieses Kaufs übernimmt der Veranstalter selbst.¦S'ouvre dans un nouvel onglet. Le paiement et le service de cet achat sont assurés par l'organisateur.¦Si apre in una nuova scheda. Il pagamento e l'assistenza per questo acquisto sono a cura dell'organizzatore.
Prefiero que lo gestione mi concierge¦I'd rather my concierge handled it¦Mein Concierge soll sich darum kümmern¦Je préfère que mon concierge s'en occupe¦Preferisco che se ne occupi il mio concierge
Se compra en su web¦Bought on their website¦Kauf auf deren Website¦S'achète sur leur site¦Si acquista sul loro sito
venta directa del establecimiento¦direct sale by the venue¦Direktverkauf des Lokals¦vente directe de l'établissement¦vendita diretta del locale
Venta en tu propia web¦Sales on your own website¦Verkauf auf Ihrer eigenen Website¦Vente sur votre propre site¦Vendita sul tuo sito
Mis clientes reservan o compran en mi web de entradas o reservas¦My customers book or buy on my own ticketing or booking website¦Meine Kunden reservieren oder kaufen auf meiner eigenen Ticket- oder Reservierungsseite¦Mes clients réservent ou achètent sur mon propre site de billetterie ou de réservation¦I miei clienti prenotano o acquistano sul mio sito di biglietteria o prenotazioni
Enlace de tu página de venta¦Link to your sales page¦Link zu Ihrer Verkaufsseite¦Lien de votre page de vente¦Link alla tua pagina di vendita
Vendo las entradas en mi propia web de venta¦I sell tickets on my own sales website¦Ich verkaufe die Tickets auf meiner eigenen Verkaufsseite¦Je vends les billets sur mon propre site de vente¦Vendo i biglietti sul mio sito di vendita
Avisar a dirección¦Alert management¦Geschäftsleitung alarmieren¦Alerter la direction¦Avvisa la direzione
Solo urgencias: suena en el móvil de dirección aunque esté en silencio o durmiendo.¦Emergencies only: it rings on management's phone even when silenced or asleep.¦Nur für Notfälle: Klingelt auf dem Handy der Geschäftsleitung, auch stumm oder nachts.¦Urgences uniquement : sonne sur le téléphone de la direction, même en silencieux ou la nuit.¦Solo urgenze: suona sul telefono della direzione anche in silenzioso o di notte.
¿Qué pasa? Cuéntalo en una o dos frases¦What's happening? Tell us in one or two sentences¦Was ist los? Beschreiben Sie es in ein bis zwei Sätzen¦Que se passe-t-il ? Expliquez-le en une ou deux phrases¦Cosa succede? Raccontalo in una o due frasi
@Ejemplo: no funcionan los pagos con tarjeta y hay un cliente esperando en recepción.¦Example: card payments aren't working and a guest is waiting at reception.¦Beispiel: Kartenzahlungen funktionieren nicht und ein Gast wartet an der Rezeption.¦Exemple : les paiements par carte ne fonctionnent pas et un client attend à la réception.¦Esempio: i pagamenti con carta non funzionano e un cliente aspetta alla reception.
Enviar alarma¦Send alert¦Alarm senden¦Envoyer l'alerte¦Invia allarme
Úsalo solo si no puede esperar a mañana. Para lo demás, escribe en Conversaciones.¦Use it only if it can't wait until tomorrow. For anything else, write in Conversations.¦Nur verwenden, wenn es nicht bis morgen warten kann. Für alles andere schreiben Sie unter Gespräche.¦À utiliser uniquement si cela ne peut pas attendre demain. Pour le reste, écrivez dans Conversations.¦Usalo solo se non può aspettare fino a domani. Per il resto, scrivi in Conversazioni.
Alarma enviada. Dirección la recibirá en el móvil ahora mismo.¦Alert sent. Management will receive it on their phone right now.¦Alarm gesendet. Die Geschäftsleitung erhält ihn jetzt auf dem Handy.¦Alerte envoyée. La direction la reçoit sur son téléphone dès maintenant.¦Allarme inviato. La direzione lo riceverà subito sul telefono.
Cuenta brevemente qué pasa¦Briefly tell us what's happening¦Beschreiben Sie kurz, was los ist¦Expliquez brièvement ce qui se passe¦Racconta in breve cosa succede
La compra se completa en la web oficial, que se abre en una pestaña nueva.¦The purchase is completed on the official website, which opens in a new tab.¦Der Kauf wird auf der offiziellen Website abgeschlossen, die sich in einem neuen Tab öffnet.¦L'achat se termine sur le site officiel, qui s'ouvre dans un nouvel onglet.¦L'acquisto si completa sul sito ufficiale, che si apre in una nuova scheda.
Compra en la web oficial¦Purchase on the official website¦Kauf auf der offiziellen Website¦Achat sur le site officiel¦Acquisto sul sito ufficiale
Ventas en tu web¦Sales on your website¦Verkäufe auf Ihrer Website¦Ventes sur votre site¦Vendite sul tuo sito
Mostramos tu ficha a nuestros clientes y, al pulsar «Comprar», los llevamos a tu web con un código de seguimiento. Por cada venta que venga de V Concierge pagas una comisión del¦We show your listing to our clients and, when they tap «Buy», we send them to your website with a tracking code. For every sale that comes from V Concierge you pay a commission of¦Wir zeigen Ihr Angebot unseren Kunden und leiten sie beim Klick auf «Kaufen» mit einem Tracking-Code auf Ihre Website. Für jeden Verkauf über V Concierge zahlen Sie eine Provision von¦Nous montrons votre fiche à nos clients et, quand ils cliquent sur «Acheter», nous les envoyons sur votre site avec un code de suivi. Pour chaque vente venant de V Concierge, vous payez une commission de¦Mostriamo la tua scheda ai nostri clienti e, quando toccano «Acquista», li portiamo sul tuo sito con un codice di tracciamento. Per ogni vendita che arriva da V Concierge paghi una commissione del
(mínimo 5 %) sobre el importe vendido. Cada mes declaras esas ventas en «Ventas en tu web» y te las facturamos.¦(minimum 5%) on the amount sold. Each month you declare those sales under «Sales on your website» and we invoice you.¦(mindestens 5 %) auf den verkauften Betrag. Jeden Monat melden Sie diese Verkäufe unter «Verkäufe auf Ihrer Website» und wir stellen sie Ihnen in Rechnung.¦(minimum 5 %) sur le montant vendu. Chaque mois, vous déclarez ces ventes dans «Ventes sur votre site» et nous vous les facturons.¦(minimo 5%) sull'importo venduto. Ogni mese dichiari queste vendite in «Vendite sul tuo sito» e te le fatturiamo.
Publicamos tu evento y, al pulsar «Comprar entradas», llevamos al cliente a tu web con un código de seguimiento. Por cada venta que venga de V Concierge (entradas, entradas VIP o mesas) pagas una comisión del¦We publish your event and, when the client taps «Buy tickets», we send them to your website with a tracking code. For every sale that comes from V Concierge (tickets, VIP tickets or tables) you pay a commission of¦Wir veröffentlichen Ihr Event und leiten den Kunden beim Klick auf «Tickets kaufen» mit einem Tracking-Code auf Ihre Website. Für jeden Verkauf über V Concierge (Tickets, VIP-Tickets oder Tische) zahlen Sie eine Provision von¦Nous publions votre événement et, quand le client clique sur «Acheter des billets», nous l'envoyons sur votre site avec un code de suivi. Pour chaque vente venant de V Concierge (billets, billets VIP ou tables), vous payez une commission de¦Pubblichiamo il tuo evento e, quando il cliente tocca «Acquista biglietti», lo portiamo sul tuo sito con un codice di tracciamento. Per ogni vendita che arriva da V Concierge (biglietti, biglietti VIP o tavoli) paghi una commissione del
Acepto la comisión de V Concierge sobre las ventas que lleguen desde la plataforma y declararlas cada mes¦I accept V Concierge's commission on sales coming from the platform and will declare them every month¦Ich akzeptiere die Provision von V Concierge auf Verkäufe über die Plattform und melde sie jeden Monat¦J'accepte la commission de V Concierge sur les ventes venant de la plateforme et de les déclarer chaque mois¦Accetto la commissione di V Concierge sulle vendite che arrivano dalla piattaforma e di dichiararle ogni mese
Cada cambio del enlace lo revisa la oficina antes de publicarse.¦The office reviews every change to the link before it goes live.¦Jede Änderung des Links prüft das Büro vor der Veröffentlichung.¦Le bureau vérifie chaque changement de lien avant sa publication.¦Ogni modifica del link viene verificata dall'ufficio prima della pubblicazione.
No hace falta crear tipos de entrada aquí. Cada cambio del enlace lo revisa la oficina antes de publicarse.¦You don't need to create ticket types here. The office reviews every change to the link before it goes live.¦Hier müssen Sie keine Ticketarten anlegen. Jede Änderung des Links prüft das Büro vor der Veröffentlichung.¦Inutile de créer des types de billets ici. Le bureau vérifie chaque changement de lien avant sa publication.¦Non serve creare tipi di biglietto qui. Ogni modifica del link viene verificata dall'ufficio prima della pubblicazione.
Para vender en tu web tienes que aceptar la comisión de V Concierge sobre esas ventas¦To sell on your website you must accept V Concierge's commission on those sales¦Um auf Ihrer Website zu verkaufen, müssen Sie die Provision von V Concierge auf diese Verkäufe akzeptieren¦Pour vendre sur votre site, vous devez accepter la commission de V Concierge sur ces ventes¦Per vendere sul tuo sito devi accettare la commissione di V Concierge su quelle vendite
Estos son los clientes que V Concierge te ha enviado a tu web de venta. Antes del día 5 de cada mes, declara lo que vendiste el mes anterior a esos clientes (busca el código «vc_ref» en tus pedidos o los pedidos con origen vconcierge). Pon 0 si no hubo ventas. Te facturamos la comisión pactada sobre ese importe.¦These are the clients V Concierge has sent to your sales website. Before the 5th of each month, declare what you sold to those clients the previous month (look for the «vc_ref» code in your orders, or orders with source vconcierge). Enter 0 if there were no sales. We invoice the agreed commission on that amount.¦Das sind die Kunden, die V Concierge auf Ihre Verkaufsseite geschickt hat. Melden Sie vor dem 5. jedes Monats, was Sie diesen Kunden im Vormonat verkauft haben (suchen Sie den Code «vc_ref» in Ihren Bestellungen oder Bestellungen mit Herkunft vconcierge). Tragen Sie 0 ein, wenn es keine Verkäufe gab. Wir berechnen die vereinbarte Provision auf diesen Betrag.¦Voici les clients que V Concierge a envoyés vers votre site de vente. Avant le 5 de chaque mois, déclarez ce que vous avez vendu à ces clients le mois précédent (cherchez le code «vc_ref» dans vos commandes, ou les commandes d'origine vconcierge). Indiquez 0 s'il n'y a pas eu de ventes. Nous facturons la commission convenue sur ce montant.¦Questi sono i clienti che V Concierge ha inviato al tuo sito di vendita. Entro il 5 di ogni mese, dichiara quanto hai venduto a questi clienti nel mese precedente (cerca il codice «vc_ref» nei tuoi ordini, o gli ordini con origine vconcierge). Metti 0 se non ci sono state vendite. Fatturiamo la commissione concordata su quell'importo.
Clientes enviados¦Clients sent¦Gesendete Kunden¦Clients envoyés¦Clienti inviati
Sin declarar¦Not declared¦Nicht gemeldet¦Non déclarée¦Non dichiarata
Declarar¦Declare¦Melden¦Déclarer¦Dichiara
Declarada¦Declared¦Gemeldet¦Déclarée¦Dichiarata
Facturada¦Invoiced¦Abgerechnet¦Facturée¦Fatturata
Pon el importe vendido (0 si no hubo ventas)¦Enter the amount sold (0 if there were no sales)¦Geben Sie den verkauften Betrag ein (0, wenn es keine Verkäufe gab)¦Indiquez le montant vendu (0 s'il n'y a pas eu de ventes)¦Inserisci l'importo venduto (0 se non ci sono state vendite)
Venta declarada¦Sale declared¦Verkauf gemeldet¦Vente déclarée¦Vendita dichiarata
No tienes fichas ni eventos con venta en tu web. Actívalo en cada servicio de mesas VIP o en cada evento («Venta en tu propia web»).¦You have no listings or events sold on your website. Turn it on in each VIP table service or event («Sales on your own website»).¦Sie haben keine Angebote oder Events mit Verkauf auf Ihrer Website. Aktivieren Sie es in jedem VIP-Tisch-Angebot oder Event («Verkauf auf Ihrer eigenen Website»).¦Vous n'avez aucune fiche ni aucun événement vendu sur votre site. Activez-le dans chaque service de tables VIP ou événement («Vente sur votre propre site»).¦Non hai schede né eventi venduti sul tuo sito. Attivalo in ogni servizio di tavoli VIP o evento («Vendita sul tuo sito»).
Importe vendido¦Amount sold¦Verkaufter Betrag¦Montant vendu¦Importo venduto
El 50 % de la ganancia neta de V Concierge en cada reserva de tus clientes¦50% of V Concierge's net earnings on every booking by your clients¦50 % des Nettogewinns von V Concierge bei jeder Buchung Ihrer Kunden¦50 % du bénéfice net de V Concierge sur chaque réservation de vos clients¦Il 50% del guadagno netto di V Concierge su ogni prenotazione dei tuoi clienti
Cómo llegar¦How to get there¦Anfahrt¦Comment s'y rendre¦Come arrivare
Dónde¦Where¦Wo¦Où¦Dove
Abrir en el mapa¦Open in maps¦In Karten öffnen¦Ouvrir dans le plan¦Apri nella mappa
Te recibe¦Your host¦Ihr Gastgeber¦Vous êtes accueilli par¦Ti accoglie
El contacto de quien te recibe y los detalles de llegada aparecen al confirmar el pago.¦Your host's contact and arrival details appear once payment is confirmed.¦Kontakt Ihres Gastgebers und Anreisedetails erscheinen, sobald die Zahlung bestätigt ist.¦Le contact de la personne qui vous accueille et les détails d'arrivée apparaissent une fois le paiement confirmé.¦Il contatto di chi ti accoglie e i dettagli di arrivo compaiono quando il pagamento è confermato.
¿Te preparamos el resto del viaje?¦Shall we plan the rest of your trip?¦Sollen wir den Rest Ihrer Reise planen?¦On vous prépare la suite du voyage ?¦Ti prepariamo il resto del viaggio?
Tu concierge puede diseñarte un plan a medida: mesas, barcos, noche, traslados y experiencias privadas. Te envía una propuesta en menos de 24 horas.¦Your concierge can design a tailor-made plan: tables, boats, nights out, transfers and private experiences. You get a proposal within 24 hours.¦Ihr Concierge kann Ihnen einen maßgeschneiderten Plan erstellen: Tische, Boote, Nachtleben, Transfers und private Erlebnisse. Sie erhalten innerhalb von 24 Stunden einen Vorschlag.¦Votre concierge peut vous concevoir un programme sur mesure : tables, bateaux, soirées, transferts et expériences privées. Vous recevez une proposition en moins de 24 heures.¦Il tuo concierge può creare per te un piano su misura: tavoli, barche, serate, transfer ed esperienze private. Ricevi una proposta entro 24 ore.
Pedir un plan a medida¦Ask for a tailor-made plan¦Maßgeschneiderten Plan anfragen¦Demander un programme sur mesure¦Chiedi un piano su misura
Recibir por WhatsApp los datos de mis reservas pagadas (al teléfono de mis datos personales)¦Receive my paid booking details by WhatsApp (to the phone in my personal details)¦Daten meiner bezahlten Buchungen per WhatsApp erhalten (an die Telefonnummer in meinen persönlichen Daten)¦Recevoir par WhatsApp les détails de mes réservations payées (au téléphone de mes données personnelles)¦Ricevere su WhatsApp i dati delle mie prenotazioni pagate (al telefono dei miei dati personali)
Llegada y contacto¦Arrival and contact¦Anreise und Kontakt¦Arrivée et contact¦Arrivo e contatto
Solo lo ve el cliente con reserva: la dirección y el mapa al confirmarla; cómo llegar, quién le recibe y los detalles cuando la paga. Le llega por email, aviso en el móvil y WhatsApp, y queda en su reserva.¦Only clients with a booking see this: the address and map once confirmed; directions, who meets them and the details once paid. It reaches them by email, phone notification and WhatsApp, and stays in their booking.¦Nur Kunden mit Buchung sehen dies: Adresse und Karte nach der Bestätigung; Anfahrt, Ansprechpartner und Details nach der Zahlung. Es kommt per E-Mail, Handy-Benachrichtigung und WhatsApp und bleibt in der Buchung.¦Seul le client avec réservation le voit : l'adresse et le plan à la confirmation ; l'accès, la personne qui l'accueille et les détails au paiement. Il le reçoit par e-mail, notification mobile et WhatsApp, et le retrouve dans sa réservation.¦Lo vede solo il cliente con prenotazione: indirizzo e mappa alla conferma; come arrivare, chi lo accoglie e i dettagli al pagamento. Gli arriva via email, notifica sul telefono e WhatsApp, e resta nella prenotazione.
Dirección o punto de encuentro¦Address or meeting point¦Adresse oder Treffpunkt¦Adresse ou point de rendez-vous¦Indirizzo o punto d'incontro
Enlace del mapa (opcional)¦Map link (optional)¦Kartenlink (optional)¦Lien du plan (facultatif)¦Link della mappa (facoltativo)
Cómo llegar (inglés)¦How to get there (English)¦Anfahrt (Englisch)¦Comment s'y rendre (anglais)¦Come arrivare (inglese)
Quién recibe al cliente¦Who meets the client¦Wer empfängt den Kunden¦Qui accueille le client¦Chi accoglie il cliente
Cargo¦Role¦Funktion¦Fonction¦Ruolo
Teléfono de contacto el día del servicio¦Contact phone on the day¦Kontakttelefon am Tag des Service¦Téléphone de contact le jour du service¦Telefono di contatto il giorno del servizio
Detalles para el cliente¦Details for the client¦Details für den Kunden¦Détails pour le client¦Dettagli per il cliente
Detalles (inglés)¦Details (English)¦Details (Englisch)¦Détails (anglais)¦Dettagli (inglese)
de cada reserva del catálogo (nunca más de la mitad de lo que gana V Concierge); con la colección privada activa, el 50 % de la ganancia neta¦of each catalogue booking (never more than half of what V Concierge earns); with the private collection active, 50% of the net earnings¦jeder Katalogbuchung (nie mehr als die Hälfte dessen, was V Concierge verdient); mit aktiver Privatkollektion 50 % des Nettogewinns¦de chaque réservation du catalogue (jamais plus de la moitié de ce que gagne V Concierge) ; avec la collection privée active, 50 % du bénéfice net¦di ogni prenotazione del catalogo (mai più della metà di quanto guadagna V Concierge); con la collezione privata attiva, il 50% del guadagno netto
La mitad del rappel que paga cada proveedor por tus clientes¦Half of the rebate each provider pays for your clients¦Die Hälfte des Rabatts, den jeder Anbieter für Ihre Kunden zahlt¦La moitié du rappel que chaque prestataire paie pour vos clients¦La metà del rappel che ogni fornitore paga per i tuoi clienti
`;

const D = new Map(); // texto en español → [en, de, fr, it]
for (const line of RAW.split('\n')) {
  if (!line.includes('¦')) continue;
  const [es, ...tr] = line.split('¦');
  D.set(es, tr);
}

// Textos con datos dentro: [expresión sobre el español, función que arma la traducción]
const P = [
  [/^Huésped (\d+): (.+)$/, (m, t) => `${t('Huésped')} ${m[1]}: ${t(m[2])}`],
  [/^IVA (\d+(?:[.,]\d+)?) %$/, m => [`VAT ${m[1]}%`, `MwSt. ${m[1]} %`, `TVA ${m[1]} %`, `IVA ${m[1]}%`][IDX[L] - 1]],
  [/^Emitir las facturas de (.+)$/, m => [`Issue invoices for ${m[1]}`, `Rechnungen für ${m[1]} ausstellen`, `Émettre les factures de ${m[1]}`, `Emetti le fatture di ${m[1]}`][IDX[L] - 1]],
  [/^Factura emitida: ([CR]\d{4}-\d+)$/, m => [`Invoice issued: ${m[1]}`, `Rechnung ausgestellt: ${m[1]}`, `Facture émise : ${m[1]}`, `Fattura emessa: ${m[1]}`][IDX[L] - 1]],
  [/^Rectificativa emitida: ([CR]\d{4}-\d+)$/, m => [`Corrective invoice issued: ${m[1]}`, `Korrekturrechnung ausgestellt: ${m[1]}`, `Facture rectificative émise : ${m[1]}`, `Nota di credito emessa: ${m[1]}`][IDX[L] - 1]],
  [/^Cadena correcta \((\d+) facturas\)$/, m => [`Chain intact (${m[1]} invoices)`, `Kette intakt (${m[1]} Rechnungen)`, `Chaîne intacte (${m[1]} factures)`, `Catena integra (${m[1]} fatture)`][IDX[L] - 1]],
  [/^La cadena de facturas está rota en (.+)$/, m => [`The invoice chain is broken at ${m[1]}`, `Die Rechnungskette ist unterbrochen bei ${m[1]}`, `La chaîne de factures est rompue à ${m[1]}`, `La catena delle fatture è interrotta a ${m[1]}`][IDX[L] - 1]],
  [/^Facturación de (.+)$/, m => [`Invoicing for ${m[1]}`, `Abrechnung für ${m[1]}`, `Facturation de ${m[1]}`, `Fatturazione di ${m[1]}`][IDX[L] - 1]],
  [/^Motivo de la anulación de ([CR]\d{4}-\d+)$/, m => [`Reason for cancelling ${m[1]}`, `Grund der Stornierung von ${m[1]}`, `Motif de l'annulation de ${m[1]}`, `Motivo dell'annullamento di ${m[1]}`][IDX[L] - 1]],
  [/^Día (\d+)$/, m => [`Day ${m[1]}`, `Tag ${m[1]}`, `Jour ${m[1]}`, `Giorno ${m[1]}`][IDX[L] - 1]],
  [/^Solicitud (VC-[\w-]+)$/, m => [`Request ${m[1]}`, `Anfrage ${m[1]}`, `Demande ${m[1]}`, `Richiesta ${m[1]}`][IDX[L] - 1]],
  [/^Viaje (VJ-[\w-]+)$/, m => [`Trip ${m[1]}`, `Reise ${m[1]}`, `Voyage ${m[1]}`, `Viaggio ${m[1]}`][IDX[L] - 1]],
  [/^Pagar el viaje \((.+)\)$/, m => [`Pay for the trip (${m[1]})`, `Reise bezahlen (${m[1]})`, `Payer le voyage (${m[1]})`, `Paga il viaggio (${m[1]})`][IDX[L] - 1]],
  [/^(Servicio del catálogo|Línea libre) (\d+)$/, (m, t) => `${t(m[1])} ${m[2]}`],
  [/^Fianza: (.+)$/, m => [`Deposit: ${m[1]}`, `Kaution: ${m[1]}`, `Caution : ${m[1]}`, `Cauzione: ${m[1]}`][IDX[L] - 1]],
  [/^Documento entregado: (.+)$/, (m, t) => [`Document submitted: ${t(m[1])}`, `Dokument eingereicht: ${t(m[1])}`, `Document fourni : ${t(m[1])}`, `Documento consegnato: ${t(m[1])}`][IDX[L] - 1]],
  [/^Cargo por daños: (.+)$/, m => [`Damage charge: ${m[1]}`, `Schadensbelastung: ${m[1]}`, `Frais de dommages : ${m[1]}`, `Addebito per danni: ${m[1]}`][IDX[L] - 1]],
  [/^Gastos de cancelación \(([\d.,]+) %\)$/, m => [`Cancellation fee (${m[1]}%)`, `Stornogebühr (${m[1]} %)`, `Frais d'annulation (${m[1]} %)`, `Penale di cancellazione (${m[1]}%)`][IDX[L] - 1]],
  [/^Cancelación · (.+)$/, (m, t) => `${t('Cancelación')} · ${t(m[1])}`],
  [/^jornada: (.+) h$/, m => [`working week: ${m[1]} h`, `Wochenarbeitszeit: ${m[1]} h`, `durée : ${m[1]} h`, `orario: ${m[1]} h`][IDX[L] - 1]],
  [/^asuntos propios: (.+)$/, m => [`personal days: ${m[1]}`, `persönliche Tage: ${m[1]}`, `jours personnels : ${m[1]}`, `permessi personali: ${m[1]}`][IDX[L] - 1]],
  [/^Gastos pagados: (\d+)$/, m => [`Expenses paid: ${m[1]}`, `Ausgaben bezahlt: ${m[1]}`, `Frais payés : ${m[1]}`, `Spese pagate: ${m[1]}`][IDX[L] - 1]],
  [/^(\d+) personas en plantilla$/, m => [`${m[1]} people on staff`, `${m[1]} Personen im Team`, `${m[1]} personnes dans l'effectif`, `${m[1]} persone in organico`][IDX[L] - 1]],
  [/^Ya tienes una ausencia en esas fechas$/, () => ['You already have an absence on those dates', 'Du hast an diesen Tagen schon eine Abwesenheit', 'Vous avez déjà une absence à ces dates', 'Hai già un\'assenza in quelle date'][IDX[L] - 1]],
  [/^No tienes días suficientes: te quedan (.+) y pides (.+)$/, m => [`Not enough days: you have ${m[1]} left and are asking for ${m[2]}`, `Nicht genug Tage: übrig ${m[1]}, beantragt ${m[2]}`, `Jours insuffisants : il vous reste ${m[1]} et vous en demandez ${m[2]}`, `Giorni insufficienti: te ne restano ${m[1]} e ne chiedi ${m[2]}`][IDX[L] - 1]],
  [/^No escribas números de cuenta ni de tarjeta: RRHH te llamará para verificarlos$/, () => ["Don't write account or card numbers: HR will call you to verify them", 'Keine Konto- oder Kartennummern eingeben: HR ruft dich zur Prüfung an', "N'écrivez pas de numéros de compte ou de carte : les RH vous appelleront pour les vérifier", 'Non scrivere numeri di conto o di carta: le Risorse Umane ti chiameranno per verificarli'][IDX[L] - 1]],
  [/^objetivo: (.+)$/, m => [`target: ${m[1]}`, `Ziel: ${m[1]}`, `objectif : ${m[1]}`, `obiettivo: ${m[1]}`][IDX[L] - 1]],
  [/^valor ponderado: (.+)$/, m => [`weighted value: ${m[1]}`, `gewichteter Wert: ${m[1]}`, `valeur pondérée : ${m[1]}`, `valore ponderato: ${m[1]}`][IDX[L] - 1]],
  [/^conversión: (\d+) %$/, m => [`conversion: ${m[1]}%`, `Abschlussquote: ${m[1]} %`, `conversion : ${m[1]} %`, `conversione: ${m[1]}%`][IDX[L] - 1]],
  [/^última: (.+)$/, m => [`last: ${m[1]}`, `letzte: ${m[1]}`, `dernière : ${m[1]}`, `ultima: ${m[1]}`][IDX[L] - 1]],
  [/^(\d+) cuentas$/, m => [`${m[1]} accounts`, `${m[1]} Konten`, `${m[1]} comptes`, `${m[1]} account`][IDX[L] - 1]],
  [/^(.+) – sin fin$/, m => [`${m[1]} – open-ended`, `${m[1]} – unbefristet`, `${m[1]} – sans fin`, `${m[1]} – senza scadenza`][IDX[L] - 1]],
  [/^Etapa: (.+)$/, (m, t) => [`Stage: ${t(m[1])}`, `Phase: ${t(m[1])}`, `Étape : ${t(m[1])}`, `Fase: ${t(m[1])}`][IDX[L] - 1]],
  [/^Mover a (.+)$/, (m, t) => [`Move to ${t(m[1])}`, `Verschieben nach ${t(m[1])}`, `Déplacer vers ${t(m[1])}`, `Sposta in ${t(m[1])}`][IDX[L] - 1]],
  [/^Faltan pasos del alta: (.+)$/, m => [`Onboarding steps missing: ${m[1]}`, `Fehlende Aufnahmeschritte: ${m[1]}`, `Étapes d'intégration manquantes : ${m[1]}`, `Mancano passi di attivazione: ${m[1]}`][IDX[L] - 1]],
  [/^solicitudes que acaban en venta \((\d+) de (\d+)\)$/, m => [`requests that end in a sale (${m[1]} of ${m[2]})`, `Anfragen, die zu einem Verkauf führen (${m[1]} von ${m[2]})`, `demandes qui aboutissent à une vente (${m[1]} sur ${m[2]})`, `richieste che finiscono in vendita (${m[1]} su ${m[2]})`][IDX[L] - 1]],
  [/^ventas · ticket medio (.+)$/, m => [`sales · average ticket ${m[1]}`, `Verkäufe · Durchschnittsbon ${m[1]}`, `ventes · panier moyen ${m[1]}`, `vendite · scontrino medio ${m[1]}`][IDX[L] - 1]],
  [/^(.+): (.+) vendido · (.+) de comisión · (\d+) ventas$/, m => [`${m[1]}: ${m[2]} sold · ${m[3]} commission · ${m[4]} sales`, `${m[1]}: ${m[2]} verkauft · ${m[3]} Provision · ${m[4]} Verkäufe`, `${m[1]} : ${m[2]} vendu · ${m[3]} de commission · ${m[4]} ventes`, `${m[1]}: ${m[2]} venduto · ${m[3]} di commissione · ${m[4]} vendite`][IDX[L] - 1]],
  [/^(.+): (\d+) % de las ventas$/, (m, t) => [`${t(m[1])}: ${m[2]}% of sales`, `${t(m[1])}: ${m[2]} % der Verkäufe`, `${t(m[1])} : ${m[2]} % des ventes`, `${t(m[1])}: ${m[2]}% delle vendite`][IDX[L] - 1]],
  [/^Revisión \((\d+)\)$/, m => [`Review (${m[1]})`, `Prüfung (${m[1]})`, `Révision (${m[1]})`, `Revisione (${m[1]})`][IDX[L] - 1]],
  [/^Descuento del ([\d.,]+) %: posible error de precio \(más del ([\d.,]+) %\)$/, m => [`${m[1]}% discount: possible pricing error (over ${m[2]}%)`, `${m[1]} % Rabatt: möglicher Preisfehler (mehr als ${m[2]} %)`, `Remise de ${m[1]} % : erreur de prix possible (plus de ${m[2]} %)`, `Sconto del ${m[1]}%: possibile errore di prezzo (oltre il ${m[2]}%)`][IDX[L] - 1]],
  [/^Descuento del ([\d.,]+) % \(mínimo ([\d.,]+) %\)$/, m => [`${m[1]}% discount (minimum ${m[2]}%)`, `${m[1]} % Rabatt (mindestens ${m[2]} %)`, `Remise de ${m[1]} % (minimum ${m[2]} %)`, `Sconto del ${m[1]}% (minimo ${m[2]}%)`][IDX[L] - 1]],
  [/^El precio normal no coincide con el del catálogo \((.+)\)$/, m => [`The usual price doesn't match the catalogue (${m[1]})`, `Der Normalpreis passt nicht zum Katalog (${m[1]})`, `Le prix normal ne correspond pas au catalogue (${m[1]})`, `Il prezzo normale non coincide con il catalogo (${m[1]})`][IDX[L] - 1]],
  [/^Precio normal muy por encima del catálogo \((.+)\)$/, m => [`Usual price far above the catalogue (${m[1]})`, `Normalpreis weit über dem Katalog (${m[1]})`, `Prix normal très supérieur au catalogue (${m[1]})`, `Prezzo normale molto sopra il catalogo (${m[1]})`][IDX[L] - 1]],
  [/^Empieza en menos de ([\d.,]+) h$/, m => [`Starts in less than ${m[1]} h`, `Beginnt in weniger als ${m[1]} Std.`, `Commence dans moins de ${m[1]} h`, `Inizia tra meno di ${m[1]} h`][IDX[L] - 1]],
  [/^Sin vender a menos de ([\d.,]+) h del cierre: se sugiere bajar un ([\d.,]+) % \(a (.+)\)$/, m => [`Unsold less than ${m[1]} h before closing: suggest lowering by ${m[2]}% (to ${m[3]})`, `Unverkauft weniger als ${m[1]} Std. vor Ende: Senkung um ${m[2]} % vorgeschlagen (auf ${m[3]})`, `Invendue à moins de ${m[1]} h de la clôture : baisse suggérée de ${m[2]} % (à ${m[3]})`, `Invenduta a meno di ${m[1]} h dalla chiusura: si suggerisce di ridurre del ${m[2]}% (a ${m[3]})`][IDX[L] - 1]],
  [/^(\d+) avisos$/, m => `${m[1]} ${D.get('Avisos')[IDX[L] - 1].toLowerCase()}`],
  [/^Bajar a (.+)$/, m => [`Lower to ${m[1]}`, `Senken auf ${m[1]}`, `Baisser à ${m[1]}`, `Abbassa a ${m[1]}`][IDX[L] - 1]],
  [/^Incidencia enviada\. Referencia (\S+)$/, m => [`Issue sent. Reference ${m[1]}`, `Anfrage gesendet. Referenz ${m[1]}`, `Incident envoyé. Référence ${m[1]}`, `Segnalazione inviata. Riferimento ${m[1]}`][IDX[L] - 1]],
  [/^Incidencia (SP-[\w-]+)$/, m => `${D.get('Incidencia')[IDX[L] - 1]} ${m[1]}`],
  [/^Las tareas automáticas \(caducar y recordar\) se ejecutan cada 5 minutos\. Última modificación: (.+)\.$/, m => `${D.get('Las tareas automáticas (caducar y recordar) se ejecutan cada 5 minutos.')[IDX[L] - 1]} ${['Last change', 'Letzte Änderung', 'Dernière modification', 'Ultima modifica'][IDX[L] - 1]}: ${m[1]}.`],
  [/^(Publica huecos libres.+confirmada\.) Si la oferta cumple las reglas \(descuento real entre el (\S+) % y el (\S+) % sobre el precio del catálogo y al menos (\S+) h de antelación\) se publica al momento; si no, la revisa V Concierge\.$/, m => `${(D.get(m[1]) || [])[IDX[L] - 1] || m[1]} ${[`If the offer meets the rules (a real discount of ${m[2]}% to ${m[3]}% on the catalogue price and at least ${m[4]} h notice) it's published straight away; if not, V Concierge reviews it.`, `Erfüllt das Angebot die Regeln (echter Rabatt zwischen ${m[2]} % und ${m[3]} % auf den Katalogpreis und mindestens ${m[4]} Std. Vorlauf), wird es sofort veröffentlicht; sonst prüft es V Concierge.`, `Si l'offre respecte les règles (remise réelle de ${m[2]} % à ${m[3]} % sur le prix du catalogue et au moins ${m[4]} h d'avance), elle est publiée immédiatement ; sinon, V Concierge la vérifie.`, `Se l'offerta rispetta le regole (sconto reale tra il ${m[2]}% e il ${m[3]}% sul prezzo di catalogo e almeno ${m[4]} h di anticipo) si pubblica subito; altrimenti la revisiona V Concierge.`][IDX[L] - 1]}`],
  [/^Cantidad de (.+)$/, m => `${D.get('Cantidad')[IDX[L] - 1]} · ${m[1]}`],
  [/^QR de la entrada (\S+)$/, m => `QR · ${m[1]}`],
  [/^Máximo (\d+) entradas por compra\. Recibirás un código QR por entrada\.$/, m => [`Up to ${m[1]} tickets per purchase. You'll get one QR code per ticket.`, `Höchstens ${m[1]} Tickets pro Kauf. Sie erhalten einen QR-Code pro Ticket.`, `${m[1]} billets maximum par achat. Vous recevrez un code QR par billet.`, `Massimo ${m[1]} biglietti per acquisto. Riceverai un codice QR per biglietto.`][IDX[L] - 1]],
  [/^Máximo (\d+) entradas por compra$/, m => [`Up to ${m[1]} tickets per purchase`, `Höchstens ${m[1]} Tickets pro Kauf`, `${m[1]} billets maximum par achat`, `Massimo ${m[1]} biglietti per acquisto`][IDX[L] - 1]],
  [/^Quedan (\d+)$/, m => [`${m[1]} left`, `Noch ${m[1]}`, `Il en reste ${m[1]}`, `Ne restano ${m[1]}`][IDX[L] - 1]],
  [/^Solo quedan (\d+) entradas de «(.+)»$/, m => [`Only ${m[1]} "${m[2]}" tickets left`, `Nur noch ${m[1]} Tickets „${m[2]}“`, `Il ne reste que ${m[1]} billets « ${m[2]} »`, `Restano solo ${m[1]} biglietti «${m[2]}»`][IDX[L] - 1]],
  [/^La venta de «(.+)» ha terminado$/, m => [`Sales of "${m[1]}" have ended`, `Der Verkauf von „${m[1]}“ ist beendet`, `La vente de « ${m[1]} » est terminée`, `La vendita di «${m[1]}» è terminata`][IDX[L] - 1]],
  [/^Este evento no está publicado \((.+)\)\. Solo lo ves tú\.$/, (m, t) => [`This event is not published (${t(m[1])}). Only you can see it.`, `Dieses Event ist nicht veröffentlicht (${t(m[1])}). Nur Sie sehen es.`, `Cet événement n'est pas publié (${t(m[1])}). Vous seul le voyez.`, `Questo evento non è pubblicato (${t(m[1])}). Lo vedi solo tu.`][IDX[L] - 1]],
  [/^Pedido (VE-[\w-]+)$/, m => `${D.get('Pedido')[IDX[L] - 1]} ${m[1]}`],
  [/^Bloqueado: (.+)$/, m => `${D.get('Bloqueado')[IDX[L] - 1]}: ${m[1]}`],
  [/^(\d+) pers\.$/, m => [`${m[1]} guests`, `${m[1]} Pers.`, `${m[1]} pers.`, `${m[1]} pers.`][IDX[L] - 1]],
  [/^Permisos de (.+)$/, m => `${D.get('Permisos')[IDX[L] - 1]} · ${m[1]}`],
  [/^\+(\d+)$/, m => `+${m[1]}`],
  [/^Conversación con (.+)$/, m => [`Conversation with ${m[1]}`, `Gespräch mit ${m[1]}`, `Conversation avec ${m[1]}`, `Conversazione con ${m[1]}`][IDX[L] - 1]],
  [/^Alerta: (.+)$/, (m, t) => { const r = m[1].split(', ').map(t).join(', '); return [`Alert: ${r}`, `Warnung: ${r}`, `Alerte : ${r}`, `Avviso: ${r}`][IDX[L] - 1]; }],
  [/^(\d+) con alerta$/, m => [`${m[1]} with an alert`, `${m[1]} mit Warnung`, `${m[1]} avec alerte`, `${m[1]} con avviso`][IDX[L] - 1]],
  [/^(\d+) mensajes$/, m => `${m[1]} ${D.get('mensajes')[IDX[L] - 1]}`],
  [/^Todas las conversaciones entre clientes y concierges\. Cada mensaje llega también por email a (\S+)\. (.+)$/, m => [`All conversations between clients and concierges. Every message is also emailed to ${m[1]}. Messages with phone numbers, emails, bank accounts or mentions of paying outside the platform (Bizum, cash, bank transfer, WhatsApp…) are flagged.`, `Alle Gespräche zwischen Kunden und Concierges. Jede Nachricht geht auch per E-Mail an ${m[1]}. Nachrichten mit Telefonnummern, E-Mails, Bankkonten oder Hinweisen auf Zahlung außerhalb der Plattform (Bizum, bar, Überweisung, WhatsApp…) werden markiert.`, `Toutes les conversations entre clients et concierges. Chaque message est aussi envoyé par e-mail à ${m[1]}. Les messages avec téléphones, e-mails, comptes bancaires ou mentions de paiement hors plateforme (Bizum, espèces, virement, WhatsApp…) sont signalés.`, `Tutte le conversazioni tra clienti e concierge. Ogni messaggio arriva anche via email a ${m[1]}. Si segnalano i messaggi con telefoni, email, conti bancari o accenni a pagare fuori dalla piattaforma (Bizum, contanti, bonifico, WhatsApp…).`][IDX[L] - 1]],
  [/^Horario de reserva: (.+)$/, m => [`Booking hours: ${m[1]}`, `Buchungszeiten: ${m[1]}`, `Horaires de réservation : ${m[1]}`, `Orari di prenotazione: ${m[1]}`][IDX[L] - 1]],
  [/^Hora fuera del horario del servicio \((.+)\)$/, m => [`Time outside the service hours (${m[1]})`, `Uhrzeit außerhalb der Servicezeiten (${m[1]})`, `Heure en dehors des horaires du service (${m[1]})`, `Orario fuori dalla fascia del servizio (${m[1]})`][IDX[L] - 1]],
  [/^Tus clientes tienen un (.+) % de descuento\.$/, m => [`Your clients get a ${m[1]}% discount.`, `Ihre Kunden erhalten ${m[1]} % Rabatt.`, `Vos clients bénéficient de ${m[1]} % de remise.`, `I tuoi clienti hanno uno sconto del ${m[1]}%.`][IDX[L] - 1]],
  [/^Desde (.+) \/ (\S+)$/, (m, t) => ['From', 'Ab', 'À partir de', 'Da'][IDX[L] - 1] + ` ${m[1]} / ${t(m[2])}`],
  [/^(.*\d.*) \/ día$/, m => `${m[1]} / ${D.get('día')[IDX[L] - 1]}`],
  [/^Código (\S+)$/, m => `${D.get('Código')[IDX[L] - 1]} ${m[1]}`],
  [/^Descuento \(código (\S+)\)$/, m => `${D.get('Descuento')[IDX[L] - 1]} (${D.get('Código')[IDX[L] - 1].toLowerCase()} ${m[1]})`],
  [/^Descuento de (.+)$/, m => `${D.get('Descuento')[IDX[L] - 1]} · ${m[1]}`],
  [/^Usar mi saldo \((.+)\)$/, m => [`Use my balance (${m[1]})`, `Mein Guthaben nutzen (${m[1]})`, `Utiliser mon solde (${m[1]})`, `Usa il mio saldo (${m[1]})`][IDX[L] - 1]],
  [/^comisión (.+)$/, m => [`commission ${m[1]}`, `Provision ${m[1]}`, `commission ${m[1]}`, `commissione ${m[1]}`][IDX[L] - 1]],
  [/^(\d+) clientes$/, m => `${m[1]} ${D.get('clientes')[IDX[L] - 1]}`],
  [/^(\d+) clientes sin concierge\.$/, m => `${m[1]} ${D.get('clientes sin concierge')[IDX[L] - 1]}.`],
  [/^(\d+) clientes asignados$/, m => `${m[1]} ${D.get('clientes asignados')[IDX[L] - 1]}`],
  [/^Proveedor asume (.+) %$/, m => [`Provider covers ${m[1]}%`, `Anbieter trägt ${m[1]} %`, `Prestataire : ${m[1]} %`, `Fornitore: ${m[1]}%`][IDX[L] - 1]],
  [/^Mínimo (.+)$/, m => [`Minimum ${m[1]}`, `Mindestens ${m[1]}`, `Minimum ${m[1]}`, `Minimo ${m[1]}`][IDX[L] - 1]],
  [/^Saldo aplicado: (.+)$/, m => `${D.get('Saldo aplicado')[IDX[L] - 1]}: ${m[1]}`],
  [/^Pago con saldo de la reserva (\S+)$/, m => [`Balance used for booking ${m[1]}`, `Guthaben für Buchung ${m[1]} genutzt`, `Solde utilisé pour la réservation ${m[1]}`, `Saldo usato per la prenotazione ${m[1]}`][IDX[L] - 1]],
  [/^Devolución del saldo de la reserva (\S+)$/, m => [`Balance returned for booking ${m[1]}`, `Guthaben für Buchung ${m[1]} zurückerstattet`, `Solde restitué pour la réservation ${m[1]}`, `Saldo restituito per la prenotazione ${m[1]}`][IDX[L] - 1]],
  [/^Hola, (.+)$/, m => [`Hello, ${m[1]}`, `Hallo, ${m[1]}`, `Bonjour, ${m[1]}`, `Ciao, ${m[1]}`][IDX[L] - 1]],
  [/^Código ([A-F0-9]{8})$/, m => [`Code ${m[1]}`, `Code ${m[1]}`, `Code ${m[1]}`, `Codice ${m[1]}`][IDX[L] - 1]],
  [/^Pagar (.+)$/, m => [`Pay ${m[1]}`, `${m[1]} bezahlen`, `Payer ${m[1]}`, `Paga ${m[1]}`][IDX[L] - 1]],
  [/^Pagado con Stripe \((.+)\)$/, m => [`Paid with Stripe (${m[1]})`, `Mit Stripe bezahlt (${m[1]})`, `Payé avec Stripe (${m[1]})`, `Pagato con Stripe (${m[1]})`][IDX[L] - 1]],
  [/^Disponible hasta (.+)$/, m => [`Available until ${m[1]}`, `Verfügbar bis ${m[1]}`, `Disponible jusqu'au ${m[1]}`, `Disponibile fino al ${m[1]}`][IDX[L] - 1]],
  [/^Crédito del (.+) % de cada reserva en tu saldo$/, m => [`${m[1]}% of every booking as credit in your balance`, `${m[1]} % jeder Buchung als Guthaben`, `${m[1]} % de chaque réservation en crédit sur votre solde`, `${m[1]}% di ogni prenotazione come credito nel tuo saldo`][IDX[L] - 1]],
  [/^(\d+) traslados aeropuerto al (mes|año)$/, m => [`${m[1]} airport transfers ${m[2] === 'mes' ? 'per month' : 'per year'}`, `${m[1]} Flughafentransfers ${m[2] === 'mes' ? 'pro Monat' : 'pro Jahr'}`, `${m[1]} transferts aéroport ${m[2] === 'mes' ? 'par mois' : 'par an'}`, `${m[1]} transfer aeroporto ${m[2] === 'mes' ? 'al mese' : "all'anno"}`][IDX[L] - 1]],
  [/^(\d+) miembros? adicional(?:es)?$/, m => [`${m[1]} additional member${m[1] === '1' ? '' : 's'}`, `${m[1]} zusätzliche${m[1] === '1' ? 's Mitglied' : ' Mitglieder'}`, `${m[1]} membre${m[1] === '1' ? '' : 's'} supplémentaire${m[1] === '1' ? '' : 's'}`, `${m[1]} membr${m[1] === '1' ? 'o aggiuntivo' : 'i aggiuntivi'}`][IDX[L] - 1]],
  [/^(.+) al (mes|año)$/, m => `${m[1]} ${D.get('al ' + m[2])[IDX[L] - 1]}`],
  [/^Hasta (\d+) plazas para tu equipo$/, m => [`Up to ${m[1]} seats for your team`, `Bis zu ${m[1]} Plätze für Ihr Team`, `Jusqu'à ${m[1]} places pour votre équipe`, `Fino a ${m[1]} posti per il tuo team`][IDX[L] - 1]],
  [/^Traslado solicitado\. Referencia (\S+)$/, m => [`Transfer requested. Reference ${m[1]}`, `Transfer angefragt. Referenz ${m[1]}`, `Transfert demandé. Référence ${m[1]}`, `Transfer richiesto. Riferimento ${m[1]}`][IDX[L] - 1]],
  [/^Crédito por la reserva (\S+)$/, m => [`Credit for booking ${m[1]}`, `Guthaben für Buchung ${m[1]}`, `Crédit pour la réservation ${m[1]}`, `Credito per la prenotazione ${m[1]}`][IDX[L] - 1]],
  [/^Retirada del crédito de la reserva (\S+)$/, m => [`Credit removed for booking ${m[1]}`, `Guthaben für Buchung ${m[1]} entfernt`, `Crédit retiré pour la réservation ${m[1]}`, `Credito ritirato per la prenotazione ${m[1]}`][IDX[L] - 1]],
  [/^Comisión de V Concierge: (.+)\. Cobros: (.+)\.$/, m => {
    const pct = m[1].startsWith('la de cada') ? ['each category\'s rate (20% by default)', 'Satz der Kategorie (standardmäßig 20 %)', 'celle de la catégorie (20 % par défaut)', 'quella della categoria (20% di default)'][IDX[L] - 1] : m[1];
    const pay = m[2] === 'Stripe conectado' ? ['Stripe connected', 'Stripe verbunden', 'Stripe connecté', 'Stripe collegato'][IDX[L] - 1] : ['Stripe not connected yet', 'Stripe noch nicht verbunden', 'Stripe pas encore connecté', 'Stripe non ancora collegato'][IDX[L] - 1];
    return [`V Concierge commission: ${pct}. Payouts: ${pay}.`, `Provision V Concierge: ${pct}. Auszahlungen: ${pay}.`, `Commission V Concierge : ${pct}. Paiements : ${pay}.`, `Commissione V Concierge: ${pct}. Pagamenti: ${pay}.`][IDX[L] - 1];
  }],
  [/^Hasta (\d+) personas\.$/, m => [`Up to ${m[1]} guests.`, `Bis zu ${m[1]} Personen.`, `Jusqu'à ${m[1]} personnes.`, `Fino a ${m[1]} persone.`][IDX[L] - 1]],
  [/^(.+) × ([\d.,]+) (\S+)$/, (m, t) => `${m[1]} × ${m[2]} ${t(m[3])}`],
  [/^Reserva (VC-[\w-]+)$/, m => `${D.get('Reserva')[IDX[L] - 1]} ${m[1]}`],
  [/^Reserva enviada\. Referencia (\S+)$/, m => [`Booking sent. Reference ${m[1]}`, `Buchung gesendet. Referenz ${m[1]}`, `Réservation envoyée. Référence ${m[1]}`, `Prenotazione inviata. Riferimento ${m[1]}`][IDX[L] - 1]],
  [/^Ocupado: (.+)$/, m => [`Booked: `, `Belegt: `, `Occupé : `, `Occupato: `][IDX[L] - 1] + m[1]],
  [/^Comisión V Concierge \((.+)\)$/, m => `${D.get('comisión de V Concierge')[IDX[L] - 1]} (${m[1]})`],
  [/^Comisión de (.+)$/, m => `${D.get('Comisión')[IDX[L] - 1]} · ${m[1]}`],
  [/^(.+) pesa más de 8 MB$/, m => [`${m[1]} is larger than 8 MB`, `${m[1]} ist größer als 8 MB`, `${m[1]} dépasse 8 Mo`, `${m[1]} supera 8 MB`][IDX[L] - 1]],
  [/^Este servicio no está publicado \((.+)\)\. Solo lo ves tú\.$/, (m, t) => [`This service is not published (${t(m[1])}). Only you can see it.`, `Diese Leistung ist nicht veröffentlicht (${t(m[1])}). Nur Sie sehen sie.`, `Ce service n'est pas publié (${t(m[1])}). Vous seul le voyez.`, `Questo servizio non è pubblicato (${t(m[1])}). Lo vedi solo tu.`][IDX[L] - 1]],
  [/^Desde (.+)$/, m => `${D.get('Desde')[IDX[L] - 1]} ${m[1]}`],
  [/^Hasta (.+)$/, m => `${D.get('Hasta')[IDX[L] - 1]} ${m[1]}`],
  [/^Máximo (.+)$/, m => [`Up to ${m[1]}`, `Bis ${m[1]}`, `Jusqu'à ${m[1]}`, `Fino a ${m[1]}`][IDX[L] - 1]],
  [/^(.+) \(próximamente\)$/, m => [`${m[1]} (coming soon)`, `${m[1]} (demnächst)`, `${m[1]} (bientôt)`, `${m[1]} (prossimamente)`][IDX[L] - 1]],
  [/^Añadido a tu viaje: (\d+) paradas$/, m => [`Added to your trip: ${m[1]} stops`, `Zu Ihrer Reise hinzugefügt: ${m[1]} Stationen`, `Ajouté à votre voyage : ${m[1]} étapes`, `Aggiunto al tuo viaggio: ${m[1]} tappe`][IDX[L] - 1]]
];

let L = 'es';
export const getLang = () => L;
// Para los idiomas con archivo: plantilla si la hay; si no, la del inglés traduciendo dentro al idioma
function fill(tpl, m) {
  return tpl.replace(/\{(t?)(\d)\}/g, (_, tt, n) => (tt ? tr(m[n] || '') : (m[n] || '')))
    .replace(/\{T:([^}]*)\}/g, (_, x) => tr(x));
}
function tr(s) {
  if (L === 'es' || !s) return s;
  const pk = EXTRA.has(L) ? PACK[L] : null;
  if (pk && pk.t.has(s)) { globalThis.__i18nLog?.(s); return pk.t.get(s); }
  const hit = D.get(s);
  if (hit) { globalThis.__i18nLog?.(s); return (pk || EXTRA.has(L) ? hit[0] : hit[IDX[L] - 1]) || s; }
  for (const [re, fn] of P) {
    const m = s.match(re); if (!m) continue;
    globalThis.__i18nLog?.('P:' + re.source);
    if (!EXTRA.has(L)) return fn(m, tr);
    const tpl = pk?.p.get(re.source); if (tpl) return fill(tpl, m);
    const cur = L; L = 'en';
    try { return fn(m, x => { const k = L; L = cur; try { return tr(x); } finally { L = k; } }); } finally { L = cur; }
  }
  return s;
}
export function t(s) {
  if (L === 'es' || !s || !/[A-Za-zÁ-ú]/.test(s)) return s;
  const lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0], core = s.trim();
  let out = tr(core);
  if (out === core && core.includes(' · ')) out = core.split(' · ').map(tr).join(' · ');
  return lead + out + tail;
}

function attr(src) {
  const pk = EXTRA.has(L) ? PACK[L] : null;
  if (pk && pk.t.has('@' + src)) { globalThis.__i18nLog?.('@' + src); return pk.t.get('@' + src); }
  const hit = D.get('@' + src);
  if (hit) { globalThis.__i18nLog?.('@' + src); return (EXTRA.has(L) ? hit[0] : hit[IDX[L] - 1]) || src; }
  return t(src);
}
const ORIG = new WeakMap(); // texto original en español de cada nodo, para poder cambiar de idioma
const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
function apply(node) {
  if (node.nodeType === 3) {
    const src = ORIG.has(node) && ORIG.get(node).out === node.nodeValue ? ORIG.get(node).src : node.nodeValue;
    const out = t(src);
    if (out !== node.nodeValue) node.nodeValue = out;
    ORIG.set(node, { src, out });
    return;
  }
  if (node.nodeType !== 1 || node.tagName === 'SCRIPT' || node.tagName === 'STYLE' || node.getAttribute('translate') === 'no') return; // la marca no se traduce
  for (const a of ATTRS) {
    if (!node.hasAttribute(a)) continue;
    const key = 'data-i18n-' + a;
    const src = node.getAttribute(key) ?? node.getAttribute(a);
    if (!node.hasAttribute(key)) node.setAttribute(key, src);
    node.setAttribute(a, L === 'es' ? src : attr(src));
  }
  if (node.tagName !== 'TEXTAREA') for (const c of node.childNodes) apply(c);
}
let obs, HEAD;
function applyHead() {
  const md = document.querySelector('meta[name="description"]');
  const te = document.querySelector('title');
  if (!HEAD) HEAD = { t: te?.dataset.es || document.title, d: md ? (md.dataset.es || md.getAttribute('content')) : '' };
  document.title = L === 'es' ? HEAD.t : tr(HEAD.t);
  if (md) md.setAttribute('content', L === 'es' ? HEAD.d : tr(HEAD.d));
}
async function loadPack(l) {
  if (PACK[l]) return true;
  try {
    const r = await fetch(new URL(`./i18n/${l}.json`, import.meta.url));
    if (!r.ok) return false;
    const j = await r.json();
    PACK[l] = { t: new Map(Object.entries(j.t || {})), p: new Map(Object.entries(j.p || {})) };
    return true;
  } catch (e) { return false; } // sin conexión y sin copia: se queda en inglés
}
// Enlaces «Explora Ibiza» del pie: cada idioma lleva a sus propias páginas (17 dic; copiados del HTML de cada idioma)
const SEO_L = {"es": ["Explora Ibiza", "<b>Explora Ibiza</b> <a href=\"/vuelos-privados-ibiza/\">Vuelos privados</a> · <a href=\"/alquiler-yates-ibiza/\">Yates y barcos</a> · <a href=\"/alquiler-villas-lujo-ibiza/\">Villas de lujo</a> · <a href=\"/#/c/hotels\">Hoteles</a> · <a href=\"/mesas-vip-discotecas-ibiza/\">Mesas VIP</a> · <a href=\"/reservas-restaurantes-ibiza/\">Restaurantes</a> · <a href=\"/chofer-privado-coches-lujo-ibiza/\">Chófer y coches de lujo</a> · <a href=\"/spa-masajes-domicilio-ibiza/\">Bienestar y spa</a> · <a href=\"/experiencias-exclusivas-ibiza/\">Experiencias</a> · <a href=\"/seguridad-privada-escoltas-ibiza/\">Seguridad privada</a> · <a href=\"/planes-ibiza/\">Planes en Ibiza</a> · <a href=\"/#/eventos\">Eventos</a>"], "en": ["Explore Ibiza", "<b>Explore Ibiza</b> <a href=\"/en/private-jet-ibiza/\">Private jets</a> · <a href=\"/en/yacht-charter-ibiza/\">Yachts and boats</a> · <a href=\"/en/luxury-villa-rental-ibiza/\">Luxury villas</a> · <a href=\"/en/#/c/hotels\">Hotels</a> · <a href=\"/en/vip-tables-ibiza-clubs/\">VIP tables</a> · <a href=\"/en/best-restaurants-ibiza-reservations/\">Restaurants</a> · <a href=\"/en/private-chauffeur-luxury-cars-ibiza/\">Chauffeur and luxury cars</a> · <a href=\"/en/spa-massage-in-villa-ibiza/\">Wellness and spa</a> · <a href=\"/en/exclusive-experiences-ibiza/\">Experiences</a> · <a href=\"/en/private-security-close-protection-ibiza/\">Private security</a> · <a href=\"/en/ibiza-plans/\">Ibiza plans</a> · <a href=\"/en/#/eventos\">Events</a>"], "de": ["Ibiza entdecken", "<b>Ibiza entdecken</b> <a href=\"/de/privatjet-ibiza/\">Privatjets</a> · <a href=\"/de/yacht-charter-ibiza/\">Yachten und Boote</a> · <a href=\"/de/luxusvilla-mieten-ibiza/\">Luxusvillen</a> · <a href=\"/de/#/c/hotels\">Hotels</a> · <a href=\"/de/vip-tisch-ibiza-clubs/\">VIP-Tische</a> · <a href=\"/de/restaurant-reservierung-ibiza/\">Restaurants</a> · <a href=\"/de/privatchauffeur-luxusauto-ibiza/\">Chauffeur und Luxusautos</a> · <a href=\"/de/spa-massage-villa-ibiza/\">Wellness und Spa</a> · <a href=\"/de/exklusive-erlebnisse-ibiza/\">Erlebnisse</a> · <a href=\"/de/personenschutz-ibiza/\">Personenschutz</a> · <a href=\"/de/#/eventos\">Events</a>"], "fr": ["Explorer Ibiza", "<b>Explorer Ibiza</b> <a href=\"/fr/jet-prive-ibiza/\">Jets privés</a> · <a href=\"/fr/location-yacht-ibiza/\">Yachts et bateaux</a> · <a href=\"/fr/location-villa-luxe-ibiza/\">Villas de luxe</a> · <a href=\"/fr/#/c/hotels\">Hôtels</a> · <a href=\"/fr/table-vip-ibiza/\">Tables VIP</a> · <a href=\"/fr/reservation-restaurant-ibiza/\">Restaurants</a> · <a href=\"/fr/chauffeur-prive-voiture-luxe-ibiza/\">Chauffeur et voitures de luxe</a> · <a href=\"/fr/spa-massage-villa-ibiza/\">Bien-être et spa</a> · <a href=\"/fr/experiences-exclusives-ibiza/\">Expériences</a> · <a href=\"/fr/securite-privee-ibiza/\">Sécurité privée</a> · <a href=\"/fr/#/eventos\">Événements</a>"], "it": ["Esplora Ibiza", "<b>Esplora Ibiza</b> <a href=\"/it/jet-privato-ibiza/\">Jet privati</a> · <a href=\"/it/noleggio-yacht-ibiza/\">Yacht e barche</a> · <a href=\"/it/affitto-villa-lusso-ibiza/\">Ville di lusso</a> · <a href=\"/it/#/c/hotels\">Hotel</a> · <a href=\"/it/tavolo-vip-ibiza/\">Tavoli VIP</a> · <a href=\"/it/prenotazione-ristoranti-ibiza/\">Ristoranti</a> · <a href=\"/it/autista-privato-auto-lusso-ibiza/\">Autista e auto di lusso</a> · <a href=\"/it/spa-massaggi-villa-ibiza/\">Benessere e spa</a> · <a href=\"/it/esperienze-esclusive-ibiza/\">Esperienze</a> · <a href=\"/it/sicurezza-privata-ibiza/\">Sicurezza privata</a> · <a href=\"/it/#/eventos\">Eventi</a>"], "pt": ["Explorar Ibiza", "<b>Explorar Ibiza</b> <a href=\"/pt/voos-privados-ibiza/\">Voos privados</a> · <a href=\"/pt/aluguer-iates-ibiza/\">Iates e barcos</a> · <a href=\"/pt/aluguer-villas-luxo-ibiza/\">Villas de luxo</a> · <a href=\"/pt/#/c/hotels\">Hotéis</a> · <a href=\"/pt/mesas-vip-discotecas-ibiza/\">Mesas VIP</a> · <a href=\"/pt/melhores-restaurantes-ibiza-reservas/\">Restaurantes</a> · <a href=\"/pt/motorista-privado-carros-luxo-ibiza/\">Motorista e carros de luxo</a> · <a href=\"/pt/spa-massagens-villa-ibiza/\">Bem-estar e spa</a> · <a href=\"/pt/experiencias-exclusivas-ibiza/\">Experiências</a> · <a href=\"/pt/seguranca-privada-guarda-costas-ibiza/\">Segurança privada</a> · <a href=\"/pt/#/eventos\">Eventos</a>"], "nl": ["Ontdek Ibiza", "<b>Ontdek Ibiza</b> <a href=\"/nl/prive-jet-ibiza/\">Privéjets</a> · <a href=\"/nl/jacht-huren-ibiza/\">Jachten en boten</a> · <a href=\"/nl/luxe-villa-huren-ibiza/\">Luxe villa’s</a> · <a href=\"/nl/#/c/hotels\">Hotels</a> · <a href=\"/nl/vip-tafels-clubs-ibiza/\">VIP-tafels</a> · <a href=\"/nl/beste-restaurants-ibiza-reserveren/\">Restaurants</a> · <a href=\"/nl/prive-chauffeur-luxe-auto-ibiza/\">Chauffeur en luxe auto’s</a> · <a href=\"/nl/spa-massage-villa-ibiza/\">Wellness en spa</a> · <a href=\"/nl/exclusieve-ervaringen-ibiza/\">Belevenissen</a> · <a href=\"/nl/prive-beveiliging-bodyguard-ibiza/\">Privébeveiliging</a> · <a href=\"/nl/#/eventos\">Evenementen</a>"], "sv": ["Upptäck Ibiza", "<b>Upptäck Ibiza</b> <a href=\"/sv/privatjet-ibiza/\">Privatjet</a> · <a href=\"/sv/hyra-yacht-ibiza/\">Yachter och båtar</a> · <a href=\"/sv/hyra-lyxvilla-ibiza/\">Lyxvillor</a> · <a href=\"/sv/#/c/hotels\">Hotell</a> · <a href=\"/sv/vip-bord-klubbar-ibiza/\">VIP-bord</a> · <a href=\"/sv/basta-restauranger-ibiza-bordsbokning/\">Restauranger</a> · <a href=\"/sv/privatchauffor-lyxbil-ibiza/\">Chaufför och lyxbilar</a> · <a href=\"/sv/spa-massage-villa-ibiza/\">Välmående och spa</a> · <a href=\"/sv/exklusiva-upplevelser-ibiza/\">Upplevelser</a> · <a href=\"/sv/privat-sakerhet-livvakt-ibiza/\">Privat säkerhet</a> · <a href=\"/sv/#/eventos\">Evenemang</a>"], "nb": ["Utforsk Ibiza", "<b>Utforsk Ibiza</b> <a href=\"/nb/privatfly-ibiza/\">Privatfly</a> · <a href=\"/nb/leie-yacht-ibiza/\">Yachter og båter</a> · <a href=\"/nb/leie-luksusvilla-ibiza/\">Luksusvillaer</a> · <a href=\"/nb/#/c/hotels\">Hoteller</a> · <a href=\"/nb/vip-bord-klubber-ibiza/\">VIP-bord</a> · <a href=\"/nb/beste-restauranter-ibiza-bordbestilling/\">Restauranter</a> · <a href=\"/nb/privatsjafor-luksusbil-ibiza/\">Sjåfør og luksusbiler</a> · <a href=\"/nb/spa-massasje-villa-ibiza/\">Velvære og spa</a> · <a href=\"/nb/eksklusive-opplevelser-ibiza/\">Opplevelser</a> · <a href=\"/nb/privat-sikkerhet-livvakt-ibiza/\">Privat sikkerhet</a> · <a href=\"/nb/#/eventos\">Arrangementer</a>"], "da": ["Udforsk Ibiza", "<b>Udforsk Ibiza</b> <a href=\"/da/privatfly-ibiza/\">Privatfly</a> · <a href=\"/da/lej-yacht-ibiza/\">Yachter og både</a> · <a href=\"/da/lej-luksusvilla-ibiza/\">Luksusvillaer</a> · <a href=\"/da/#/c/hotels\">Hoteller</a> · <a href=\"/da/vip-borde-klubber-ibiza/\">VIP-borde</a> · <a href=\"/da/bedste-restauranter-ibiza-bordbestilling/\">Restauranter</a> · <a href=\"/da/privatchauffor-luksusbil-ibiza/\">Chauffør og luksusbiler</a> · <a href=\"/da/spa-massage-villa-ibiza/\">Velvære og spa</a> · <a href=\"/da/eksklusive-oplevelser-ibiza/\">Oplevelser</a> · <a href=\"/da/privat-sikkerhed-livvagt-ibiza/\">Privat sikkerhed</a> · <a href=\"/da/#/eventos\">Events</a>"], "ar": ["استكشف إيبيزا", "<b>استكشف إيبيزا</b> <a href=\"/ar/private-jet-ibiza/\">طائرات خاصة</a> · <a href=\"/ar/yacht-charter-ibiza/\">يخوت وقوارب</a> · <a href=\"/ar/luxury-villa-rental-ibiza/\">فلل فاخرة</a> · <a href=\"/ar/#/c/hotels\">فنادق</a> · <a href=\"/ar/vip-tables-ibiza-clubs/\">طاولات VIP</a> · <a href=\"/ar/best-restaurants-ibiza-reservations/\">مطاعم</a> · <a href=\"/ar/private-chauffeur-luxury-cars-ibiza/\">سائق وسيارات فاخرة</a> · <a href=\"/ar/spa-massage-in-villa-ibiza/\">العافية والسبا</a> · <a href=\"/ar/exclusive-experiences-ibiza/\">تجارب</a> · <a href=\"/ar/private-security-close-protection-ibiza/\">الأمن الخاص</a> · <a href=\"/ar/#/eventos\">الفعاليات</a>"], "he": ["גלו את איביזה", "<b>גלו את איביזה</b> <a href=\"/he/private-jet-ibiza/\">מטוסים פרטיים</a> · <a href=\"/he/yacht-charter-ibiza/\">יאכטות וסירות</a> · <a href=\"/he/luxury-villa-rental-ibiza/\">וילות יוקרה</a> · <a href=\"/he/#/c/hotels\">מלונות</a> · <a href=\"/he/vip-tables-ibiza-clubs/\">שולחנות VIP</a> · <a href=\"/he/best-restaurants-ibiza-reservations/\">מסעדות</a> · <a href=\"/he/private-chauffeur-luxury-cars-ibiza/\">נהג ורכבי יוקרה</a> · <a href=\"/he/spa-massage-in-villa-ibiza/\">בריאות וספא</a> · <a href=\"/he/exclusive-experiences-ibiza/\">חוויות</a> · <a href=\"/he/private-security-close-protection-ibiza/\">אבטחה פרטית</a> · <a href=\"/he/#/eventos\">אירועים</a>"], "zh": ["探索伊维萨岛", "<b>探索伊维萨岛</b> <a href=\"/zh/private-jet-ibiza/\">私人飞机</a> · <a href=\"/zh/yacht-charter-ibiza/\">游艇与船只</a> · <a href=\"/zh/luxury-villa-rental-ibiza/\">豪华别墅</a> · <a href=\"/zh/#/c/hotels\">酒店</a> · <a href=\"/zh/vip-tables-ibiza-clubs/\">VIP 卡座</a> · <a href=\"/zh/best-restaurants-ibiza-reservations/\">餐厅</a> · <a href=\"/zh/private-chauffeur-luxury-cars-ibiza/\">专车与豪车</a> · <a href=\"/zh/spa-massage-in-villa-ibiza/\">康体与水疗</a> · <a href=\"/zh/exclusive-experiences-ibiza/\">特色体验</a> · <a href=\"/zh/private-security-close-protection-ibiza/\">私人安保</a> · <a href=\"/zh/#/eventos\">活动</a>"], "ja": ["イビサ島を探す", "<b>イビサ島を探す</b> <a href=\"/ja/private-jet-ibiza/\">プライベートジェット</a> · <a href=\"/ja/yacht-charter-ibiza/\">ヨット・ボート</a> · <a href=\"/ja/luxury-villa-rental-ibiza/\">高級ヴィラ</a> · <a href=\"/ja/#/c/hotels\">ホテル</a> · <a href=\"/ja/vip-tables-ibiza-clubs/\">VIP テーブル</a> · <a href=\"/ja/best-restaurants-ibiza-reservations/\">レストラン</a> · <a href=\"/ja/private-chauffeur-luxury-cars-ibiza/\">ハイヤー・高級車</a> · <a href=\"/ja/spa-massage-in-villa-ibiza/\">ウェルネス・スパ</a> · <a href=\"/ja/exclusive-experiences-ibiza/\">体験</a> · <a href=\"/ja/private-security-close-protection-ibiza/\">プライベートセキュリティ</a> · <a href=\"/ja/#/eventos\">イベント</a>"], "ko": ["이비자 둘러보기", "<b>이비자 둘러보기</b> <a href=\"/ko/private-jet-ibiza/\">전용기</a> · <a href=\"/ko/yacht-charter-ibiza/\">요트·보트</a> · <a href=\"/ko/luxury-villa-rental-ibiza/\">럭셔리 빌라</a> · <a href=\"/ko/#/c/hotels\">호텔</a> · <a href=\"/ko/vip-tables-ibiza-clubs/\">VIP 테이블</a> · <a href=\"/ko/best-restaurants-ibiza-reservations/\">레스토랑</a> · <a href=\"/ko/private-chauffeur-luxury-cars-ibiza/\">기사 서비스·럭셔리 카</a> · <a href=\"/ko/spa-massage-in-villa-ibiza/\">웰니스·스파</a> · <a href=\"/ko/exclusive-experiences-ibiza/\">체험</a> · <a href=\"/ko/private-security-close-protection-ibiza/\">프라이빗 시큐리티</a> · <a href=\"/ko/#/eventos\">이벤트</a>"]};
function seoFoot(l) {
  if (document.body?.dataset.landing) return;
  const n = document.querySelector('nav.seo-links'); if (!n) return;
  const x = SEO_L[l] || SEO_L.en;
  n.innerHTML = x[1]; n.setAttribute('aria-label', x[0]);
}
export function startI18n(lang) {
  L = LOCALE[lang] ? lang : 'es';
  const de = document.documentElement;
  de.lang = L; de.dir = RTL.has(L) ? 'rtl' : 'ltr';
  syncLangPath(L);
  if (obs) obs.disconnect();
  seoFoot(L);
  apply(document.body); applyHead();
  obs = new MutationObserver(ms => {
    obs.disconnect();
    for (const m of ms) {
      if (m.type === 'characterData') apply(m.target);
      for (const n of m.addedNodes) apply(n);
    }
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  if (EXTRA.has(L) && !PACK[L]) {
    const want = L;
    loadPack(want).then(ok => { if (ok && L === want) { obs.disconnect(); apply(document.body); applyHead(); obs.observe(document.body, { childList: true, subtree: true, characterData: true }); } });
  }
}
// Idioma de la dirección: /en/, /de/… (la raíz / es español). Cada idioma tiene su propia dirección para Google.
const LANG_PATH = /^\/([a-z]{2})(?:\/(?:index\.html)?)?$/;
const LAND_PATH = /^\/(?:([a-z]{2})\/)?(?:[a-z0-9-]{3,}\/)+(?:index\.html)?$/;  // páginas de destino: /villas…/ o /en/villas…/
const isLanding = () => !!document.body?.dataset.landing;
export function pathLang() {
  if (isLanding()) { const m = location.pathname.match(LAND_PATH); return m ? (m[1] && LOCALE[m[1]] ? m[1] : 'es') : null; }
  const m = location.pathname.match(LANG_PATH);
  return m && LOCALE[m[1]] ? m[1] : null;
}
const BOT = /bot|crawl|spider|slurp|lighthouse|facebookexternalhit|embedly|whatsapp|telegram|preview/i;
export function initialLang() {
  const p = pathLang(); if (p) return p;
  try { const s = localStorage.getItem('vc_lang'); if (s && LOCALE[s]) return s; } catch (e) { /* sin almacenamiento */ }
  if (BOT.test(navigator.userAgent || '')) return 'es'; // los buscadores ven cada dirección en su idioma
  // Primera lengua del navegador que tengamos (navigator.languages viene en el orden que eligió la persona).
  // Sin ninguna conocida: inglés para visitas de fuera; español si el navegador está en catalán, gallego o euskera.
  const list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'es']);
  for (const l of list) { const n = String(l).slice(0, 2).toLowerCase().replace(/^(no|nn)$/, 'nb'); if (LOCALE[n]) return n; }
  const f = String(list[0] || '').slice(0, 2).toLowerCase();
  return /^(ca|gl|eu)$/.test(f) ? 'es' : 'en';
}
// Pone en la barra de direcciones la del idioma elegido (sin recargar), para compartir y para Google.
function syncLangPath(l) {
  if (!/^https?:$/.test(location.protocol)) return;
  const p = location.pathname;
  if (isLanding()) { // otra página: la misma en el idioma elegido o, si no existe, la portada de ese idioma
    if (pathLang() === l) return;
    const a = document.querySelector(`link[rel="alternate"][hreflang="${l}"]`);
    const to = a ? new URL(a.href).pathname : (l === 'es' ? '/' : `/${l}/`);
    if (to.replace(/index\.html$/, '') === p.replace(/index\.html$/, '')) return; // ya estamos en esa página: nunca recargar en bucle
    location.assign(to + location.hash);
    return;
  }
  if (!(p === '/' || p === '/index.html' || LANG_PATH.test(p))) return;
  if (l === 'es' && p === '/index.html') return; // /index.html es la portada en español: se deja tal cual
  const want = l === 'es' ? '/' : `/${l}/`;
  if (p !== want) try { history.replaceState(history.state, '', want + location.search + location.hash); } catch (e) { /* sin historial */ }
}
export function saveLang(l) { try { localStorage.setItem('vc_lang', l); } catch (e) { /* sin almacenamiento */ } }
