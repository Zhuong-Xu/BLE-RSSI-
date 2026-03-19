import React, { useState, useMemo } from 'react';
import { MALL_DATA, Shop, Node } from '../data/mallData';
import { findPath } from '../utils/navigation';
import { MapPin, Navigation, Layers, Search, ArrowUp, ArrowLeft, ArrowRight, CheckCircle, ChevronRight, Info, PlayCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function UserView() {
  const [currentFloor, setCurrentFloor] = useState('F1');
  const [userPositions, setUserPositions] = useState<Record<string, { x: number, y: number }>>({
    'B1': { x: 100, y: 450 },
    'F1': { x: 250, y: 250 },
    'F2': { x: 100, y: 250 },
  });
  const [destination, setDestination] = useState<Shop | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = useMemo(() => {
    const cats = new Set(MALL_DATA.shops.map(s => s.category));
    return Array.from(cats);
  }, []);

  const userPos = useMemo(() => ({
    ...userPositions[currentFloor],
    floor: currentFloor
  }), [userPositions, currentFloor]);

  const filteredShops = useMemo(() => {
    let shops = MALL_DATA.shops;
    
    if (selectedCategory) {
      shops = shops.filter(s => s.category === selectedCategory);
    }
    
    if (searchQuery) {
      shops = shops.filter(s => 
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    return shops;
  }, [searchQuery, selectedCategory]);

  const path = useMemo(() => {
    if (!destination) return [];
    
    // Optimization: If on the same floor and very close to the shop, go direct
    if (userPos.floor === destination.floor) {
      const destCenterX = destination.x + destination.width / 2;
      const destCenterY = destination.y + destination.height / 2;
      const distToCenter = Math.hypot(userPos.x - destCenterX, userPos.y - destCenterY);
      
      // If within 150 units, allow direct line (or if user is inside shop bounds)
      const isInside = userPos.x >= destination.x && userPos.x <= destination.x + destination.width &&
                       userPos.y >= destination.y && userPos.y <= destination.y + destination.height;
      
      if (isInside || distToCenter < 100) {
        return ['direct']; // Special flag for direct path
      }
    }

    // Find closest node to user on user's floor
    const userFloorNodes = MALL_DATA.nodes.filter(n => n.floor === userPos.floor);
    if (userFloorNodes.length === 0) return [];

    const startNode = userFloorNodes.reduce((prev, curr) => {
      const distPrev = Math.hypot(prev.x - userPos.x, prev.y - userPos.y);
      const distCurr = Math.hypot(curr.x - userPos.x, curr.y - userPos.y);
      return distCurr < distPrev ? curr : prev;
    }, userFloorNodes[0]);

    // Find closest node to destination on destination's floor
    const destFloorNodes = MALL_DATA.nodes.filter(n => n.floor === destination.floor);
    if (destFloorNodes.length === 0) return [];

    const endNode = destFloorNodes.reduce((prev, curr) => {
      const distPrev = Math.hypot(prev.x - (destination.x + destination.width/2), prev.y - (destination.y + destination.height/2));
      const distCurr = Math.hypot(curr.x - (destination.x + destination.width/2), curr.y - (destination.y + destination.height/2));
      return distCurr < distPrev ? curr : prev;
    }, destFloorNodes[0]);

    return findPath(startNode.id, endNode.id);
  }, [userPos, destination]);

  const pathPoints = useMemo(() => {
    if (path.length === 0) return [];
    
    if (path[0] === 'direct' && destination) {
      return [
        { id: 'user', x: userPos.x, y: userPos.y, floor: currentFloor, type: 'path' },
        { id: 'dest', x: destination.x + destination.width / 2, y: destination.y + destination.height / 2, floor: currentFloor, type: 'path' }
      ] as Node[];
    }

    const nodes = path
      .map(id => MALL_DATA.nodes.find(n => n.id === id))
      .filter(n => n && n.floor === currentFloor) as Node[];
    
    if (nodes.length === 0) return [];

    const result = [...nodes];

    // If we are on the user's floor, prepend the user's exact position
    if (currentFloor === userPos.floor && path[0] === nodes[0]?.id) {
      result.unshift({ id: 'user', x: userPos.x, y: userPos.y, floor: currentFloor, type: 'path' });
    }

    // If we are on the destination's floor, append the destination's center
    if (destination && currentFloor === destination.floor && path[path.length - 1] === nodes[nodes.length - 1]?.id) {
      result.push({ 
        id: 'dest', 
        x: destination.x + destination.width / 2, 
        y: destination.y + destination.height / 2, 
        floor: currentFloor, 
        type: 'path' 
      });
    }

    return result;
  }, [path, currentFloor, userPos, destination]);

  const guidance = useMemo(() => {
    if (!destination || path.length === 0) return [];

    const steps = [];
    
    // Case 1: Direct path (already on same floor and close)
    if (path[0] === 'direct') {
      steps.push({
        icon: <PlayCircle className="w-5 h-5 text-emerald-500" />,
        text: `您已在 ${destination.name} 附近，请直接前往`,
        dist: Math.round(Math.hypot(userPos.x - (destination.x + destination.width/2), userPos.y - (destination.y + destination.height/2))),
        type: 'walk'
      });
      steps.push({
        icon: <CheckCircle className="w-5 h-5 text-emerald-600" />,
        text: `到达目的地：${destination.name}`,
        dist: 0,
        type: 'arrival'
      });
      return steps;
    }

    // Case 2: Multi-node path
    const fullPathNodes = path.map(id => MALL_DATA.nodes.find(n => n.id === id)).filter(Boolean) as Node[];
    
    // Add user start and destination end to the sequence for guidance calculation
    const sequence: (Node | { x: number, y: number, floor: string, type: string, id: string })[] = [...fullPathNodes];
    
    // Prepend user position if path starts on user's floor
    if (fullPathNodes[0]?.floor === userPos.floor) {
      sequence.unshift({ id: 'user', x: userPos.x, y: userPos.y, floor: userPos.floor, type: 'path' });
    }
    
    // Append destination if path ends on destination's floor
    if (fullPathNodes[fullPathNodes.length - 1]?.floor === destination.floor) {
      sequence.push({ 
        id: 'dest', 
        x: destination.x + destination.width / 2, 
        y: destination.y + destination.height / 2, 
        floor: destination.floor, 
        type: 'path' 
      });
    }

    for (let i = 0; i < sequence.length - 1; i++) {
      const p1 = sequence[i];
      const p2 = sequence[i+1];

      // Check for floor change
      if (p1.floor !== p2.floor) {
        steps.push({
          icon: <Layers className="w-5 h-5 text-blue-500" />,
          text: `乘坐电梯/扶梯前往 ${p2.floor} 层`,
          dist: 0,
          type: 'floor_change',
          targetFloor: p2.floor
        });
        continue;
      }

      // Only show walk instructions for the current visible floor
      if (p1.floor !== currentFloor) continue;

      const dist = Math.round(Math.hypot(p1.x - p2.x, p1.y - p2.y));
      
      if (steps.filter(s => s.type === 'walk').length === 0) {
        steps.push({
          icon: <PlayCircle className="w-5 h-5 text-emerald-500" />,
          text: `从当前位置出发，直行约 ${dist} 米`,
          dist,
          type: 'walk'
        });
      } else {
        // Calculate angle change for turn guidance if we have a previous point on the same floor
        const prevOnFloor = sequence.slice(0, i).reverse().find(p => p.floor === currentFloor);
        
        if (prevOnFloor) {
          const angle1 = Math.atan2(p1.y - prevOnFloor.y, p1.x - prevOnFloor.x);
          const angle2 = Math.atan2(p2.y - p1.y, p2.x - p1.x);
          let diff = angle2 - angle1;
          while (diff > Math.PI) diff -= 2 * Math.PI;
          while (diff < -Math.PI) diff += 2 * Math.PI;

          if (Math.abs(diff) < 0.2) {
            steps.push({
              icon: <ArrowUp className="w-5 h-5 text-emerald-500" />,
              text: `继续直行约 ${dist} 米`,
              dist,
              type: 'walk'
            });
          } else if (diff > 0) {
            steps.push({
              icon: <ArrowRight className="w-5 h-5 text-amber-500" />,
              text: `右转，直行约 ${dist} 米`,
              dist,
              type: 'walk'
            });
          } else {
            steps.push({
              icon: <ArrowLeft className="w-5 h-5 text-amber-500" />,
              text: `左转，直行约 ${dist} 米`,
              dist,
              type: 'walk'
            });
          }
        } else {
          steps.push({
            icon: <ArrowUp className="w-5 h-5 text-emerald-500" />,
            text: `直行约 ${dist} 米`,
            dist,
            type: 'walk'
          });
        }
      }
    }

    if (currentFloor === destination.floor) {
      steps.push({
        icon: <CheckCircle className="w-5 h-5 text-emerald-600" />,
        text: `到达目的地：${destination.name}`,
        dist: 0,
        type: 'arrival'
      });
    }

    return steps;
  }, [path, currentFloor, userPos, destination]);

  const totalDistance = useMemo(() => {
    if (!destination || path.length === 0) return 0;
    if (path[0] === 'direct') {
      return Math.round(Math.hypot(userPos.x - (destination.x + destination.width/2), userPos.y - (destination.y + destination.height/2)));
    }
    
    const fullPathNodes = path.map(id => MALL_DATA.nodes.find(n => n.id === id)).filter(Boolean) as Node[];
    let dist = 0;
    
    // User to first node
    if (fullPathNodes[0]?.floor === userPos.floor) {
      dist += Math.hypot(userPos.x - fullPathNodes[0].x, userPos.y - fullPathNodes[0].y);
    }
    
    // Between nodes
    for (let i = 0; i < fullPathNodes.length - 1; i++) {
      dist += Math.hypot(fullPathNodes[i].x - fullPathNodes[i+1].x, fullPathNodes[i].y - fullPathNodes[i+1].y);
    }
    
    // Last node to destination
    if (fullPathNodes[fullPathNodes.length - 1]?.floor === destination.floor) {
      dist += Math.hypot(fullPathNodes[fullPathNodes.length - 1].x - (destination.x + destination.width/2), fullPathNodes[fullPathNodes.length - 1].y - (destination.y + destination.height/2));
    }
    
    return Math.round(dist);
  }, [path, userPos, destination]);

  const totalTime = Math.ceil(totalDistance / 60);

  return (
    <div className="flex h-screen bg-neutral-100 overflow-hidden">
      {/* Sidebar */}
      <div className="w-80 bg-white border-r border-neutral-200 flex flex-col shadow-xl z-10">
        <div className="p-6 border-bottom border-neutral-100">
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 flex items-center gap-2">
            <Navigation className="w-6 h-6 text-emerald-600" />
            商场导航
          </h2>
          <p className="text-sm text-neutral-500 mt-1 italic">室内导航系统</p>
        </div>

        <div className="p-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="搜索店铺或类别..."
              className="w-full pl-10 pr-4 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (e.target.value) setSelectedCategory(null);
              }}
            />
          </div>

          {!destination && (
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-3 py-1 rounded-full text-[10px] font-bold whitespace-nowrap transition-all ${
                  !selectedCategory 
                  ? 'bg-emerald-600 text-white shadow-sm' 
                  : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200'
                }`}
              >
                全部
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setSearchQuery('');
                  }}
                  className={`px-3 py-1 rounded-full text-[10px] font-bold whitespace-nowrap transition-all ${
                    selectedCategory === cat 
                    ? 'bg-emerald-600 text-white shadow-sm' 
                    : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <AnimatePresence mode="wait">
            {destination ? (
              <motion.div
                key="guidance"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between px-2">
                  <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">路线指引</h3>
                  <button 
                    onClick={() => setDestination(null)}
                    className="text-[10px] font-bold text-emerald-600 hover:text-emerald-700 underline"
                  >
                    取消导航
                  </button>
                </div>
                
                <div className="bg-emerald-50/50 rounded-2xl border border-emerald-100 p-4 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-emerald-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                        <Navigation className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-neutral-900">{destination.name}</div>
                        <div className="text-[10px] text-neutral-500">{destination.floor}层 · {destination.category}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-emerald-600">
                        {totalDistance}m
                      </div>
                      <div className="text-[10px] text-neutral-400">
                        约 {totalTime} 分钟
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 relative">
                    {/* Vertical line for steps */}
                    <div className="absolute left-[10px] top-2 bottom-2 w-0.5 bg-emerald-100" />
                    
                    {guidance.map((step, idx) => (
                      <div key={idx} className="flex gap-3 relative z-10 group">
                        <div className={`w-5 h-5 bg-white rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                          step.type === 'floor_change' ? 'border-blue-200 bg-blue-50' : 'border-emerald-100'
                        }`}>
                          {step.icon}
                        </div>
                        <div className="flex-1">
                          <div className={`text-xs font-medium leading-tight ${
                            step.type === 'floor_change' ? 'text-blue-700' : 'text-neutral-800'
                          }`}>
                            {step.text}
                          </div>
                          {step.dist > 0 && (
                            <div className="text-[10px] text-neutral-400 mt-0.5">{step.dist} 米</div>
                          )}
                          {step.type === 'floor_change' && (
                            <button
                              onClick={() => setCurrentFloor(step.targetFloor)}
                              className="mt-2 px-3 py-1 bg-blue-600 text-white text-[10px] font-bold rounded-lg hover:bg-blue-700 transition-all shadow-sm flex items-center gap-1"
                            >
                              <Layers className="w-3 h-3" />
                              切换到 {step.targetFloor} 层地图
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {path[0] === 'direct' && (
                  <div className="bg-blue-50 border border-blue-100 p-3 rounded-xl flex items-start gap-2">
                    <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                    <p className="text-[10px] text-blue-700 leading-relaxed">
                      您当前距离目的地非常近，已为您开启直线距离引导模式。
                    </p>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-2"
              >
                <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider px-2 mb-2">
                  {searchQuery ? `搜索结果 (${filteredShops.length})` : 
                   selectedCategory ? `${selectedCategory} 类店铺 (${filteredShops.length})` :
                   `${currentFloor} 层店铺`}
                </h3>
                {filteredShops
                  .filter(shop => searchQuery || selectedCategory || shop.floor === currentFloor)
                  .map(shop => (
                  <button
                    key={shop.id}
                    onClick={() => {
                      setDestination(shop);
                      setSearchQuery('');
                      setSelectedCategory(null);
                    }}
                    className={`w-full text-left p-3 rounded-xl transition-all flex items-center gap-3 ${
                      destination?.id === shop.id 
                      ? 'bg-emerald-50 border-emerald-200 border text-emerald-900 shadow-sm' 
                      : 'hover:bg-neutral-50 border border-transparent text-neutral-700'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      destination?.id === shop.id ? 'bg-emerald-100' : 'bg-neutral-100'
                    }`}>
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">{shop.name}</div>
                      <div className="text-xs opacity-60">{shop.category} · {shop.floor}层</div>
                    </div>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="p-4 border-t border-neutral-100 bg-neutral-50/50">
          <div className="flex gap-2">
            {MALL_DATA.floors.map(floor => (
              <button
                key={floor}
                onClick={() => setCurrentFloor(floor)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                  currentFloor === floor 
                  ? 'bg-neutral-900 text-white shadow-lg' 
                  : 'bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                {floor}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Map Area */}
      <div className="flex-1 relative bg-neutral-200 overflow-hidden flex items-center justify-center p-8">
        <div className="absolute top-6 left-6 z-20 flex flex-col gap-2">
          <div className="bg-white/80 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 shadow-lg flex items-center gap-2 text-sm font-medium text-neutral-800">
            <Layers className="w-4 h-4 text-emerald-600" />
            {currentFloor} 层
          </div>
          {destination && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`px-4 py-2 rounded-full border shadow-lg flex items-center gap-2 text-xs font-bold ${
                path[0] === 'direct' 
                ? 'bg-blue-500/90 text-white border-blue-400' 
                : 'bg-emerald-500/90 text-white border-emerald-400'
              }`}
            >
              <Navigation className="w-3 h-3" />
              {path[0] === 'direct' ? '直线引导模式' : '标准导航模式'}
            </motion.div>
          )}
        </div>

        {/* Floor Change Alert */}
        {destination && destination.floor !== currentFloor && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-20 left-6 z-20 bg-amber-50 border border-amber-200 p-4 rounded-2xl shadow-lg flex flex-col gap-2 max-w-xs"
          >
            <div className="text-amber-800 text-sm font-medium flex items-center gap-2">
              <Layers className="w-4 h-4" />
              目的地在 {destination.floor} 层
            </div>
            <button 
              onClick={() => setCurrentFloor(destination.floor)}
              className="bg-amber-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-amber-700 transition-all shadow-md"
            >
              前往 {destination.floor} 层
            </button>
          </motion.div>
        )}

        <motion.div 
          layout
          className="relative bg-white rounded-3xl shadow-2xl overflow-hidden border border-neutral-300"
          style={{ width: 800, height: 600 }}
        >
          <svg 
            width="800" height="600" viewBox="0 0 800 600" 
            className="w-full h-full cursor-crosshair"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 800;
              const y = ((e.clientY - rect.top) / rect.height) * 600;
              setUserPositions(prev => ({
                ...prev,
                [currentFloor]: { x, y }
              }));
            }}
          >
            {/* Grid background */}
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f0f0f0" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />

            {/* Roads */}
            {MALL_DATA.roads.filter(r => r.floor === currentFloor).map(road => (
              <g key={road.id}>
                <polyline
                  points={road.points.map(p => `${p.x},${p.y}`).join(' ')}
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth={road.width + 4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <polyline
                  points={road.points.map(p => `${p.x},${p.y}`).join(' ')}
                  fill="none"
                  stroke="#f9fafb"
                  strokeWidth={road.width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            ))}

            {/* Shops */}
            {MALL_DATA.shops.filter(s => s.floor === currentFloor).map(shop => (
              <motion.g 
                key={shop.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.02 }}
                onClick={() => setDestination(shop)}
                className="cursor-pointer"
              >
                <rect
                  x={shop.x}
                  y={shop.y}
                  width={shop.width}
                  height={shop.height}
                  rx="12"
                  fill={destination?.id === shop.id ? '#ecfdf5' : '#ffffff'}
                  stroke={destination?.id === shop.id ? '#10b981' : '#e5e5e5'}
                  strokeWidth="2"
                  className="transition-colors duration-300"
                />
                <text
                  x={shop.x + shop.width / 2}
                  y={shop.y + shop.height / 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="text-[10px] font-semibold fill-neutral-800 pointer-events-none"
                >
                  {shop.name}
                </text>
              </motion.g>
            ))}

            {/* Path */}
            {pathPoints.length > 1 && (
              <g>
                <motion.path
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1, ease: "easeInOut" }}
                  d={`M ${pathPoints.map(p => `${p.x} ${p.y}`).join(' L ')}`}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity="0.3"
                  filter="blur(4px)"
                />
                <motion.path
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1, ease: "easeInOut" }}
                  d={`M ${pathPoints.map(p => `${p.x} ${p.y}`).join(' L ')}`}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="8 8"
                />
                
                {/* Start node on this floor */}
                <circle
                  cx={pathPoints[0].x}
                  cy={pathPoints[0].y}
                  r="4"
                  fill="#10b981"
                />

                {/* End node on this floor */}
                <circle
                  cx={pathPoints[pathPoints.length - 1].x}
                  cy={pathPoints[pathPoints.length - 1].y}
                  r="4"
                  fill="#10b981"
                />
              </g>
            )}

            {/* User Location */}
            {userPos.floor === currentFloor && (
              <motion.g
                initial={false}
                animate={{ x: userPos.x, y: userPos.y }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              >
                <circle
                  r="12"
                  fill="#10b981"
                  fillOpacity="0.2"
                  className="animate-pulse"
                />
                <circle
                  r="6"
                  fill="#10b981"
                  stroke="white"
                  strokeWidth="2"
                />
              </motion.g>
            )}

            {/* Destination Indicator if on current floor */}
            {destination && destination.floor === currentFloor && (
              <motion.g
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                style={{ x: destination.x + destination.width/2, y: destination.y + destination.height/2 }}
              >
                <path
                  d="M 0 0 L -10 -20 A 10 10 0 1 1 10 -20 Z"
                  fill="#ef4444"
                  stroke="white"
                  strokeWidth="1"
                />
                <circle cy="-20" r="3" fill="white" />
              </motion.g>
            )}
          </svg>
        </motion.div>

        {/* Floating Controls */}
        <div className="absolute bottom-6 right-6 flex flex-col gap-2">
          <button 
            onClick={() => {
              const defaults: Record<string, {x: number, y: number}> = {
                'B1': { x: 100, y: 450 },
                'F1': { x: 250, y: 250 },
                'F2': { x: 100, y: 250 },
              };
              setUserPositions(prev => ({
                ...prev,
                [currentFloor]: defaults[currentFloor]
              }));
            }}
            className="p-4 bg-white rounded-2xl shadow-xl border border-neutral-200 hover:bg-neutral-50 transition-all text-neutral-700 flex items-center gap-2"
            title="重置当前层位置"
          >
            <MapPin className="w-6 h-6 text-emerald-600" />
            <span className="text-xs font-bold">重置位置</span>
          </button>
        </div>
      </div>
    </div>
  );
}
