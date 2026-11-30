// level-012 – Windschlucht. Geheimweg: breite Schluchten erfordern Gleiten.
// Chunk-basiert: 3 Slots à 2 Varianten. Boden bei Reihe 14. Herzaufrüstung.
MB.registerLevel({
  id: 'level-012', name: 'Windschlucht', biome: 'grassland_wood', music: 'wood',
  height: 20, start: { x: 2, y: 11 },
  goal: { x: 0, y: 13 },
  chunks: [
    // ============ SLOT 1 ============
    [
      // Slot-1-A: Weite Waldschluchten
      {
        width: 72,
        solids: [
          [0,14,8,6],[14,14,8,6],[28,14,8,6],[42,14,8,6],[56,14,8,6],[68,14,4,6],
          [8,10,6,1],[22,9,6,1],[36,10,6,1],[50,9,6,1],[64,10,4,1]
        ],
        movers: [{x:10,y:11,w:3,dx:0,dy:-3,period:2.0},{x:38,y:10,w:3,dx:3,dy:0,period:3.0}],
        items: [
          ["coin",1,13,4],["coin",9,9,4],["coin",23,8,4],["gem",25,8],
          ["coin",37,9,4],["coin",51,8,4],["coin",65,9,4]
        ],
        enemies: [["flyer",10,9,{range:4}],["flyer",24,9,{range:4}],["flyer",38,9,{range:4}],["flyer",52,9,{range:4}]],
        checkpoints: [[60,13]]
      },
      // Slot-1-B: Waldstufen mit Rückenwind
      {
        width: 72,
        solids: [
          [0,14,72,6],[6,12,4,1],[13,10,5,1],[21,8,5,1],
          [30,10,5,1],[39,12,5,1],[48,10,5,1],[57,8,6,1]
        ],
        oneways: [[6,12,4,1],[13,10,5,1],[30,10,5,1],[39,12,5,1]],
        movers: [{x:9,y:13,w:3,dx:5,dy:0,period:4.0},{x:43,y:11,w:3,dx:0,dy:3,period:3.0}],
        items: [
          ["coin",2,13,3],["coin",7,11,3],["coin",14,9,4],["coin",22,7,4],
          ["gem",24,7],["coin",31,9,4],["coin",40,11,4],["coin",49,9,4],["coin",58,7,4]
        ],
        enemies: [["walker",10,13],["hopper",18,13],["flyer",27,8,{range:4}],["walker",43,13],["flyer",52,8,{range:3}]],
        checkpoints: [[60,13]]
      }
    ],
    // ============ SLOT 2 ============
    [
      // Slot-2-A: Windige Felsbrücken
      {
        width: 76,
        solids: [
          [0,14,8,6],[68,14,8,6],
          [10,12,4,1],[18,10,4,1],[26,12,4,1],[34,9,5,1],
          [42,12,4,1],[50,10,4,1],[57,12,5,1],[63,10,5,1]
        ],
        oneways: [[10,12,4,1],[18,10,4,1],[26,12,4,1],[34,9,5,1],[42,12,4,1],[50,10,4,1],[57,12,5,1],[63,10,5,1]],
        movers: [{x:14,y:13,w:3,dx:3,dy:0,period:2.5},{x:38,y:12,w:3,dx:0,dy:-3,period:2.0}],
        spikes: [[20,13,2],[28,13,2]],
        items: [
          ["coin",2,13,5],["coin",11,11,2],["coin",19,9,2],["coin",27,11,2],
          ["coin",35,8,4],["gem",37,8],["coin",43,11,2],["coin",51,9,3],
          ["coin",58,11,3],["coin",64,9,4],["coin",69,13,5]
        ],
        enemies: [["flyer",13,10,{range:2}],["flyer",27,10,{range:2}],["hopper",43,11],["flyer",57,10,{range:3}]],
        checkpoints: [[64,13]]
      },
      // Slot-2-B: Waldkanal mit Hindernissen
      {
        width: 76,
        solids: [
          [0,14,76,6],[5,12,5,1],[14,10,5,1],[23,12,5,1],[32,9,5,1],
          [42,12,5,1],[52,10,5,1],[61,12,8,1]
        ],
        movers: [{x:9,y:13,w:3,dx:5,dy:0,period:4.0},{x:36,y:11,w:3,dx:0,dy:3,period:3.0}],
        spikes: [[18,13,2],[28,13,3],[38,13,2],[48,13,3]],
        items: [
          ["coin",2,13,3],["coin",6,11,3],["coin",15,9,4],["coin",24,11,3],
          ["gem",33,8],["coin",33,8,4],["coin",43,11,3],["coin",53,9,4],["coin",62,11,5]
        ],
        enemies: [["hopper",11,13],["flyer",20,9,{range:3}],["walker",30,13],["hopper",44,13],["flyer",55,10,{range:3}]],
        checkpoints: [[64,13]]
      }
    ],
    // ============ SLOT 3 (enthält heartup) ============
    [
      // Slot-3-A: Schlucht-Finale mit Herzaufrüstung
      {
        width: 68,
        solids: [
          [0,14,8,6],[14,14,8,6],[28,14,8,6],[42,14,8,6],[56,14,12,6],
          [8,10,6,1],[22,9,6,1],[36,10,6,1],[50,9,6,1]
        ],
        movers: [{x:10,y:11,w:3,dx:0,dy:-3,period:2.0}],
        items: [
          ["coin",1,13,4],["coin",9,9,4],["coin",23,8,4],
          ["gem",25,8],["coin",37,9,4],["heartup",52,8],["coin",57,9,4]
        ],
        enemies: [["flyer",10,9,{range:3}],["flyer",24,9,{range:3}],["flyer",38,9,{range:3}],["flyer",52,9,{range:3}]]
      },
      // Slot-3-B: Waldrand-Finale mit Herzaufrüstung
      {
        width: 68,
        solids: [
          [0,14,68,6],[6,12,5,1],[14,10,5,1],[23,8,6,1],[33,10,5,1],
          [43,12,5,1],[52,10,6,1],[60,12,5,1]
        ],
        spikes: [[10,13,2],[18,13,2],[29,13,3]],
        items: [
          ["coin",2,13,2],["coin",7,11,4],["coin",15,9,4],["coin",24,7,5],
          ["gem",26,7],["coin",34,9,4],["heartup",44,11],["coin",53,9,4],["coin",61,11,4]
        ],
        enemies: [["walker",9,13],["flyer",16,8,{range:3}],["hopper",25,13],["walker",39,13],["flyer",54,10,{range:4}]]
      }
    ]
  ]
});
