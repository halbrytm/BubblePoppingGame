// Kto jest kim w kadrze i kogo gra śledzi jako gracza.
//
// Reguła wyboru gracza: graczem jest osoba, której głowa jest najniżej w kadrze.
// Kamera laptopa stoi mniej więcej na wysokości głowy dziecka, a głowa dorosłego
// jest wyżej – więc dziecko ma "najniższą" głowę niezależnie od tego, kto stoi bliżej.
// Żeby gra nie przeskakiwała, gdy rodzic na chwilę kucnie, zmiana gracza następuje
// dopiero wtedy, gdy inna osoba jest "najniższa" nieprzerwanie przez switchAfterMs.
//
// Architektura jest gotowa na kilku graczy: players.count mówi, ilu wybrać.

export class PlayerTracker {
  constructor(cfg, screenHeight) {
    this.cfg = cfg;
    this.maxMatchDistance = cfg.matchDistance * screenHeight;
    this.people = []; // { id, body, lastSeen, visible }
    this.nextId = 1;
    this.playerIds = [];
    this.challengers = new Map(); // id osoby -> od kiedy jest "najniższa"
  }

  // bodies: opisy ciał (analyzeBody) wykryte w tej klatce.
  update(bodies, now) {
    this.matchPeople(bodies, now);
    this.choosePlayers(now);
  }

  // Gracze aktualnie widoczni w kadrze (tylko ich dłonie trafiają bańki).
  get players() {
    return this.playerIds
      .map((id) => this.people.find((p) => p.id === id))
      .filter((p) => p && p.visible);
  }

  // Łączy osoby z nowej klatki z osobami z poprzednich klatek (najbliższa pozycja barków).
  matchPeople(bodies, now) {
    const pairs = [];
    bodies.forEach((body, b) => {
      this.people.forEach((person, p) => {
        const d = Math.hypot(body.center.x - person.body.center.x, body.center.y - person.body.center.y);
        if (d < this.maxMatchDistance) pairs.push({ d, b, p });
      });
    });
    pairs.sort((a, b) => a.d - b.d);

    const usedBodies = new Set();
    const usedPeople = new Set();
    for (const { b, p } of pairs) {
      if (usedBodies.has(b) || usedPeople.has(p)) continue;
      usedBodies.add(b);
      usedPeople.add(p);
      Object.assign(this.people[p], { body: bodies[b], lastSeen: now, visible: true });
    }

    this.people.forEach((person, p) => {
      if (!usedPeople.has(p)) person.visible = false;
    });
    bodies.forEach((body, b) => {
      if (!usedBodies.has(b)) {
        this.people.push({ id: this.nextId++, body, lastSeen: now, visible: true });
      }
    });
    this.people = this.people.filter((person) => now - person.lastSeen <= this.cfg.lostAfterMs);
  }

  choosePlayers(now) {
    const count = this.cfg.count;
    this.playerIds = this.playerIds.filter((id) => this.people.some((p) => p.id === id));

    const desired = this.people
      .filter((p) => p.visible)
      .sort((a, b) => b.body.headY - a.body.headY) // większe y = niżej na ekranie
      .slice(0, count)
      .map((p) => p.id);

    // Wolne miejsce gracza zajmujemy od razu.
    for (const id of desired) {
      if (this.playerIds.length < count && !this.playerIds.includes(id)) this.playerIds.push(id);
    }

    // Zamiana gracza dopiero po dłuższej chwili "bycia najniższym".
    for (const id of [...this.challengers.keys()]) {
      if (!desired.includes(id) || this.playerIds.includes(id)) this.challengers.delete(id);
    }
    for (const id of desired) {
      if (this.playerIds.includes(id)) continue;
      if (!this.challengers.has(id)) this.challengers.set(id, now);
      if (now - this.challengers.get(id) >= this.cfg.switchAfterMs) {
        const slot = this.playerIds.findIndex((pid) => !desired.includes(pid));
        if (slot >= 0) {
          this.playerIds[slot] = id;
          this.challengers.delete(id);
        }
      }
    }
  }
}
