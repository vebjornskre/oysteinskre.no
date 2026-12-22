/* =====================================================================
   ØYSTEIN SKRE – NETTSIDEINNHOLD
   ---------------------------------------------------------------------
   Dette er den ENESTE filen du trenger å endre for å oppdatere
   videoer, lenker, presseomtaler og kontaktinfo.
   Alt som er merket  PLASSHOLDER  må byttes ut med ekte innhold.
   ===================================================================== */

window.SITE = {

  /* ---------- Grunninfo ---------- */
  name: "Øystein Skre",
  voice: "Bass",
  tagline: "Bass • Operasanger • Solist",
  email: "oysteinskre@gmail.com",
  phone: "+47 952 11 482",
  phoneRaw: "+4795211482",
  location: "Oslo-området", // PLASSHOLDER – skriv by/område, eller la stå tom

  /* Skjemaer (booking + kontakt).
     Tom streng = skjemaet åpner e-postprogrammet med ferdig utfylt e-post.
     Vil du at skjemaet skal sende direkte, lag en gratis konto på
     https://formspree.io og lim inn adressen her, f.eks.
     "https://formspree.io/f/abcdwxyz"                                   */
  formEndpoint: "",

  /* Vis menypunktet SANGTIMER? (siden finnes, men har plassholdertekst) */
  showSangtimer: false,

  /* ---------- Sosiale medier ----------
     url: "" skjuler ikonet.                                            */
  socials: [
    { name: "YouTube",   icon: "youtube",   url: "https://www.youtube.com/@ysteinskre444" },
    { name: "Facebook",  icon: "facebook",  url: "" },  // PLASSHOLDER
    { name: "Instagram", icon: "instagram", url: "" },  // PLASSHOLDER
    { name: "Spotify",   icon: "spotify",   url: "" }   // PLASSHOLDER
  ],

  /* ---------- Strømmetjenester (vises på LYD/BILDE) ----------
     url: "" skjuler tjenesten. Raden vises først når minst to har lenke. */
  streaming: [
    { name: "Spotify",       icon: "spotify",  url: "" }, // PLASSHOLDER
    { name: "Apple Music",   icon: "apple",    url: "" }, // PLASSHOLDER
    { name: "TIDAL",         icon: "tidal",    url: "" }, // PLASSHOLDER
    { name: "YouTube",       icon: "youtube",  url: "https://www.youtube.com/@ysteinskre444" }
  ],

  /* ---------- Lydopptak ----------
     Tom liste = LYD-delen og menypunktet «Lyd» skjules automatisk.
     Lim inn Spotify-/SoundCloud-embed-lenker her.
     Spotify: Del → Bygg inn → kopier lenken i src="..."
       f.eks. "https://open.spotify.com/embed/album/XXXXXXXX"
     Lokale lydfiler: legg mp3 i mappen audio/ og bruk type "audio".     */
  audio: [
    // { type: "spotify", title: "Albumtittel", src: "https://open.spotify.com/embed/album/XXXXXXXX" },
    // { type: "audio", title: "Vinjesanger – Grieg", subtitle: "Live, 2024", src: "audio/vinje.mp3" },
  ],

  /* ---------- Videoer (YouTube-ID = koden etter v= i lenken) ----------
     Den første videoen blir den store flisen på LYD/BILDE.
     Sidene henter enkeltvideoer med ID, f.eks. data-videos="LDWkGazqoDo".
     «Mögst du» vises øverst på LYD/BILDE og er derfor utelatt fra rutenettet (data-except i media.html).
     Shorts (vertical: true) vises ikke i det vanlige rutenettet, men i egen stående ramme.
     titleEn, workEn og contextEn (under presse) er teksten på de engelske sidene. Uten dem brukes den norske. */
  videos: [
    { id: "dDWihgWRoxk", title: "«La calunnia» – Basilio", work: "Rossini – Il barbiere di Siviglia", tag: "Opera" },
    { id: "3VFhWZGWy5Y", title: "«Schweig, schweig, damit dich niemand warnt» – Kaspar", work: "Weber – Der Freischütz", tag: "Opera" },
    { id: "ruxtK2aj3pI", title: "«Lyubvi vsye vozrasti» – Gremin", work: "Tsjajkovskij – Jevgenij Onegin", workEn: "Tchaikovsky – Eugene Onegin", tag: "Opera" },
    { id: "LDWkGazqoDo", title: "«Mögst du, mein Kind» – Daland", work: "Wagner – Der fliegende Holländer", tag: "Opera" },
    { id: "OsQBguN23n4", title: "«Om eg var ein rik mann» – Tevje", work: "Spelemann på taket", titleEn: "«If I Were a Rich Man» – Tevye", workEn: "Fiddler on the Roof (sung in Norwegian)", tag: "Musikal" },
    { id: "-wlf9u6eiFo", title: "Tuba mirum", work: "Mozart – Requiem", tag: "Oratorium" },
    { id: "OndMtQWQiT4", title: "«For behold, darkness shall cover the earth»", work: "Händel – Messias", workEn: "Handel – Messiah", tag: "Oratorium" },
    /* Vertikale videoer (filmet stående): vertical: true – vises i stående format */
    { id: "fYyTfehOsKg", title: "«I Got Plenty o’ Nuttin’»", work: "Gershwin – Porgy and Bess", tag: "Shorts", vertical: true },
    { id: "KSIOu7QR3bY", title: "«Dalle stanze ove Lucia» – Raimondo", work: "Donizetti – Lucia di Lammermoor", tag: "Opera", vertical: true, thumb: "https://i.ytimg.com/vi/KSIOu7QR3bY/sddefault.jpg" },
    { id: "Tq2saZImG6s", title: "Ein deutsches Requiem", work: "Brahms", tag: "Oratorium", vertical: true, thumb: "https://i.ytimg.com/vi/Tq2saZImG6s/sddefault.jpg" }
  ],

  /* ---------- Presseutdrag (sitater gjengis på originalspråket) ---------- */
  press: [
    { quote: "Sarastro (Øystein Skre) som ordførende mester med sin dype bass imponerte med både klang og klarhet.",
      source: "Fædrelandsvennen", date: "15.09.2012", context: "Tryllefløyten, Kilden – anmelder Andrew Wilder", contextEn: "The Magic Flute, Kilden – critic Andrew Wilder" },
    { quote: "Bassen Øystein Skre fremstiller filosofen Colline med imponerende stemmeprakt og stort, scenisk nærvær.",
      source: "Bergens Tidende", date: "16.11.2017", context: "La Bohème, Korskirken", contextEn: "La Bohème, Korskirken, Bergen" },
    { quote: "Utrolig flott spelemann … En sterk og gripende familie- og menneskeskildring.",
      source: "Drammens Tidende", date: "11.04.2014", context: "Spelemann på taket – terningkast 6", contextEn: "Fiddler on the Roof – top rating, 6 out of 6", dice: 6 },
    { quote: "Øystein Skre har tillräcklig basresonans för den hale prelaten Raymondos parti.",
      source: "Tidskriften OPERA", date: "07.08.2024", context: "Lucia di Lammermoor, Den Skånska Operan" },
    { quote: "Dämonisch wirkt dagegen der für diese Aufgabe passend geschminkte Bass Øystein Skre in der Rolle des Nebenbuhlers Kaspar: Unwiderstehlich lockt er Max mit warmer, sonorer Stimme in die Wolfsschlucht.",
      source: "Wiesbadener Tagblatt", date: "28.06.2019", context: "Der Freischütz, Opera Classica Europa, Espenschied" },
    { quote: "Unter den übrigen Mitwirkenden fällt der Bassist Øystein Skre auf, nicht nur weil er alle anderen überragt, sondern auch dank einer warmen, interessant gefärbten Stimme und einem dezenten komödiantischen Talent.",
      source: "Opernwelt", date: "April 2004", context: "Albert Herring, Operafestukene i Kristiansund", contextEn: "Albert Herring, Kristiansund Opera Festival" },
    { quote: "Solistene, Cecilie Cathrine Ødegården (sopran) og Øystein Skre (bass), formidler på høyt nivå. Solopartiene blir gripende og setter en spiss på kvelden.",
      source: "Drammens Tidende", date: "07.11.2017", context: "Brahms: Ein deutsches Requiem, Vestfossen kirke", contextEn: "Brahms: Ein deutsches Requiem, Vestfossen Church" }
  ]
};
