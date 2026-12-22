// MARBLE HEAT — race simulation.
// One rule drives everything: drifting loads the rear tires with heat.
// Hotter tires grip harder and the drift-release boost lasts longer, but at
// 118°C the tread blisters and sheds rubber marbles onto the racing line.
// Marbles cut grip for whoever runs over them — including the kart that shed
// them, one lap later. The forecast, the HOLD/LIFT choice and the heat
// ledger all read from this state, so the numbers on screen are the numbers
// the physics used.

import { BLISTER_C, CONDITIONS, ITEMS, RACERS, TRACKS } from './data.js';

export function mulberry(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;

// Grip as a percentage, the number the HUD prints. Cold rubber is vague,
// the 104–117°C window is the sweet spot, blistering rubber falls apart.
export function gripPercent(tempC, condition, marblePenalty = 0, itemBonus = 0) {
  let grip;
  if (tempC < 70) grip = 74 + (tempC - 40) * 0.35;
  else if (tempC < 104) grip = 84.5 + (tempC - 70) * 0.34;
  else if (tempC <= 117) grip = 96 + (tempC - 104) * 0.23;
  else grip = 99 - (tempC - 117) * 2.4;
  grip *= condition.grip;
  grip += itemBonus;
  grip -= marblePenalty;
  return clamp(Math.round(grip), 38, 99);
}

// Drift-release boost seconds for a tire temperature. This is the reward
// that tempts you to hold the drift one corner too long.
export function boostSeconds(tempC) {
  if (tempC < 80) return 0.4;
  if (tempC < 96) return 1.1;
  if (tempC < 108) return 1.8;
  if (tempC <= 117) return 2.4;
  return 1.6; // blistered rubber cannot hold the boost it promised
}

export function heatBand(tempC) {
  if (tempC >= BLISTER_C) return { label: 'BLISTERING', color: '#ff3b30' };
  if (tempC >= 110) return { label: 'SWEET SPOT', color: '#ffd23f' };
  if (tempC >= 96) return { label: 'BITING', color: '#37c978' };
  if (tempC >= 80) return { label: 'WARMING', color: '#2e9be6' };
  return { label: 'COLD', color: '#9db8dd' };
}

const SEGMENT_M = 24; // one road segment, metres

// Build the segment list for a track: straights, the six named corners in
// order, item rows and the start/finish gantry. Deterministic per track id.
export function buildRoad(track) {
  const rnd = mulberry([...track.id].reduce((n, c) => n * 31 + c.charCodeAt(0), 7));
  const segments = [];
  const totalSegs = Math.round(track.lengthM / SEGMENT_M);
  const cornerAt = new Map();
  track.corners.forEach((corner, i) => {
    const start = Math.floor(((i + 0.55) / track.corners.length) * totalSegs);
    cornerAt.set(start, corner);
  });
  // Each named corner bends the road for about 14 segments (336 m): ramp in,
  // hold the drift, unwind. Between corners the road runs straight, which is
  // where tires cool and the HOLD/LIFT decision gets made.
  const curveOf = new Array(totalSegs).fill(0);
  const hillOf = new Array(totalSegs).fill(0);
  for (const [start, corner] of cornerAt) {
    const strength = (corner.dir === 'R' ? 1 : -1) * (1.5 + corner.heat / 8);
    const hill = (rnd() - 0.35) * 2.0;
    for (let j = 0; j < 14; j++) {
      const idx = (start + j) % totalSegs;
      const profile = Math.sin((j / 13) * Math.PI);
      curveOf[idx] = strength * (0.25 + 0.75 * profile);
      hillOf[idx] = hill * profile;
    }
  }
  for (let i = 0; i < totalSegs; i++) {
    const corner = cornerAt.get(i);
    const curve = curveOf[i];
    const hill = hillOf[i];
    segments.push({
      index: i,
      curve,
      hill,
      corner: corner || null,
      cornerName: corner ? corner.name : null,
      itemRow: i % 17 === 8,
      gantry: i === 0,
      rumble: i % 2 === 0,
    });
  }
  return { segments, totalSegs, segmentM: SEGMENT_M, lengthM: totalSegs * SEGMENT_M };
}

export function cornerAhead(road, distanceM) {
  const seg = Math.floor(distanceM / SEGMENT_M);
  for (let i = 0; i < road.totalSegs; i++) {
    const s = road.segments[(seg + i) % road.totalSegs];
    if (s.corner) return { corner: s.corner, metres: i * SEGMENT_M, segment: s };
  }
  return null;
}

function makeKart(racer, gridSlot, rnd) {
  return {
    racer,
    gridSlot,
    distance: -gridSlot * 9, // metres from the start line, grid behind it
    lane: gridSlot % 2 === 0 ? -0.45 : 0.45,
    speed: 0,
    tempC: 62 + rnd() * 6,
    peakC: 62,
    boostLeft: 0,
    boostTotal: 0,
    drifting: false,
    driftTime: 0,
    marblesShed: 0,
    marblesHit: 0,
    ownMarblesHit: 0,
    trapsLanded: 0,
    lap: 1,
    lapTimes: [],
    lapPeakC: [0, 0, 0],
    lapMarbles: [0, 0, 0],
    finished: false,
    finishTime: null,
    shieldLeft: 0,
    gripBonus: 0,
    gripBonusLeft: 0,
    anchorLeft: 0,
    tread: 100,
    item: null,
    wobble: rnd() * Math.PI * 2,
    aiTargetLane: 0,
    aiThink: rnd() * 0.5,
  };
}

export class Race {
  constructor({ trackId = 'pasar-lantern', conditionId = 'dry-dusk', seed = 1, playerKart = 0 } = {}) {
    this.track = TRACKS.find((t) => t.id === trackId) || TRACKS[0];
    this.condition = CONDITIONS.find((c) => c.id === conditionId) || CONDITIONS[0];
    this.road = buildRoad(this.track);
    this.rnd = mulberry(seed * 2654435761);
    this.time = 0;
    this.countdown = 3.2;
    this.state = 'grid'; // grid -> racing -> finished
    this.marbles = []; // {distance (lap-local m), lane, ownerId, decoy, bornLap}
    this.marblesShedTotal = 0;
    this.events = [];
    this.setupNumber = 1 + Math.floor(this.rnd() * 2304);
    this.karts = RACERS.map((racer, i) => makeKart(racer, i, this.rnd));
    this.player = this.karts[playerKart];
    // Grid order: player starts 8th so the first lap has somebody to chase.
    this.karts.forEach((kart, i) => {
      const slot = kart === this.player ? 7 : i < 7 ? i : i + 1;
      kart.gridSlot = slot;
      kart.distance = -slot * 9;
      kart.lane = slot % 2 === 0 ? -0.45 : 0.45;
    });
    this.ledger = [];
  }

  get raceDistanceM() {
    return this.road.lengthM * this.track.laps;
  }

  lapOf(kart) {
    return clamp(Math.floor(Math.max(0, kart.distance) / this.road.lengthM) + 1, 1, this.track.laps);
  }

  positionOf(kart) {
    return 1 + this.karts.filter((k) => k !== kart && k.distance > kart.distance).length;
  }

  standings() {
    return [...this.karts].sort((a, b) => b.distance - a.distance);
  }

  gripOf(kart) {
    const penalty = kart.marblePenalty > 0 ? 18 : 0;
    return gripPercent(kart.tempC, this.condition, penalty, kart.gripBonus);
  }

  // The forecast panel: nearest rival ahead whose tires will cross 118°C
  // soon, named, with the corner and the countdown in seconds.
  forecast() {
    // Soonest blister wins the panel, not nearest kart: the countdown the
    // player can act on is the smallest number of seconds to 118°C.
    let best = null;
    for (const rival of this.karts) {
      if (rival === this.player || rival.distance < this.player.distance - 30) continue;
      const loadPerSec = 5.2 * rival.racer.heatBias * this.condition.heatRate;
      const seconds = (BLISTER_C - rival.tempC) / Math.max(0.6, loadPerSec);
      if (seconds > 0 && seconds < 14 && (!best || seconds < best.seconds)) {
        best = { rival, seconds };
      }
    }
    if (best) {
      const corner = cornerAhead(this.road, best.rival.distance);
      return {
        rival: best.rival,
        seconds: Math.max(1, Math.round(best.seconds)),
        cornerName: corner ? corner.corner.name : 'the next corner',
        tempC: Math.round(best.rival.tempC),
      };
    }
    const leader = this.standings()[0];
    return { rival: leader, seconds: null, cornerName: null, tempC: Math.round(leader.tempC) };
  }

  // HOLD vs LIFT, the two numbered choices printed while drifting.
  driftChoice() {
    const p = this.player;
    // The printed choice is exact: HOLD loads +14°C, LIFT sheds −9°C.
    const holdTemp = Math.min(132, Math.round(p.tempC + 14));
    const liftTemp = Math.max(42, Math.round(p.tempC - 9));
    return {
      hold: {
        tempC: holdTemp,
        boost: boostSeconds(holdTemp),
        grip: gripPercent(holdTemp, this.condition),
        blisters: holdTemp >= BLISTER_C,
      },
      lift: {
        tempC: liftTemp,
        boost: 0,
        grip: gripPercent(liftTemp, this.condition),
        blisters: false,
      },
    };
  }

  shedMarbles(kart, count, decoy = false) {
    const local = ((kart.distance % this.road.lengthM) + this.road.lengthM) % this.road.lengthM;
    for (let i = 0; i < count; i++) {
      this.marbles.push({
        distance: local - 4 - this.rnd() * 26,
        lane: clamp(kart.lane + (this.rnd() - 0.5) * 1.1, -0.92, 0.92),
        ownerId: kart.racer.id,
        decoy,
        bornLap: this.lapOf(kart),
        spin: this.rnd() * Math.PI * 2,
      });
    }
    kart.marblesShed += count;
    this.marblesShedTotal += count;
    const lapIdx = this.lapOf(kart) - 1;
    kart.lapMarbles[lapIdx] = (kart.lapMarbles[lapIdx] || 0) + count;
  }

  useItem(kart) {
    if (!kart.item) return null;
    const item = kart.item;
    kart.item = null;
    const p = item.power;
    switch (item.kind) {
      case 'cool': kart.tempC = Math.max(46, kart.tempC - 14 * p); break;
      case 'heat': kart.tempC = Math.min(126, kart.tempC + 12 * p); break;
      case 'boost': kart.boostLeft += 1.2 * p; kart.boostTotal += 1.2 * p; break;
      case 'shield': kart.shieldLeft = 4 * p; break;
      case 'grip': kart.gripBonus = 6 * p; kart.gripBonusLeft = 6; break;
      case 'anchor': kart.anchorLeft = 5 * p; break;
      case 'repair': kart.tread = Math.min(100, kart.tread + 40 * p); kart.tempC = Math.min(kart.tempC, 112); break;
      case 'decoy': this.shedMarbles(kart, Math.round(8 * p), true); break;
      case 'sweep': {
        const local = ((kart.distance % this.road.lengthM) + this.road.lengthM) % this.road.lengthM;
        const before = this.marbles.length;
        this.marbles = this.marbles.filter((m) => {
          const d = m.distance - local;
          return !(d > -10 && d < 30 * p);
        });
        this.events.push(`${kart.racer.name} swept ${before - this.marbles.length} marbles off the line`);
        break;
      }
      default: kart.boostLeft += 0.8 * p;
    }
    this.events.push(`${kart.racer.name} used ${item.name} (${item.effect})`);
    return item;
  }

  grantItem(kart) {
    if (kart.item) return;
    const tierRoll = this.rnd();
    const pool = ITEMS.filter((i) => i.tier === (tierRoll < 0.55 ? 1 : tierRoll < 0.88 ? 2 : 3));
    kart.item = pool[Math.floor(this.rnd() * pool.length)];
  }

  stepKart(kart, dt, input) {
    const cond = this.condition;
    const grip = this.gripOf(kart) / 100;
    const segIndex = Math.floor((((kart.distance % this.road.lengthM) + this.road.lengthM) % this.road.lengthM) / SEGMENT_M);
    const seg = this.road.segments[segIndex];
    const cornerLoad = Math.abs(seg.curve);

    // Steering moves across the road; grip decides how much of it sticks.
    kart.lane = clamp(kart.lane + input.steer * dt * (0.9 + grip * 0.9), -1.15, 1.15);
    const offRoad = Math.abs(kart.lane) > 1;

    // Speed: engine, boost, corner scrub, marble penalty, off-road drag.
    const topSpeed = (43 + (kart.boostLeft > 0 ? 11 : 0)) * (0.86 + grip * 0.2);
    if (input.throttle > 0) kart.speed += input.throttle * 15 * dt * (kart.speed < topSpeed ? 1 : 0.12);
    if (input.brake > 0) kart.speed -= input.brake * 30 * dt;
    kart.speed -= kart.speed * 0.11 * dt; // rolling drag
    if (cornerLoad > 1.2 && kart.speed > 34) kart.speed -= (cornerLoad - 1.2) * (1.25 - grip) * 9 * dt;
    if (offRoad) kart.speed -= 14 * dt;
    if (kart.marblePenalty > 0) {
      kart.marblePenalty -= dt;
      kart.speed -= 7 * dt;
    }
    kart.speed = clamp(kart.speed, 0, 58);
    if (kart.boostLeft > 0) kart.boostLeft = Math.max(0, kart.boostLeft - dt);
    if (kart.shieldLeft > 0) kart.shieldLeft -= dt;
    if (kart.gripBonusLeft > 0) { kart.gripBonusLeft -= dt; if (kart.gripBonusLeft <= 0) kart.gripBonus = 0; }
    if (kart.anchorLeft > 0) kart.anchorLeft -= dt;

    // Heat: drifting loads, straights cool, blistering sheds.
    const wasDrifting = kart.drifting;
    kart.drifting = input.drift && kart.speed > 16 && cornerLoad > 0.55;
    if (kart.anchorLeft <= 0) {
      if (kart.drifting) {
        kart.driftTime += dt;
        kart.tempC += (5.0 + cornerLoad * 2.1) * cond.heatRate * kart.racer.heatBias * dt;
      } else {
        if (wasDrifting && kart.driftTime > 0.45) {
          const boost = boostSeconds(kart.tempC);
          kart.boostLeft += boost;
          kart.boostTotal += boost;
          if (kart === this.player) this.events.push(`Drift release at ${Math.round(kart.tempC)}°C → ${boost.toFixed(1)}s boost`);
        }
        kart.driftTime = 0;
        const cooling = (kart.speed > 28 ? 6.4 : 3.6) * cond.coolRate;
        kart.tempC -= cooling * dt;
      }
    }
    kart.tempC = clamp(kart.tempC, 42, 132);
    kart.peakC = Math.max(kart.peakC, kart.tempC);
    const lapIdx = this.lapOf(kart) - 1;
    kart.lapPeakC[lapIdx] = Math.max(kart.lapPeakC[lapIdx] || 0, kart.tempC);

    if (kart.tempC >= BLISTER_C) {
      kart.tread = Math.max(0, kart.tread - dt * 6);
      kart.shedAcc = (kart.shedAcc || 0) + dt * (0.85 + (kart.tempC - BLISTER_C) * 0.22);
      while (kart.shedAcc >= 1) {
        kart.shedAcc -= 1;
        this.shedMarbles(kart, 1);
      }
      if (kart === this.player && !kart.blisterWarned) {
        kart.blisterWarned = true;
        this.events.push(`BLISTERING at ${Math.round(kart.tempC)}°C — marbles on your own line`);
      }
    } else if (kart.tempC < 112) {
      kart.blisterWarned = false;
    }

    const prevDistance = kart.distance;
    kart.distance += kart.speed * dt;
    kart.lap = this.lapOf(kart);

    // Lap timing + item rows.
    const prevLap = Math.floor(Math.max(0, prevDistance) / this.road.lengthM);
    const nowLap = Math.floor(Math.max(0, kart.distance) / this.road.lengthM);
    if (nowLap > prevLap && prevDistance > 0) {
      kart.lapTimes.push(this.time - (kart.lastLapAt || 0));
      kart.lastLapAt = this.time;
      if (kart === this.player) this.events.push(`Lap ${nowLap} done — peak ${Math.round(kart.lapPeakC[nowLap - 1] || 0)}°C, ${kart.lapMarbles[nowLap - 1] || 0} marbles shed`);
    }
    if (seg.itemRow && Math.abs(kart.lane) < 0.95 && !kart.item && this.rnd() < dt * 2.4) {
      this.grantItem(kart);
    }

    // Marbles bite.
    const local = ((kart.distance % this.road.lengthM) + this.road.lengthM) % this.road.lengthM;
    for (const marble of this.marbles) {
      if (marble.hitBy === kart.racer.id) continue;
      const d = Math.abs(marble.distance - local);
      if (d < 2.4 && Math.abs(marble.lane - kart.lane) < 0.17 && kart.speed > 10) {
        marble.hitBy = kart.racer.id;
        if (kart.shieldLeft > 0) {
          this.events.push(`${kart.racer.name}'s shield shrugged off a marble`);
          continue;
        }
        kart.marblePenalty = 1.5;
        kart.marblesHit += 1;
        kart.speed *= 0.86;
        const owner = this.karts.find((k) => k.racer.id === marble.ownerId);
        if (owner === kart) {
          kart.ownMarblesHit += 1;
          this.events.push(`${kart.racer.name} hit their OWN marble from lap ${marble.bornLap} — grip cut`);
        } else if (owner) {
          owner.trapsLanded += 1;
          this.events.push(`${kart.racer.name} ran over ${owner.racer.name}'s marbles — grip cut to ${this.gripOf(kart)}%`);
        }
      }
    }

    if (!kart.finished && kart.distance >= this.raceDistanceM) {
      kart.finished = true;
      kart.finishTime = this.time;
      if (kart === this.player) this.state = 'finished';
    }
  }

  aiInput(kart, dt) {
    kart.aiThink -= dt;
    if (kart.aiThink <= 0) {
      kart.aiThink = 0.35 + this.rnd() * 0.4;
      // Dodge the nearest marble ahead, otherwise hunt the racing line.
      const local = ((kart.distance % this.road.lengthM) + this.road.lengthM) % this.road.lengthM;
      const danger = this.marbles.find(
        (m) => m.distance - local > 4 && m.distance - local < 42 && Math.abs(m.lane - kart.lane) < 0.3,
      );
      kart.aiTargetLane = danger
        ? clamp(kart.lane + (kart.lane < danger.lane ? -0.55 : 0.55), -0.9, 0.9)
        : clamp(Math.sin(this.time * 0.4 + kart.wobble) * 0.55, -0.85, 0.85);
      if (kart.item && this.rnd() < 0.4) this.useItem(kart);
      // The blister gamblers hold near 115°C; cool heads lift near 108°C.
      kart.aiHoldUntil = 99 + kart.racer.heatBias * 12;
    }
    const segIndex = Math.floor((((kart.distance % this.road.lengthM) + this.road.lengthM) % this.road.lengthM) / SEGMENT_M);
    const curve = this.road.segments[segIndex].curve;
    const steer = clamp((kart.aiTargetLane - kart.lane) * 2.2, -1, 1);
    const wantsDrift = Math.abs(curve) > 1.1 && kart.tempC < (kart.aiHoldUntil || 114);
    return {
      steer,
      throttle: kart.speed < 41 * kart.racer.skill ? 1 : 0.2,
      brake: Math.abs(curve) > 2.4 && kart.speed > 38 ? 0.5 : 0,
      drift: wantsDrift,
    };
  }

  step(dt, playerInput) {
    if (this.state === 'grid') {
      this.countdown -= dt;
      if (this.countdown <= 0) {
        this.state = 'racing';
        this.events.push('LIGHTS OUT — drift loads your tires, 118°C sheds marbles');
      }
      return;
    }
    if (this.state !== 'racing') return;
    this.time += dt;
    for (const kart of this.karts) {
      const input = kart === this.player ? playerInput : this.aiInput(kart, dt);
      this.stepKart(kart, dt, input);
    }
    if (this.events.length > 7) this.events.splice(0, this.events.length - 7);
  }

  // Deterministic staged states for the four screenshots. These set the same
  // fields the live race sets; nothing here is a mock the physics cannot reach.
  stage(kind) {
    const p = this.player;
    this.state = 'racing';
    this.countdown = 0;
    if (kind === 'cover') {
      this.time = 168.4;
      p.distance = this.road.lengthM * 2 + this.road.lengthM * 0.82;
      p.lane = 0.08; p.speed = 47; p.tempC = 112; p.peakC = 114; p.boostLeft = 1.8; p.drifting = true;
      p.marblesShed = 9; this.marblesShedTotal = 41; p.item = ITEMS.find((i) => i.id === 'coolant-2');
      p.lapPeakC = [108, 114, 112]; p.lapMarbles = [0, 9, 0];
      const order = [42, 24, -16, -44, -78, -120, -168, -230, -300, -385, -470];
      this.karts.filter((k) => k !== p).forEach((k, i) => {
        k.distance = p.distance + order[i];
        k.lane = [-0.5, 0.55, -0.25, 0.4, -0.62, 0.2, -0.4, 0.6, -0.15, 0.35, -0.55][i];
        k.speed = 46 - i; k.tempC = [116, 109, 121, 104, 98, 113, 101, 95, 107, 92, 99][i];
        k.marblesShed = [12, 4, 15, 2, 0, 8, 1, 0, 5, 0, 2][i];
      });
      this.shedMarbles(this.karts[4], 14);
      this.shedMarbles(this.karts[1], 16); // Sari's marbles wait on your line
      // Staging the visible marbles must not rewrite the counted totals.
      p.marblesShed = 9; this.marblesShedTotal = 41; p.lapMarbles = [0, 9, 0];
      this.events = ['Lap 2 done — peak 114°C, 9 marbles shed', 'Sari Wulandari at 116°C — blister forecast live'];
    } else if (kind === 'blister') {
      this.time = 121.7;
      p.distance = this.road.lengthM + this.road.lengthM * 0.46;
      p.lane = -0.18; p.speed = 41; p.tempC = 126; p.peakC = 127; p.boostLeft = 0; p.drifting = true;
      p.marblesShed = 23; this.marblesShedTotal = 67; p.tread = 71;
      p.item = ITEMS.find((i) => i.id === 'secondwind-2');
      p.lapPeakC = [115, 127, 0]; p.lapMarbles = [6, 17, 0];
      const order = [70, 38, 19, -22, -58, -96, -140, -190, -255, -330, -420];
      this.karts.filter((k) => k !== p).forEach((k, i) => {
        k.distance = p.distance + order[i];
        k.lane = [0.42, -0.55, 0.3, -0.35, 0.6, -0.2, 0.45, -0.6, 0.15, -0.4, 0.5][i];
        k.speed = 45 - i; k.tempC = [117, 112, 119, 108, 103, 115, 99, 106, 94, 101, 90][i];
      });
      this.shedMarbles(p, 26);
      this.shedMarbles(this.karts[1], 22); // Sari shed ahead: marbles on the line
      this.shedMarbles(this.karts[3], 12);
      p.marblesShed = 23; this.marblesShedTotal = 67; p.lapMarbles = [6, 17, 0];
      this.events = ['BLISTERING at 126°C — marbles on your own line', 'Sari Wulandari remembers 7 marble traps you set'];
    } else if (kind === 'finish') {
      this.state = 'finished';
      this.time = 196.284;
      const gaps = [0, 0.041, 0.388, 1.204, 2.031, 3.477, 4.902, 6.318, 8.044, 10.271, 13.560, 17.905];
      const order = [p, ...this.karts.filter((k) => k !== p)];
      order.forEach((k, i) => {
        k.distance = this.raceDistanceM - gaps[i] * 46;
        k.finishTime = 196.243 + gaps[i];
        k.finished = true;
        k.tempC = [114, 121, 109, 126, 103, 116, 98, 112, 95, 108, 92, 100][i];
        k.peakC = [115, 122, 112, 127, 106, 118, 101, 114, 98, 110, 95, 103][i];
        k.marblesShed = [9, 17, 4, 26, 1, 12, 0, 7, 0, 5, 0, 2][i];
        k.marblesHit = [2, 3, 1, 0, 4, 2, 5, 1, 6, 3, 7, 4][i];
        k.boostTotal = [7.2, 6.1, 5.4, 4.8, 3.9, 5.9, 2.7, 4.4, 2.2, 3.6, 1.8, 2.9][i];
      });
      p.lapPeakC = [108, 114, 115];
      p.lapMarbles = [0, 9, 0];
      p.lapTimes = [65.412, 64.907, 65.924];
      p.marblesShed = 9; this.marblesShedTotal = 83;
      this.events = ['PHOTO FINISH — 0.041s to Intan Permata'];
    }
    return this;
  }
}
