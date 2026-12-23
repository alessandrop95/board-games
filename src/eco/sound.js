/* ===== Senza eco: suoni (gocce, bolle che scoppiano, eco) ===== */
(function () {
  var S = Sound, N = S.N;
  S.setup({
    tracks: ['../presagio/audio/m2.mp3', '../binari-italia/audio/m1.mp3', '../binari-italia/audio/m3.mp3'], musicVol: .1,
    credit: 'Musica: «Enchanted Valley», «Carefree» e «Fluffing a Duck» di Kevin MacLeod (incompetech.com, CC BY 3.0). Gli effetti sono sintetizzati nel browser.',
    samples: {},
    synth: {
      pick: function () { S.arp([N.C5, N.G5], { type: 'triangle', step: .08, dur: .25, vol: .14 }); },
      write: function () { S.tone({ f: [N.E5, N.A5], type: 'sine', dur: .12, vol: .16 }); },
      echo: function () { [0, .16, .32].forEach(function (d, i) { S.tone({ f: [N.A4, N.E4], type: 'triangle', dur: .2, vol: .16 / (i + 1), at: d }); }); },
      ok: function () { S.arp([N.C5, N.E5, N.G5, N.C6], { type: 'triangle', step: .08, dur: .4, vol: .15 }); },
      miss: function () { S.tone({ f: [N.G4, N.C4], type: 'triangle', dur: .45, vol: .13 }); },
      tick: function () { S.tone({ f: N.C6, type: 'sine', dur: .05, vol: .08 }); },
      no: function () { S.tone({ f: [N.E4, N.C4], type: 'triangle', dur: .25, vol: .09 }); },
      turn: function () { S.arp([N.G5, N.D6], { bell: true, parts: [1, 2.76, 5.4], step: .12, dur: 1, vol: .1 }); }
    }
  });
  S.scene(true);
})();
