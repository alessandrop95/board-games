/* ===== Sussurri: suoni (scricchiolii, gessetto, campane lontane) ===== */
(function () {
  var S = Sound, N = S.N;
  S.setup({
    tracks: ['../presagio/audio/m2.mp3', '../binari-italia/audio/m3.mp3', '../binari-italia/audio/m1.mp3'], musicVol: .1,
    credit: 'Musica: «Enchanted Valley», «Fluffing a Duck» e «Carefree» di Kevin MacLeod (incompetech.com, CC BY 3.0). Gli effetti sono sintetizzati nel browser.',
    samples: {},
    synth: {
      letter: function () { S.hiss({ ft: 'bandpass', f: [3200, 1800], q: 3, dur: .13, vol: .1 }); S.tone({ f: N.E4, type: 'sine', dur: .5, vol: .07 }); },
      ask: function () { S.tone({ f: [N.A4, N.C5], type: 'sine', dur: .4, vol: .12 }); },
      stop: function () { S.tone({ f: [N.C5, N.G4], type: 'triangle', dur: .18, vol: .16 }); },
      wrong: function () { S.tone({ f: [N.D4, N.C4], type: 'triangle', dur: .6, vol: .13 }); },
      found: function () { S.arp([N.A4, N.C5, N.E5, N.A5], { bell: true, parts: [1, 2.76], step: .1, dur: 1.200, vol: .11 }); },
      word: function () { S.arp([N.E4, N.B4], { bell: true, parts: [1, 2.4, 3.8], step: .5, dur: 2, vol: .08 }); },
      tick: function () { S.tone({ f: N.C6, type: 'sine', dur: .05, vol: .07 }); },
      no: function () { S.tone({ f: [N.E4, N.C4], type: 'triangle', dur: .25, vol: .09 }); },
      turn: function () { S.arp([N.G5, N.D6], { bell: true, parts: [1, 2.76, 5.4], step: .12, dur: 1, vol: .1 }); }
    }
  });
  S.scene(true);
})();
