// Kwestie Kluski (zgodnie z docs/scenariusz.md). Klucz = nazwa pliku w audio/glos/.
// Tekst służy tylko tymczasowemu głosowi (syntezator), dopóki nie ma nagrania.

export const LINES = {
  powitanie: 'Cześć! Jestem Kluska. Pobawimy się bańkami?',
  pokaz: 'Patrz, jak to robię!',
  teraz_ty: 'Teraz ty! Dotknij bańki rączką.',
  czekanie_1: 'Sięgnij do bańki!',
  czekanie_2: 'Dotknij jej rączką!',
  pochwala_start: 'Brawo! Pięknie sięgasz!',
  teraz_banki: 'Teraz polecą bańki!',
  wroce: 'Wrócę, gdy piasek się przesypie.',
  docenienie_1: 'Pięknie się ruszasz!',
  docenienie_2: 'Ale ładnie tańczysz z bańkami!',
  docenienie_3: 'Widzę, jak się starasz!',
  docenienie_4: 'Ręce i nogi pracują!',
  zapowiedz_srednia: 'Teraz bańki polecą szybciej!',
  zapowiedz_trudna: 'To ostatnia zabawa. Baniek będzie więcej!',
  pozegnanie_1: 'Ale była zabawa! Pięknie się dziś ruszaliśmy.',
  pozegnanie_2: 'Oj, chce mi się spać.',
  pozegnanie_3: 'Idę już spać. Pomachasz mi na pa, pa?',
  pozegnanie_4: 'Pa, pa! Dobranoc!',
  wysoko_1: 'Ale wysoko!',
  wysoko_2: 'Hop, do góry!',
  wysoko_3: 'Aż do nieba!',
  nisko_1: 'Hop, nisko!',
  nisko_2: 'Ale nisko!',
  nisko_3: 'Aż przy podłodze!',
  zacheta_1: 'Łap bańkę rączką!',
  zacheta_2: 'Spróbuj jeszcze raz!',
  zacheta_3: 'Dasz radę!',
  ostatnia_banka: 'Ojej! Wielka bańka!',
  smiech_1: 'Hihihi!',
  smiech_2: 'Hahaha!',
  juhu_1: 'Juhu!',
  juhu_2: 'Juhuuu!',
  // ziewanie i chrapanie nie mają tekstu – tymczasowo generuje je synth.js
};

// Grupy wariantów: gra losuje jeden, nigdy ten sam dwa razy z rzędu.
export const GROUPS = {
  czekanie: ['czekanie_1', 'czekanie_2'],
  docenienie: ['docenienie_1', 'docenienie_2', 'docenienie_3', 'docenienie_4'],
  wysoko: ['wysoko_1', 'wysoko_2', 'wysoko_3'],
  nisko: ['nisko_1', 'nisko_2', 'nisko_3'],
  zacheta: ['zacheta_1', 'zacheta_2', 'zacheta_3'],
  smiech: ['smiech_1', 'smiech_2'],
  juhu: ['juhu_1', 'juhu_2'],
};
