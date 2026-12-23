/* ===== Giradischi: suoni (puntina, fruscio, gettone) =====
   Niente musica di sottofondo: qui la musica la mette il DJ. */
(function () {
  var S = Sound, N = S.N;
  S.setup({
    tracks: [], musicVol: 0, credit: 'Gli effetti sono sintetizzati nel browser. Le canzoni le apre il DJ con la sua app di musica: il gioco contiene solo titolo, artista e anno.', samples: {},
    synth: {
      needle: function () { S.hiss({ ft: 'highpass', f: [3000, 5200], q: 1, dur: .5, vol: .05 }); S.tone({ f: [140, 70], type: 'sine', dur: .12, vol: .2 }); },
      put: function () { S.tone({ f: [260, 160], type: 'triangle', dur: .1, vol: .2 }); S.hiss({ ft: 'bandpass', f: [1200, 700], q: 1.5, dur: .07, vol: .08 }); },
      token: function () { S.arp([N.B5, N.E6], { type: 'square', step: .07, dur: .16, vol: .05 }); },
      ok: function () { S.arp([N.C5, N.E5, N.G5, N.B5, N.C6], { type: 'triangle', step: .07, dur: .35, vol: .14 }); },
      steal: function () { S.arp([N.E5, N.C5, N.G5], { type: 'triangle', step: .1, dur: .3, vol: .14 }); },
      miss: function () { S.hiss({ ft: 'bandpass', f: [900, 2600], q: 4, dur: .28, vol: .14 }); S.tone({ f: [N.G4, N.C4], type: 'triangle', dur: .4, vol: .12 }); },
      tick: function () { S.tone({ f: N.C6, type: 'sine', dur: .05, vol: .08 }); },
      no: function () { S.tone({ f: [N.E4, N.C4], type: 'triangle', dur: .25, vol: .09 }); },
      turn: function () { S.arp([N.G5, N.D6], { bell: true, parts: [1, 2.76, 5.4], step: .12, dur: 1, vol: .1 }); }
    }
  });
})();
