/* ===== Il Porto: suoni (campana del porto, casse, monete, onde) ===== */
(function () {
  var S = Sound, N = S.N;
  function coins(at, n) { for (var i = 0; i < (n || 4); i++) S.tone({ f: N.E7 * (1 + Math.random() * .06), type: 'triangle', dur: .07, vol: .05, at: (at || 0) + i * .07 }); }
  S.setup({
    tracks: ['../binari-italia/audio/m1.mp3', '../presagio/audio/m2.mp3', '../binari-italia/audio/m3.mp3'], musicVol: .14,
    credit: 'Musica: «Carefree», «Enchanted Valley» e «Fluffing a Duck» di Kevin MacLeod (incompetech.com, CC BY 3.0). Gli effetti sono sintetizzati nel browser.',
    samples: {},
    synth: {
      ship: function () { S.tone({ f: [N.C3, N.G2], type: 'sine', dur: .3, vol: .14 }); S.hiss({ ft: 'lowpass', f: [800, 300], q: .6, a: .02, dur: .35, vol: .06 }); },
      splash: function () { S.hiss({ ft: 'bandpass', f: [1800, 500], q: .8, a: .01, dur: .45, vol: .1 }); },
      coins: function () { coins(0, 3); },
      click: function () { S.tone({ f: N.C6, type: 'square', dur: .03, vol: .035, lp: 2500 }); },
      got: function () { S.arp([N.E5, N.A5, N.Cs6, N.E6], { bell: true, parts: [1, 2.76, 5.4], step: .07, dur: .7, vol: .1 }); coins(.2, 4); },
      turn: function () { S.arp([N.G5, N.D6], { bell: true, parts: [1, 2.76, 5.4], step: .12, dur: 1, vol: .1 }); },
      win: function () { S.arp([N.C5, N.E5, N.G5, N.C6, N.E6, N.G6], { type: 'triangle', step: .1, dur: .55, vol: .15 }); S.arp([N.C6, N.G6, N.C7], { bell: true, at: .6, step: .08, vol: .1, dur: 1.6 }); },
      no: function () { S.tone({ f: [N.E4, N.C4], type: 'triangle', dur: .25, vol: .07 }); },
      lose: function () { S.tone({ f: [N.G4, N.C4], type: 'triangle', dur: .6, vol: .1 }); }
    }
  });
  S.scene(true);
})();
