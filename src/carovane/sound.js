/* ===== Carovane: suoni (zoccoli nella sabbia, vento, campanelli della carovana) ===== */
(function () {
  var S = Sound, N = S.N;
  S.setup({
    tracks: ['../binari-italia/audio/m1.mp3', '../presagio/audio/m2.mp3', '../binari-italia/audio/m3.mp3'], musicVol: .14,
    credit: 'Musica: «Carefree», «Enchanted Valley» e «Fluffing a Duck» di Kevin MacLeod (incompetech.com, CC BY 3.0). Gli effetti sono sintetizzati nel browser.',
    samples: {},
    synth: {
      step: function () { for (var i = 0; i < 3; i++) S.hiss({ ft: 'bandpass', f: [700, 400], q: 1.2, a: .005, dur: .07, vol: .09, at: i * .11 }); },
      storm: function () { S.hiss({ ft: 'bandpass', f: [400, 1600], q: .5, a: .15, dur: .8, vol: .09 }); },
      bet: function () { S.arp([N.A5, N.E6], { bell: true, parts: [1, 2.76, 5.4], step: .06, dur: .4, vol: .07 }); },
      click: function () { S.tone({ f: N.C6, type: 'square', dur: .03, vol: .035, lp: 2500 }); },
      race: function () { S.arp([N.D5, N.F5, N.A5, N.D6], { type: 'triangle', step: .09, dur: .3, vol: .08 }); },
      arrive: function () { S.arp([N.A4, N.D5, N.F5], { bell: true, parts: [1, 2.76, 5.4], step: .1, dur: .8, vol: .09 }); },
      got: function () { S.arp([N.D5, N.F5, N.A5, N.D6, N.F6], { bell: true, parts: [1, 2.76, 5.4], step: .07, dur: .8, vol: .1 }); },
      turn: function () { S.arp([N.G5, N.D6], { bell: true, parts: [1, 2.76, 5.4], step: .12, dur: 1, vol: .1 }); },
      win: function () { S.arp([N.C5, N.E5, N.G5, N.C6, N.E6, N.G6], { type: 'triangle', step: .1, dur: .55, vol: .15 }); S.arp([N.C6, N.G6, N.C7], { bell: true, at: .6, step: .08, vol: .1, dur: 1.6 }); },
      no: function () { S.tone({ f: [N.E4, N.C4], type: 'triangle', dur: .25, vol: .07 }); },
      lose: function () { S.tone({ f: [N.G4, N.C4], type: 'triangle', dur: .6, vol: .1 }); }
    }
  });
  S.scene(true);
})();
