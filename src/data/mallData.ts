export interface Shop {
  id: string;
  name: string;
  category: string;
  floor: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Node {
  id: string;
  x: number;
  y: number;
  floor: string;
  type: 'path' | 'shop' | 'elevator' | 'stairs';
}

export interface Edge {
  from: string;
  to: string;
  weight: number;
}

export interface Road {
  id: string;
  floor: string;
  points: { x: number; y: number }[];
  width: number;
}

export const MALL_DATA = {
  floors: ['B1', 'F1', 'F2'],
  roads: [
    // B1 Roads
    { id: 'r_b1_1', floor: 'B1', points: [{ x: 50, y: 450 }, { x: 750, y: 450 }], width: 40 },
    { id: 'r_b1_2', floor: 'B1', points: [{ x: 500, y: 450 }, { x: 500, y: 50 }], width: 40 },
    // F1 Roads
    { id: 'r1', floor: 'F1', points: [{ x: 50, y: 250 }, { x: 750, y: 250 }], width: 40 },
    { id: 'r2', floor: 'F1', points: [{ x: 250, y: 50 }, { x: 250, y: 550 }], width: 40 },
    { id: 'r3', floor: 'F1', points: [{ x: 500, y: 250 }, { x: 500, y: 50 }], width: 40 },
    // F2 Roads
    { id: 'r4', floor: 'F2', points: [{ x: 50, y: 250 }, { x: 750, y: 250 }], width: 40 },
    { id: 'r5', floor: 'F2', points: [{ x: 500, y: 250 }, { x: 500, y: 50 }], width: 40 },
  ] as Road[],
  shops: [
    // F1
    { id: 's1', name: '星巴克', category: '餐饮', floor: 'F1', x: 50, y: 50, width: 180, height: 180 },
    { id: 's2', name: '苹果零售店', category: '科技', floor: 'F1', x: 270, y: 50, width: 210, height: 180 },
    { id: 's3', name: '飒拉', category: '时尚', floor: 'F1', x: 50, y: 270, width: 180, height: 230 },
    { id: 's4', name: '耐克', category: '运动', floor: 'F1', x: 270, y: 270, width: 210, height: 230 },
    // F2
    { id: 's5', name: '电影院', category: '娱乐', floor: 'F2', x: 50, y: 50, width: 430, height: 180 },
    { id: 's6', name: '美食广场', category: '餐饮', floor: 'F2', x: 520, y: 50, width: 230, height: 450 },
    { id: 's8', name: '健身房', category: '运动', floor: 'F2', x: 50, y: 270, width: 430, height: 230 },
    // B1
    { id: 's7', name: '超市', category: '百货', floor: 'B1', x: 50, y: 50, width: 430, height: 380 },
    { id: 's9', name: '停车场入口', category: '服务', floor: 'B1', x: 520, y: 50, width: 230, height: 380 },
  ] as Shop[],
  nodes: [
    // B1 Nodes (on roads)
    { id: 'n_b1_1', x: 100, y: 450, floor: 'B1', type: 'path' },
    { id: 'n_b1_2', x: 500, y: 450, floor: 'B1', type: 'path' },
    { id: 'n_b1_3', x: 700, y: 450, floor: 'B1', type: 'path' },
    { id: 'n_elev_b1', x: 500, y: 250, floor: 'B1', type: 'elevator' },
    // F1 Nodes (on roads)
    { id: 'n1', x: 250, y: 250, floor: 'F1', type: 'path' },
    { id: 'n2', x: 250, y: 150, floor: 'F1', type: 'path' },
    { id: 'n3', x: 250, y: 350, floor: 'F1', type: 'path' },
    { id: 'n4', x: 150, y: 250, floor: 'F1', type: 'path' },
    { id: 'n5', x: 350, y: 250, floor: 'F1', type: 'path' },
    { id: 'n_elev_f1', x: 500, y: 250, floor: 'F1', type: 'elevator' },
    { id: 'n_f1_6', x: 500, y: 150, floor: 'F1', type: 'path' },
    // F2 Nodes (on roads)
    { id: 'n6', x: 250, y: 250, floor: 'F2', type: 'path' },
    { id: 'n7', x: 400, y: 250, floor: 'F2', type: 'path' },
    { id: 'n_elev_f2', x: 500, y: 250, floor: 'F2', type: 'elevator' },
  ] as Node[],
  edges: [
    // B1 Edges
    { from: 'n_b1_1', to: 'n_b1_2', weight: 400 },
    { from: 'n_b1_2', to: 'n_b1_3', weight: 200 },
    { from: 'n_b1_2', to: 'n_elev_b1', weight: 200 },
    // F1 Edges
    { from: 'n1', to: 'n2', weight: 100 },
    { from: 'n1', to: 'n3', weight: 100 },
    { from: 'n1', to: 'n4', weight: 100 },
    { from: 'n1', to: 'n5', weight: 100 },
    { from: 'n5', to: 'n_elev_f1', weight: 150 },
    { from: 'n_elev_f1', to: 'n_f1_6', weight: 100 },
    // F2 Edges
    { from: 'n6', to: 'n7', weight: 150 },
    { from: 'n7', to: 'n_elev_f2', weight: 100 },
    // Floor transitions
    { from: 'n_elev_b1', to: 'n_elev_f1', weight: 10 },
    { from: 'n_elev_f1', to: 'n_elev_f2', weight: 10 },
  ] as Edge[],
  beacons: [
    { id: 'b1', name: '蓝牙信标-01', floor: 'F1', x: 150, y: 250, status: 'online', battery: 85, lastSeen: '2分钟前' },
    { id: 'b2', name: '蓝牙信标-02', floor: 'F1', x: 450, y: 250, status: 'online', battery: 92, lastSeen: '1分钟前' },
    { id: 'b3', name: '蓝牙信标-03', floor: 'F1', x: 250, y: 150, status: 'offline', battery: 12, lastSeen: '2小时前' },
    { id: 'b4', name: '蓝牙信标-04', floor: 'F1', x: 250, y: 450, status: 'online', battery: 78, lastSeen: '5分钟前' },
    { id: 'b5', name: '蓝牙信标-05', floor: 'F2', x: 200, y: 250, status: 'online', battery: 95, lastSeen: '刚刚' },
    { id: 'b6', name: '蓝牙信标-06', floor: 'F2', x: 500, y: 250, status: 'warning', battery: 25, lastSeen: '10分钟前' },
    { id: 'b7', name: '蓝牙信标-07', floor: 'B1', x: 100, y: 450, status: 'online', battery: 88, lastSeen: '3分钟前' },
    { id: 'b8', name: '蓝牙信标-08', floor: 'B1', x: 500, y: 450, status: 'online', battery: 91, lastSeen: '1分钟前' },
    { id: 'b9', name: '蓝牙信标-09', floor: 'B1', x: 500, y: 250, status: 'online', battery: 76, lastSeen: '刚刚' },
  ] as const
};

export type BeaconStatus = 'online' | 'offline' | 'warning';

export interface Beacon {
  id: string;
  name: string;
  floor: string;
  x: number;
  y: number;
  status: BeaconStatus;
  battery: number;
  lastSeen: string;
}
