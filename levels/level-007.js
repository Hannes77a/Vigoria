// level-007 – Flatters Klippe. Ende der Ostroute: Begleiter Flatter
// Chunk-basiert: 3 Slots à 2 Varianten. Steilküste, Boden bei Reihe 14.
MB.registerLevel({
  id: 'level-007', name: 'Flatters Klippe', biome: 'grassland_dry', music: 'dry',
  height: 20, start: { x: 2, y: 11 },
  goal: { x: 0, y: 13 },
  chunks: [
    // ============ SLOT 1 ============
    [
      // Slot-1-A: Klippensprünge mit Aufwärtsplattformen
      {
        width: 72,
        solids: [
          [0,14,72,6],[8,11,5,1],[17,9,5,1],[27,11,4,1],
          [36,8,5,1],[46,11,5,1],[56,9,5,1],
          [20,5,5,1],[31,4,5,1],[43,5,6,1]
        ],
        oneways: [[8,11,5,1],[17,9,5,1],[20,5,5,1],[31,4,5,1],[43,5,6,1]],
        movers: [{x:30,y:11,w:3,dx:5,dy:0,period:4.0},{x:50,y:9,w:3,dx:0,dy:3,period:3.2}],
        spikes: [[22,13,2],[33,13,2]],
        items: [
          ["coin",2,13,5],["coin",9,10,4],["coin",18,8,4],["coin",28,10,3],
          ["coin",21,4,4],["gem",32,3],["coin",37,7,4],["coin",47,10,4],
          ["coin",57,8,4],["heart",44,4]
        ],
        enemies: [["walker",13,13],["hopper",24,13],["flyer",39,8,{range:4}],["walker",53,13]],
        checkpoints: [[64,13]]
      },
      // Slot-1-B: Steiler Abstieg
      {
        width: 72,
        solids: [
          [0,14,72,6],[3,13,5,1],[10,12,5,1],[17,11,5,1],[24,10,5,1],
          [31,9,5,1],[38,10,5,1],[46,11,5,1],[54,12,5,1],[61,13,7,1]
        ],
        spikes: [[8,13,2],[14,13,2],[21,13,2],[28,13,2]],
        items: [
          ["coin",1,13,2],["coin",4,12,3],["coin",11,11,4],["coin",18,10,4],
          ["coin",25,9,4],["gem",29,8],["coin",32,9,4],["coin",39,10,4],
          ["coin",47,11,4],["coin",55,12,4],["coin",62,12,5]
        ],
        enemies: [["walker",16,13],["hopper",22,13],["flyer",35,10,{range:3}],["walker",50,13],["hopper",62,13]],
        checkpoints: [[64,13]]
      }
    ],
    // ============ SLOT 2 ============
    [
      // Slot-2-A: Meereswind-Brücken
      {
        width: 76,
        solids: [
          [0,14,8,6],[68,14,8,6],
          [10,12,4,1],[18,10,5,1],[26,12,4,1],[34,9,5,1],
          [42,12,4,1],[50,10,4,1],[57,12,5,1],[63,10,5,1]
        ],
        oneways: [[10,12,4,1],[18,10,5,1],[26,12,4,1],[34,9,5,1],[42,12,4,1],[50,10,4,1],[57,12,5,1],[63,10,5,1]],
        movers: [{x:14,y:13,w:3,dx:4,dy:0,period:2.5},{x:38,y:12,w:3,dx:0,dy:-3,period:2.0}],
        items: [
          ["coin",2,13,5],["coin",11,11,2],["coin",19,9,3],["coin",27,11,2],
          ["coin",35,8,4],["gem",37,8],["coin",43,11,2],["coin",51,9,3],
          ["coin",58,11,3],["coin",64,9,4],["coin",69,13,5]
        ],
        enemies: [["flyer",13,10,{range:2}],["flyer",27,10,{range:2}],["hopper",43,11],["walker",58,13],["flyer",65,9,{range:2}]],
        checkpoints: [[66,13]]
      },
      // Slot-2-B: Klippenpfad mit Stacheln
      {
        width: 76,
        solids: [
          [0,14,76,6],[6,11,5,1],[15,9,5,1],[25,11,5,1],
          [35,8,6,1],[46,11,5,1],[56,9,5,1],[66,11,6,1]
        ],
        spikes: [[11,13,3],[21,13,2],[30,13,3],[41,13,2],[51,13,3]],
        items: [
          ["coin",2,13,4],["coin",7,10,4],["coin",16,8,4],["coin",26,10,4],
          ["gem",36,7],["coin",36,7,5],["coin",47,10,4],["coin",57,8,4],["coin",67,10,4]
        ],
        enemies: [["hopper",13,13],["flyer",22,8,{range:3}],["walker",32,13],["hopper",48,13],["flyer",59,9,{range:4}]],
        checkpoints: [[66,13]]
      }
    ],
    // ============ SLOT 3 (enthält c_flatter) ============
    [
      // Slot-3-A: Flatters Versteck
      {
        width: 68,
        solids: [
          [0,14,68,6],[5,12,4,1],[13,10,5,1],[22,8,5,1],
          [32,10,5,1],[42,12,5,1],[51,10,6,1],[60,12,5,1]
        ],
        movers: [{x:17,y:11,w:3,dx:0,dy:3,period:3.0},{x:36,y:10,w:3,dx:5,dy:0,period:4.0}],
        items: [
          ["coin",2,13,3],["coin",6,11,4],["coin",14,9,4],["coin",23,7,4],
          ["gem",25,7],["heart",27,7],["coin",33,9,4],["coin",43,11,4],
          ["c_flatter",53,9],["coin",61,11,3]
        ],
        enemies: [["walker",9,13],["flyer",18,8,{range:4}],["hopper",28,13],["walker",46,13]]
      },
      // Slot-3-B: Küsten-Finale
      {
        width: 68,
        solids: [
          [0,14,68,6],[6,12,5,1],[14,10,5,1],[23,8,6,1],[33,10,5,1],
          [43,12,5,1],[51,10,6,1],[61,12,5,1]
        ],
        spikes: [[10,13,2],[19,13,3],[29,13,2]],
        items: [
          ["coin",2,13,2],["coin",7,11,4],["coin",15,9,4],["coin",24,7,5],
          ["gem",27,7],["coin",34,9,4],["heart",36,9],["coin",44,11,4],
          ["c_flatter",52,9],["coin",62,11,4]
        ],
        enemies: [["walker",9,13],["flyer",16,8,{range:3}],["hopper",25,13],["walker",39,13],["flyer",54,10,{range:3}]]
      }
    ]
  ]
});
