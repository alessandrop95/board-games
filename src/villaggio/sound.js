/* ===== Villaggio: suoni (accetta, scalpello, campane del municipio) ===== */
(function () {
  var S = Sound, N = S.N;
  S.setup({
    tracks: ['../binari-italia/audio/m1.mp3', '../presagio/audio/m2.mp3', '../binari-italia/audio/m3.mp3'], musicVol: .14,
    credit: 'Musica: «Carefree», «Enchanted Valley» e «Fluffing a Duck» di Kevin MacLeod (incompetech.com, CC BY 3.0). Gli effetti sono sintetizzati nel browser.',
    samples: {},
    synth: {
      wood: function () { S.tone({ f: [N.G3, N.D3], type: 'triangle', dur: .1, vol: .14 }); S.hiss({ ft: 'bandpass', f: [1200, 700], q: 1.4, a: .002, dur: .08, vol: .1 }); },
      stone: function () { S.tone({ f: N.E6, type: 'square', dur: .04, vol: .05, lp: 4000 }); S.tone({ f: N.B5, type: 'square', dur: .04, vol: .04, lp: 4000, at: .09 }); },
      place: function () { S.tone({ f: N.A5, type: 'triangle', dur: .08, vol: .06 }); },
      click: function () { S.tone({ f: N.C6, type: 'square', dur: .03, vol: .035, lp: 2500 }); },
      build: function () { for (var i = 0; i < 3; i++) S.tone({ f: [N.C4, N.A3], type: 'triangle', dur: .08, vol: .1, at: i * .13 }); },
      got: function () { S.arp([N.C5, N.E5, N.G5, N.C6], { bell: true, parts: [1, 2.76, 5.4], step: .08, dur: .8, vol: .1 }); },
      round: function () { S.arp([N.G4, N.C5], { bell: true, parts: [1, 2.76, 5.4], step: .25, dur: 1.2, vol: .08 }); },
      turn: function () { S.arp([N.G5, N.D6], { bell: true, parts: [1, 2.76, 5.4], step: .12, dur: 1, vol: .1 }); },
      win: function () { S.arp([N.C5, N.E5, N.G5, N.C6, N.E6, N.G6], { type: 'triangle', step: .1, dur: .55, vol: .15 }); S.arp([N.C6, N.G6, N.C7], { bell: true, at: .6, step: .08, vol: .1, dur: 1.6 }); },
      no: function () { S.tone({ f: [N.E4, N.C4], type: 'triangle', dur: .25, vol: .07 }); },
      lose: function () { S.tone({ f: [N.G4, N.C4], type: 'triangle', dur: .6, vol: .1 }); }
    }
  });
  S.scene(true);
})();
