/* ===== Costellazioni: suoni (campanelle celesti, risucchio del buco nero) ===== */
(function () {
  var S = Sound, N = S.N;
  S.setup({
    tracks: ['../presagio/audio/m2.mp3', '../binari-italia/audio/m1.mp3', '../binari-italia/audio/m3.mp3'], musicVol: .1,
    credit: 'Musica: «Enchanted Valley», «Carefree» e «Fluffing a Duck» di Kevin MacLeod (incompetech.com, CC BY 3.0). Gli effetti sono sintetizzati nel browser.',
    samples: {},
    synth: {
      mark: function () { S.tone({ f: N.E5, type: 'sine', dur: .1, vol: .13 }); },
      clue: function () { S.arp([N.E5, N.B5], { bell: true, parts: [1, 2.76], step: .12, dur: .9, vol: .1 }); },
      star: function () { S.arp([N.G5, N.C6, N.E6], { bell: true, parts: [1, 2.76, 5.4], step: .08, dur: 1, vol: .1 }); },
      empty: function () { S.tone({ f: [N.C5, N.G4], type: 'sine', dur: .4, vol: .13 }); },
      rival: function () { S.tone({ f: [N.E4, N.C4], type: 'triangle', dur: .45, vol: .14 }); },
      hole: function () { S.tone({ f: [320, 40], type: 'sawtooth', dur: 1.300, vol: .13 }); S.hiss({ ft: 'lowpass', f: [2400, 120], q: 1, dur: 1.300, vol: .13 }); },
      tick: function () { S.tone({ f: N.C6, type: 'sine', dur: .05, vol: .08 }); },
      no: function () { S.tone({ f: [N.E4, N.C4], type: 'triangle', dur: .25, vol: .09 }); },
      turn: function () { S.arp([N.G5, N.D6], { bell: true, parts: [1, 2.76, 5.4], step: .12, dur: 1, vol: .1 }); }
    }
  });
  S.scene(true);
})();
