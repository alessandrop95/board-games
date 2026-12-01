/* ===== Rotte di vento: suoni (vento, vele, boe, campana dell'arrivo) ===== */
(function () {
  var S = Sound, N = S.N;
  S.setup({
    tracks: ['../binari-italia/audio/m1.mp3', '../presagio/audio/m2.mp3', '../binari-italia/audio/m3.mp3'], musicVol: .14,
    credit: 'Musica: «Carefree», «Enchanted Valley» e «Fluffing a Duck» di Kevin MacLeod (incompetech.com, CC BY 3.0). Gli effetti sono sintetizzati nel browser.',
    samples: {},
    synth: {
      round: function () { S.tone({ f: N.E5, type: 'triangle', dur: .1, vol: .05 }); },
      ready: function () { S.tone({ f: N.A5, type: 'triangle', dur: .07, vol: .05 }); },
      click: function () { S.tone({ f: N.C6, type: 'square', dur: .03, vol: .035, lp: 2500 }); },
      mysail: function () { S.hiss({ ft: 'bandpass', f: [600, 1400], q: .7, a: .05, dur: .35, vol: .08 }); },
      sail: function () { S.hiss({ ft: 'lowpass', f: [400, 1800], q: .5, a: .2, dur: 1, vol: .09 }); },
      wind: function () { S.hiss({ ft: 'bandpass', f: [500, 2200], q: 2, a: .3, dur: 1.1, vol: .07 }); },
      buoy: function () { S.arp([N.A5, N.E6], { bell: true, parts: [1, 2.76, 5.4], step: .12, dur: .9, vol: .1 }); },
      got: function () { S.arp([N.C5, N.E5, N.G5, N.C6, N.E6], { bell: true, parts: [1, 2.76, 5.4], step: .08, dur: 1, vol: .11 }); },
      tick: function () { S.tone({ f: N.A5, type: 'square', dur: .03, vol: .035, lp: 3000 }); },
      turn: function () { S.arp([N.G5, N.D6], { bell: true, parts: [1, 2.76, 5.4], step: .12, dur: 1, vol: .1 }); },
      win: function () { S.arp([N.C5, N.E5, N.G5, N.C6, N.E6, N.G6], { type: 'triangle', step: .1, dur: .55, vol: .15 }); S.arp([N.C6, N.G6, N.C7], { bell: true, at: .6, step: .08, vol: .1, dur: 1.6 }); },
      no: function () { S.tone({ f: [N.E4, N.C4], type: 'triangle', dur: .25, vol: .07 }); },
      lose: function () { S.tone({ f: [N.G4, N.C4], type: 'triangle', dur: .6, vol: .1 }); }
    }
  });
  S.scene(true);
})();
