import React, { useMemo, useState, useEffect } from 'react';
import ReactECharts from 'echarts-for-react';
import { MALL_DATA, Beacon, BeaconStatus } from '../data/mallData';
import { BarChart3, TrendingUp, Users, Clock, Activity, Radio, Battery, Signal, Map as MapIcon } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminView() {
  const [activeTab, setActiveTab] = useState<'overview' | 'beacons'>('overview');
  const [selectedFloor, setSelectedFloor] = useState('F1');
  const [beacons, setBeacons] = useState<Beacon[]>([...MALL_DATA.beacons]);
  const [isSimulating, setIsSimulating] = useState(true);
  const [timeRange, setTimeRange] = useState<'today' | 'yesterday' | 'week'>('today');
  const [showReport, setShowReport] = useState(false);
  const [reportContent, setReportContent] = useState<string | null>(null);

  // Simulate real-time updates
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      setBeacons(prevBeacons => 
        prevBeacons.map(beacon => {
          // 20% chance to update a beacon
          if (Math.random() > 0.2) return beacon;

          // Realistic battery drain: mostly decrease
          const batteryChange = Math.random() > 0.9 ? 0 : -1; // 90% chance to decrease by 1, 10% chance to stay same
          const newBattery = Math.max(0, Math.min(100, beacon.battery + batteryChange));

          // Randomly change status based on battery or chance
          let newStatus: BeaconStatus = beacon.status;
          if (newBattery < 10) {
            newStatus = 'offline';
          } else if (newBattery < 25) {
            newStatus = 'warning';
          } else if (Math.random() > 0.98) {
            // Very small chance to toggle status for demo (e.g., interference)
            const statuses: BeaconStatus[] = ['online', 'warning', 'offline'];
            newStatus = statuses[Math.floor(Math.random() * statuses.length)];
          } else if (newBattery >= 25 && beacon.status === 'offline' && Math.random() > 0.7) {
            newStatus = 'online';
          }

          return {
            ...beacon,
            battery: newBattery,
            status: newStatus,
            lastSeen: '刚刚'
          };
        })
      );
    }, 5000); // Update every 5 seconds for better demo visibility than 1 minute

    return () => clearInterval(interval);
  }, [isSimulating]);

  const handleMaintenance = (id: string) => {
    setBeacons(prev => prev.map(b => 
      b.id === id ? { ...b, battery: 100, status: 'online', lastSeen: '刚刚' } : b
    ));
  };

  const handleGenerateReport = () => {
    const lowBatteryBeacons = beacons.filter(b => b.battery < 30);
    const date = new Date().toLocaleString();
    
    let report = `蓝牙信标维护报告\n生成时间: ${date}\n\n`;
    report += `待处理设备总数: ${lowBatteryBeacons.length}\n`;
    report += `----------------------------------\n`;
    
    if (lowBatteryBeacons.length === 0) {
      report += `所有设备运行良好，无需维护。`;
    } else {
      lowBatteryBeacons.forEach(b => {
        report += `信标: ${b.name}\n楼层: ${b.floor}\n当前电量: ${b.battery}%\n状态: ${b.status === 'offline' ? '已离线' : '电量预警'}\n\n`;
      });
    }
    
    setReportContent(report);
    setShowReport(true);
  };

  const handleDeleteBeacon = (id: string) => {
    if (window.confirm('确定要移除该信标吗？')) {
      setBeacons(prev => prev.filter(b => b.id !== id));
    }
  };

  const handleAddBeacon = (e: React.MouseEvent<SVGSVGElement>) => {
    if (activeTab !== 'beacons') return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 800);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 600);
    
    const newBeacon: Beacon = {
      id: `b${Date.now()}`,
      name: `新信标-${beacons.length + 1}`,
      floor: selectedFloor,
      x,
      y,
      status: 'online',
      battery: 100,
      lastSeen: '刚刚'
    };
    
    setBeacons(prev => [...prev, newBeacon]);
  };

  const trafficData = useMemo(() => {
    const dataMap = {
      today: {
        hours: ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00'],
        values: [120, 250, 450, 800, 750, 600, 550, 700, 900, 1100, 950, 600, 300],
        label: '今日客流'
      },
      yesterday: {
        hours: ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00'],
        values: [100, 220, 400, 750, 700, 580, 520, 680, 850, 1050, 900, 550, 280],
        label: '昨日客流'
      },
      week: {
        hours: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
        values: [4500, 4800, 4200, 5100, 6500, 9800, 10500],
        label: '本周客流'
      }
    };
    return dataMap[timeRange];
  }, [timeRange]);

  const categoryData = useMemo(() => [
    { name: '餐饮', value: 450 },
    { name: '时尚', value: 320 },
    { name: '科技', value: 280 },
    { name: '娱乐', value: 150 },
    { name: '运动', value: 120 }
  ], []);

  const trafficOption = {
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: trafficData.hours, axisLine: { lineStyle: { color: '#e5e5e5' } } },
    yAxis: { type: 'value', splitLine: { lineStyle: { type: 'dashed', color: '#f0f0f0' } } },
    series: [{
      data: trafficData.values,
      type: 'line',
      smooth: true,
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [{ offset: 0, color: '#10b981' }, { offset: 1, color: '#ffffff' }]
        },
        opacity: 0.2
      },
      itemStyle: { color: '#10b981' },
      lineStyle: { width: 3 }
    }]
  };

  const categoryOption = {
    tooltip: { trigger: 'item' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      data: categoryData,
      color: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6']
    }]
  };

  return (
    <div className="flex flex-col h-screen bg-neutral-50 overflow-hidden">
      {/* Header */}
      <header className="h-16 bg-white border-b border-neutral-200 flex items-center justify-between px-8 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-neutral-900 rounded-xl flex items-center justify-center text-white">
            <BarChart3 className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900">管理控制台</h1>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex bg-neutral-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === 'overview' ? 'bg-white shadow-sm text-neutral-900' : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              概览
            </button>
            <button
              onClick={() => setActiveTab('beacons')}
              className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === 'beacons' ? 'bg-white shadow-sm text-neutral-900' : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              蓝牙信标
            </button>
          </div>
          <div className="flex items-center gap-2 text-sm text-neutral-500 bg-neutral-100 px-3 py-1.5 rounded-full">
            <Activity className="w-4 h-4 text-emerald-500" />
            系统运行状态：<span className="font-semibold text-neutral-900">良好</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8 space-y-8">
        {activeTab === 'overview' ? (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: '总访客数', value: '12,482', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
                { label: '平均停留时间', value: '84 min', icon: Clock, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                { label: '客流峰值', value: '1,120/h', icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-50' },
                { label: '活跃会话', value: '842', icon: Activity, color: 'text-purple-600', bg: 'bg-purple-50' },
              ].map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                      <stat.icon className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">+12%</span>
                  </div>
                  <div className="text-2xl font-bold text-neutral-900">{stat.value}</div>
                  <div className="text-sm text-neutral-500">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-neutral-200 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-lg font-bold text-neutral-900">访客流量趋势</h3>
                  <select 
                    className="text-sm bg-neutral-100 border-none rounded-lg px-3 py-1.5 focus:ring-0 cursor-pointer"
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value as any)}
                  >
                    <option value="today">今日</option>
                    <option value="yesterday">昨日</option>
                    <option value="week">过去7天</option>
                  </select>
                </div>
                <ReactECharts option={trafficOption} style={{ height: '350px' }} />
              </div>

              <div className="bg-white p-8 rounded-3xl border border-neutral-200 shadow-sm">
                <h3 className="text-lg font-bold text-neutral-900 mb-8">品类分布</h3>
                <ReactECharts option={categoryOption} style={{ height: '350px' }} />
                <div className="mt-4 space-y-3">
                  {categoryData.map((cat, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: (categoryOption.series[0] as any).color[i] }} />
                        <span className="text-neutral-600">{cat.name}</span>
                      </div>
                      <span className="font-bold text-neutral-900">{Math.round(cat.value / 12.9)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Heatmap Simulation / Table */}
            <div className="bg-white rounded-3xl border border-neutral-200 shadow-sm overflow-hidden">
              <div className="p-8 border-b border-neutral-100">
                <h3 className="text-lg font-bold text-neutral-900">热门店铺排行</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-neutral-50 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                      <th className="px-8 py-4">店铺名称</th>
                      <th className="px-8 py-4">品类</th>
                      <th className="px-8 py-4">楼层</th>
                      <th className="px-8 py-4">日均访客</th>
                      <th className="px-8 py-4">平均停留</th>
                      <th className="px-8 py-4">趋势</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {MALL_DATA.shops.slice(0, 5).map((shop, i) => (
                      <tr key={i} className="hover:bg-neutral-50/50 transition-colors">
                        <td className="px-8 py-4 font-semibold text-neutral-900">{shop.name}</td>
                        <td className="px-8 py-4 text-neutral-600">{shop.category}</td>
                        <td className="px-8 py-4 text-neutral-600">{shop.floor}</td>
                        <td className="px-8 py-4 font-mono text-neutral-900">{(Math.random() * 2000 + 500).toFixed(0)}</td>
                        <td className="px-8 py-4 text-neutral-600">{(Math.random() * 30 + 15).toFixed(0)} min</td>
                        <td className="px-8 py-4">
                          <div className="w-24 h-8 bg-emerald-50 rounded-lg flex items-center justify-center">
                            <div className="w-full h-1 bg-emerald-200 rounded-full mx-2 overflow-hidden">
                              <div className="h-full bg-emerald-500" style={{ width: `${Math.random() * 60 + 40}%` }} />
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Beacon Map Visualization */}
              <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-neutral-200 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <h3 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                      <MapIcon className="w-5 h-5 text-emerald-600" />
                      信标部署地图
                    </h3>
                    <div className="flex items-center gap-2 bg-neutral-100 px-3 py-1 rounded-full">
                      <div className={`w-2 h-2 rounded-full ${isSimulating ? 'bg-emerald-500 animate-pulse' : 'bg-neutral-400'}`} />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">
                        {isSimulating ? '模拟中' : '已暂停'}
                      </span>
                      <button 
                        onClick={() => setIsSimulating(!isSimulating)}
                        className="ml-2 text-[10px] font-bold text-emerald-600 hover:text-emerald-700 underline"
                      >
                        {isSimulating ? '暂停' : '开始'}
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {MALL_DATA.floors.map(floor => (
                      <button
                        key={floor}
                        onClick={() => setSelectedFloor(floor)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                          selectedFloor === floor ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200'
                        }`}
                      >
                        {floor}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="relative bg-neutral-100 rounded-2xl overflow-hidden border border-neutral-200 aspect-[4/3]">
                  <svg 
                    viewBox="0 0 800 600" 
                    className="w-full h-full cursor-crosshair"
                    onClick={handleAddBeacon}
                  >
                    <defs>
                      <pattern id="grid-admin" width="40" height="40" patternUnits="userSpaceOnUse">
                        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e5e5e5" strokeWidth="0.5"/>
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid-admin)" />
                    {/* Roads */}
                    {MALL_DATA.roads.filter(r => r.floor === selectedFloor).map(road => (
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
                    {/* Simplified Mall Outline */}
                    {MALL_DATA.shops.filter(s => s.floor === selectedFloor).map(shop => (
                      <rect
                        key={shop.id}
                        x={shop.x}
                        y={shop.y}
                        width={shop.width}
                        height={shop.height}
                        fill="white"
                        stroke="#e5e5e5"
                        strokeWidth="1"
                        rx="4"
                      />
                    ))}
                    
                    {/* Beacons */}
                    {beacons.filter(b => b.floor === selectedFloor).map(beacon => (
                      <motion.g
                        key={beacon.id}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent adding a beacon when clicking an existing one
                        }}
                      >
                        <circle
                          cx={beacon.x}
                          cy={beacon.y}
                          r="12"
                          fill={
                            beacon.status === 'online' ? '#10b981' : 
                            beacon.status === 'warning' ? '#f59e0b' : '#ef4444'
                          }
                          fillOpacity="0.2"
                        />
                        <circle
                          cx={beacon.x}
                          cy={beacon.y}
                          r="4"
                          fill={
                            beacon.status === 'online' ? '#10b981' : 
                            beacon.status === 'warning' ? '#f59e0b' : '#ef4444'
                          }
                        />
                        {beacon.status === 'online' && (
                          <motion.circle
                            cx={beacon.x}
                            cy={beacon.y}
                            r="12"
                            stroke="#10b981"
                            strokeWidth="1"
                            fill="none"
                            animate={{ r: [12, 24], opacity: [1, 0] }}
                            transition={{ repeat: Infinity, duration: 2 }}
                          />
                        )}
                      </motion.g>
                    ))}
                  </svg>
                  <div className="absolute bottom-4 left-4 bg-white/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/20 shadow-sm text-[10px] font-bold text-neutral-500">
                    提示：点击地图空白处可部署新信标
                  </div>
                </div>
              </div>

              {/* Beacon Quick Stats */}
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm">
                  <h4 className="text-sm font-bold text-neutral-400 uppercase tracking-wider mb-4">设备健康度 ({selectedFloor})</h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span className="text-sm text-neutral-600">在线</span>
                      </div>
                      <span className="text-sm font-bold text-neutral-900">
                        {beacons.filter(b => b.floor === selectedFloor && b.status === 'online').length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-amber-500" />
                        <span className="text-sm text-neutral-600">异常</span>
                      </div>
                      <span className="text-sm font-bold text-neutral-900">
                        {beacons.filter(b => b.floor === selectedFloor && b.status === 'warning').length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-500" />
                        <span className="text-sm text-neutral-600">离线</span>
                      </div>
                      <span className="text-sm font-bold text-neutral-900">
                        {beacons.filter(b => b.floor === selectedFloor && b.status === 'offline').length}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-neutral-900 p-6 rounded-3xl shadow-xl text-white">
                  <div className="flex items-center gap-3 mb-4">
                    <Battery className="w-5 h-5 text-emerald-400" />
                    <h4 className="text-sm font-bold">电池维护</h4>
                  </div>
                  <p className="text-xs text-neutral-400 mb-4">
                    {beacons.filter(b => b.battery < 20).length} 台设备需在48小时内更换电池。
                  </p>
                  <button 
                    onClick={handleGenerateReport}
                    className="w-full py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold transition-all"
                  >
                    生成维护报告
                  </button>
                </div>
              </div>
            </div>

            {/* Report Modal */}
            {showReport && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-neutral-900">维护报告</h3>
                    <button 
                      onClick={() => setShowReport(false)}
                      className="text-neutral-400 hover:text-neutral-600"
                    >
                      <Clock className="w-5 h-5 rotate-45" />
                    </button>
                  </div>
                  <pre className="bg-neutral-50 p-6 rounded-2xl text-xs font-mono text-neutral-700 whitespace-pre-wrap border border-neutral-100 leading-relaxed">
                    {reportContent}
                  </pre>
                  <div className="mt-8 flex gap-3">
                    <button 
                      onClick={() => {
                        const blob = new Blob([reportContent || ''], { type: 'text/plain' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `maintenance_report_${new Date().getTime()}.txt`;
                        a.click();
                      }}
                      className="flex-1 py-3 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition-all"
                    >
                      下载报告
                    </button>
                    <button 
                      onClick={() => setShowReport(false)}
                      className="flex-1 py-3 bg-neutral-100 text-neutral-600 rounded-xl text-sm font-bold hover:bg-neutral-200 transition-all"
                    >
                      关闭
                    </button>
                  </div>
                </motion.div>
              </div>
            )}

            {/* Beacon Table */}
            <div className="bg-white rounded-3xl border border-neutral-200 shadow-sm overflow-hidden">
              <div className="p-8 border-b border-neutral-100 flex items-center justify-between">
                <h3 className="text-lg font-bold text-neutral-900">{selectedFloor} 层信标清单</h3>
                <div className="flex gap-2">
                  <button className="px-4 py-2 bg-neutral-100 text-neutral-600 rounded-xl text-sm font-bold hover:bg-neutral-200 transition-all">
                    导出数据
                  </button>
                  <button className="px-4 py-2 bg-neutral-900 text-white rounded-xl text-sm font-bold hover:bg-neutral-800 transition-all">
                    批量配置
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-neutral-50 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                      <th className="px-8 py-4">信标 ID</th>
                      <th className="px-8 py-4">状态</th>
                      <th className="px-8 py-4">电量</th>
                      <th className="px-8 py-4">最后在线</th>
                      <th className="px-8 py-4">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {beacons.filter(b => b.floor === selectedFloor).map((beacon) => (
                      <tr key={beacon.id} className="hover:bg-neutral-50/50 transition-colors">
                        <td className="px-8 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${
                              beacon.status === 'online' ? 'bg-emerald-50 text-emerald-600' : 
                              beacon.status === 'warning' ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'
                            }`}>
                              <Radio className="w-4 h-4" />
                            </div>
                            <span className="font-semibold text-neutral-900">{beacon.name}</span>
                          </div>
                        </td>
                        <td className="px-8 py-4">
                          <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                            beacon.status === 'online' ? 'bg-emerald-100 text-emerald-700' : 
                            beacon.status === 'warning' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {beacon.status}
                          </span>
                        </td>
                        <td className="px-8 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-12 h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full ${
                                  beacon.battery > 50 ? 'bg-emerald-500' : 
                                  beacon.battery > 20 ? 'bg-amber-500' : 'bg-red-500'
                                }`} 
                                style={{ width: `${beacon.battery}%` }} 
                              />
                            </div>
                            <span className="text-xs font-bold text-neutral-900">{beacon.battery}%</span>
                          </div>
                        </td>
                        <td className="px-8 py-4 text-neutral-500 text-sm">{beacon.lastSeen}</td>
                        <td className="px-8 py-4">
                          <div className="flex items-center gap-3">
                            <button 
                              onClick={() => handleMaintenance(beacon.id)}
                              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-all"
                            >
                              维护
                            </button>
                            <button 
                              onClick={() => handleDeleteBeacon(beacon.id)}
                              className="text-xs font-bold text-red-400 hover:text-red-600 transition-all"
                            >
                              移除
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
