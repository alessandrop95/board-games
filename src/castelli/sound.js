/* ===== Castelli di sabbia: suoni (sabbia, conchiglie, onda) ===== */
(function () {
  var S = Sound, N = S.N;
  S.setup({
    tracks: ['../binari-italia/audio/m1.mp3', '../presagio/audio/m2.mp3', '../binari-italia/audio/m3.mp3'], musicVol: .14,
    credit: 'Musica: «Carefree», «Enchanted Valley» e «Fluffing a Duck» di Kevin MacLeod (incompetech.com, CC BY 3.0). Gli effetti sono sintetizzati nel browser.',
    samples: {},
    synth: {
      round: function () { S.arp([N.G5, N.C6, N.E6], { bell: true, parts: [1, 2.76, 5.4], step: .09, dur: .6, vol: .08 }); },
      sand: function () { S.hiss({ ft: 'bandpass', f: [2400, 1400], q: .8, a: .005, dur: .12, vol: .07 }); },
      click: function () { S.tone({ f: N.C6, type: 'square', dur: .03, vol: .035, lp: 2500 }); },
      ready: function () { S.tone({ f: N.A5, type: 'triangle', dur: .07, vol: .05 }); },
      mybuild: function () { S.hiss({ ft: 'bandpass', f: [1800, 900], q: .7, a: .01, dur: .3, vol: .08 }); S.tone({ f: N.E5, type: 'triangle', dur: .12, vol: .06, at: .12 }); },
      reveal: function () { S.hiss({ ft: 'highpass', f: [1200, 3200], q: .6, a: .02, dur: .35, vol: .06 }); S.arp([N.C5, N.G5, N.C6], { type: 'triangle', step: .07, dur: .3, vol: .07 }); },
      built: function () { S.tone({ f: N.C4, type: 'sine', dur: .14, vol: .12 }); S.tone({ f: N.G4, type: 'sine', dur: .14, vol: .08, at: .09 }); },
      got: function () { S.arp([N.E5, N.A5, N.Cs6, N.E6], { bell: true, parts: [1, 2.76, 5.4], step: .07, dur: .7, vol: .1 }); },
      wave: function () { S.hiss({ ft: 'lowpass', f: [500, 2600], q: .5, a: .35, dur: 1.3, vol: .12 }); S.hiss({ ft: 'lowpass', f: [2600, 400], q: .5, a: .05, dur: .9, vol: .06, at: 1 }); },
      win: function () { S.arp([N.C5, N.E5, N.G5, N.C6, N.E6, N.G6], { type: 'triangle', step: .1, dur: .55, vol: .15 }); S.arp([N.C6, N.G6, N.C7], { bell: true, at: .6, step: .08, vol: .1, dur: 1.6 }); },
      turn: function () { S.arp([N.G5, N.D6], { bell: true, parts: [1, 2.76, 5.4], step: .12, dur: 1, vol: .1 }); },
      tick: function () { S.tone({ f: N.A5, type: 'square', dur: .03, vol: .035, lp: 3000 }); },
      no: function () { S.tone({ f: [N.E4, N.C4], type: 'triangle', dur: .25, vol: .07 }); },
      lose: function () { S.tone({ f: [N.G4, N.C4], type: 'triangle', dur: .6, vol: .1 }); }
    }
  });
  S.scene(true);
})();
