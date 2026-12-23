/* ===== Tombola: suoni (numeri di legno nel panariello, campanelle) ===== */
(function () {
  var S = Sound, N = S.N;
  function knock(at, f) { S.tone({ f: [f || 420, 180], type: 'triangle', dur: .06, vol: .16, at: at || 0 }); S.hiss({ ft: 'bandpass', f: [1900, 900], q: 2, dur: .04, vol: .09, at: at || 0 }); }
  S.setup({
    tracks: ['../binari-italia/audio/m1.mp3', '../presagio/audio/m2.mp3', '../binari-italia/audio/m3.mp3'], musicVol: .1,
    credit: 'Musica: «Carefree», «Enchanted Valley» e «Fluffing a Duck» di Kevin MacLeod (incompetech.com, CC BY 3.0). Gli effetti sono sintetizzati nel browser.',
    samples: {},
    synth: {
      num: function () { for (var i = 0; i < 6; i++) knock(i * .055, 320 + Math.random() * 260); S.tone({ f: N.G4, type: 'sine', dur: .25, vol: .16, at: .38 }); knock(.38, 520); },
      mark: function () { knock(0, 620); },
      prize: function () { S.arp([N.G5, N.C6, N.E6, N.G6], { bell: true, parts: [1, 2.76, 5.4], step: .09, dur: .9, vol: .1 }); },
      mine: function () { S.arp([N.C5, N.E5, N.G5, N.C6, N.E6], { type: 'triangle', step: .08, dur: .45, vol: .15 }); S.arp([N.C6, N.G6], { bell: true, at: .4, step: .1, vol: .1, dur: 1.2 }); },
      tick: function () { knock(0, 700); },
      no: function () { S.tone({ f: [N.E4, N.C4], type: 'triangle', dur: .25, vol: .09 }); },
      turn: function () { S.arp([N.G5, N.D6], { bell: true, parts: [1, 2.76, 5.4], step: .12, dur: 1, vol: .1 }); }
    }
  });
  S.scene(true);
})();
