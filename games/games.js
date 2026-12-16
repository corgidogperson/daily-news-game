// The collection. Newest game FIRST. Each daily run adds one entry at the top.
window.GAMES = [
  {
    date: "2026-12-16",
    slug: "2026-12-16-pakkeboksen",
    title: "Pakkeboksen",
    topic: "Forbruker",
    style: "Puslespill",
    dek: "Pakkeboksene er stappfulle før jul, og naboene glemmer å hente. Dra julepakkene inn i ledige rom, snu dem så de passer, og send hentemelding før pakkene må sendes videre.",
    headline: "Venter du fortsatt på pakken din? Det kan være naboens feil",
    story: "Posten og PostNord slår pakkerekorder før jul. Når folk lar pakkene ligge i pakkeboksen, blir det ikke plass til nye, og de sendes til et annet hentested. PostNord lokker med 10 000 kroner til dem som henter samme dag.",
    source: { name: "TV 2", url: "https://www.tv2.no/a/19533559" },
    controls: "Dra med mus eller finger, eller piltaster, mellomrom og R",
    minutes: 3
  },
  {
    date: "2026-12-15",
    slug: "2026-12-15-ordroing",
    title: "Ordroing",
    topic: "Språk",
    style: "Ordspill",
    dek: "«Ro!» er kåret til årets ord. Legg norske ord av bokstavsteinene, og hvert ord blir et tak med årene. Rop RO! for dobbel fart og nå bøyene før tida renner ut.",
    headline: "Gikk viralt under VM. Nå er det kåret til årets ord",
    story: "Språkrådet har kåret «ro!» til årets ord 2026. Under fotball-VM ble det gamle ordet et heiarop med taktfaste robevegelser blant spillere og supportere over hele landet.",
    source: { name: "TV 2", url: "https://www.tv2.no/a/19534379" },
    controls: "Skriv på tastaturet og trykk Enter, eller trykk på steinene",
    minutes: 3
  },
  {
    date: "2026-12-14",
    slug: "2026-12-14-juletoget",
    title: "Juletoget",
    topic: "Jul og kultur",
    style: "Servering og tidsstyring",
    dek: "Lokaltoget mellom Arendal og Nelaug er pyntet til jul, og vogna er full. Fyll brettet med kakao og pepperkaker, klipp billetter og hold julestemningen oppe helt til endestasjonen.",
    headline: "Gjorde lokaltoget til juletog: – Stinn brakke med én gang",
    story: "Ildsjeler pyntet lokaltoget mellom Arendal og Nelaug til jul, med kakao, pepperkaker og konduktører i gamle uniformer. 180 billetter var solgt dagen etter, og begge turene ble utsolgt.",
    source: { name: "NRK Sørlandet", url: "https://www.nrk.no/sorlandet/gjorde-lokaltoget-til-juletog_-_-stinn-brakke-med-en-gang-1.18096288" },
    controls: "Piltaster, W/S eller trykk der du vil gå",
    minutes: 3
  },
  {
    date: "2026-12-11",
    slug: "2026-12-11-bjellesmuglerne",
    title: "Bjellesmuglerne",
    topic: "Sport",
    style: "Rytme og sniking",
    dek: "Kubjeller er forbudt på håndball-EM, men du fikk smuglet inn én. Ring i takt med tribunen for å heie Norge fram, og hold deg helt i ro når vakta snur seg.",
    headline: "Norge med knusende seier etter bjelle-nekt",
    story: "Norske supportere fikk beskjed om at kubjeller var forbudt før EM-kampen mot Montenegro i Cluj, men noen bjeller ble smuglet inn likevel. Norge vant 36–27.",
    source: { name: "NRK", url: "https://www.nrk.no/artikkel/raser-etter-kubjelle-nekt-smugler-inn-bjeller-pa-arenaen-1535627" },
    controls: "Mellomrom eller trykk på skjermen",
    minutes: 3
  },
  {
    date: "2026-12-10",
    slug: "2026-12-10-fiskelasset",
    title: "Fisk på avveie!",
    topic: "Lokale kuriositeter",
    style: "Sortering",
    dek: "Et vogntog med 25 tonn fisk har veltet i snøen ved E6. Kast laks, torsk og sild i riktig kasse, la støvlene gli forbi og jag vekk de grådige måkene.",
    headline: "Vogntog med 25 tonn fisk veltet på E6",
    story: "Et vogntog med 25 tonn fisk veltet på E6 ved Steinkjer. Ingen ble skadd.",
    source: { name: "NRK Trøndelag", url: "https://www.nrk.no/nyheter/1.18095407" },
    controls: "Piltaster, sveip eller trykk på kassene",
    minutes: 3
  },
  {
    date: "2026-12-09",
    slug: "2026-12-09-andoya-oppskyting",
    title: "Klar for oppskyting!",
    topic: "Romfart og vitenskap",
    style: "Fysikk",
    dek: "Skyt opp raketter fra Andøya under nordlyset. Vipp raketten over i en jevn bue, hold deg i statens korridor og få satellittene i bane før drivstoffet tar slutt.",
    headline: "Staten tar over planarbeidet for romhavna på Andøya",
    story: "Regjeringen tar full styring over planarbeidet rundt romhavna på Andøya.",
    source: { name: "NRK", url: "https://www.nrk.no/artikkel/staten-overtar-ansvaret-stor-strategisk-betydning-1535324" },
    controls: "Piltaster eller trykk på skjermen",
    minutes: 3
  },
  {
    date: "2026-12-09",
    slug: "2026-12-09-glatt-fore",
    title: "Glatt føre!",
    topic: "Vær og trafikk",
    style: "Arkadekjøring",
    dek: "Kom deg hjem i skumringen på en isete, svingete vintervei. Unngå grøfta, se opp for elgen og samle strøsand for bedre grep.",
    headline: "Såpeglatt flere steder på Østlandet",
    story: "Regn som frøs på veiene gjorde det såpeglatt på Østlandet. Fire biler kjørte av i samme sving i Fredrikstad, men ingen ble skadd.",
    source: { name: "NRK Østfold", url: "https://www.nrk.no/ostfold/speilglatt-flere-steder-pa-ostlandet-_-fire-biler-av-veien-i-samme-sving-1.18095031" },
    controls: "Piltaster eller trykk på skjermen",
    minutes: 3
  }
];
