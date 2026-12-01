import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  MessageSquareWarning,
} from 'lucide-react';
import { CrisisCase, PeriodFilter } from '../types';
import {
  CRISIS_CATEGORIES,
  filterCasesByPeriod,
  formatDateShortID,
} from '../utils/crisisRules';
import { CaseStatusIndicator, RiskIndicator } from './StatusIndicator';

interface DashboardMonitoringProps {
  cases: CrisisCase[];
  period: PeriodFilter;
  onPeriodChange: (period: PeriodFilter) => void;
  resolvedTheme: 'light' | 'dark';
  onOpenDetail: (caseItem: CrisisCase) => void;
  onViewAllCases: () => void;
}

export const DashboardMonitoring: React.FC<DashboardMonitoringProps> = ({
  cases,
  period,
  onPeriodChange,
  resolvedTheme,
  onOpenDetail,
  onViewAllCases,
}) => {
  const filteredCases = useMemo(
    () => filterCasesByPeriod(cases, period),
    [cases, period]
  );

  const metrics = useMemo(() => {
    const total = filteredCases.length;
    const needVerification = filteredCases.filter(
      (c) => c.verificationStatus === 'Menunggu'
    ).length;
    const highRisk = filteredCases.filter(
      (c) => c.riskLevel === 'Tinggi'
    ).length;
    const completed = filteredCases.filter(
      (c) => c.status === 'Selesai' || c.status === 'Ditangani Chatbot'
    ).length;
    return { total, needVerification, highRisk, completed };
  }, [filteredCases]);

  // Tren jumlah keluhan berdasarkan tanggal
  const trendData = useMemo(() => {
    const map = new Map<string, number>();
    const sorted = [...filteredCases].sort(
      (a, b) => new Date(a.postDate).getTime() - new Date(b.postDate).getTime()
    );
    for (const c of sorted) {
      const dateKey = c.postDate.slice(0, 10);
      map.set(dateKey, (map.get(dateKey) || 0) + 1);
    }
    return Array.from(map.entries()).map(([isoDate, count]) => ({
      date: new Date(isoDate).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
      }),
      jumlah: count,
    }));
  }, [filteredCases]);

  // Distribusi risiko rendah dan tinggi
  const riskData = useMemo(() => {
    const low = filteredCases.filter((c) => c.riskLevel === 'Rendah').length;
    const high = filteredCases.filter((c) => c.riskLevel === 'Tinggi').length;
    return [
      { name: 'Risiko Rendah', value: low, color: resolvedTheme === 'dark' ? '#A8C47E' : '#193F38' },
      { name: 'Risiko Tinggi', value: high, color: '#C66B50' },
    ];
  }, [filteredCases, resolvedTheme]);

  const totalClassified = riskData[0].value + riskData[1].value;

  // Kategori keluhan
  const categoryData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const cat of CRISIS_CATEGORIES) counts.set(cat, 0);
    for (const c of filteredCases) {
      if (c.category) {
        counts.set(c.category, (counts.get(c.category) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([name, jumlah]) => ({
        name: name.replace('Pelayanan pelanggan', 'Layanan').replace('Gangguan ', 'G. '),
        fullName: name,
        jumlah,
      }))
      .filter((item) => item.jumlah > 0 || filteredCases.length === 0);
  }, [filteredCases]);

  // 3 keluhan terbaru
  const recentCases = useMemo(() => {
    return [...filteredCases]
      .sort(
        (a, b) => new Date(b.postDate).getTime() - new Date(a.postDate).getTime()
      )
      .slice(0, 3);
  }, [filteredCases]);

  const chartAxisColor = resolvedTheme === 'dark' ? '#A9B9AF' : '#536059';
  const chartGridColor = resolvedTheme === 'dark' ? '#2A3E35' : '#E6EBE4';
  const lineColor = resolvedTheme === 'dark' ? '#D8E99B' : '#193F38';
  const barColor = resolvedTheme === 'dark' ? '#A8C47E' : '#193F38';
  const tooltipBg = resolvedTheme === 'dark' ? '#192C25' : '#FFFFFF';
  const tooltipBorder = resolvedTheme === 'dark' ? '#34483E' : '#DCE2D9';
  const tooltipText = resolvedTheme === 'dark' ? '#F6F5EF' : '#202824';

  const periodOptions: { value: PeriodFilter; label: string }[] = [
    { value: '7d', label: '7 hari terakhir' },
    { value: '14d', label: '14 hari terakhir' },
    { value: '30d', label: '30 hari terakhir' },
    { value: 'all', label: 'Semua periode' },
  ];

  return (
    <div className="space-y-6">
      {/* Toolbar filter periode */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#DCE2D9] dark:border-[#34483E]">
        <div>
          <p className="text-xs font-medium text-[#536059] dark:text-[#A9B9AF]">
            Ringkasan metrik dihitung otomatis dari dataset lokal (data simulasi).
          </p>
        </div>
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#FFFFFF] dark:bg-[#192C25]"
          role="group"
          aria-label="Filter periode dashboard"
        >
          {periodOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => onPeriodChange(opt.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-[6px] transition-colors whitespace-nowrap cursor-pointer ${
                period === opt.value
                  ? 'bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19]'
                  : 'text-[#536059] dark:text-[#A9B9AF] hover:text-[#202824] dark:hover:text-[#F6F5EF]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4 KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E]">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#536059] dark:text-[#A9B9AF]">
            <span>Total Keluhan Terdeteksi</span>
            <MessageSquareWarning className="w-4 h-4 text-[#193F38] dark:text-[#D8E99B] shrink-0" />
          </div>
          <div className="mt-3 font-display text-3xl font-bold text-[#202824] dark:text-[#F6F5EF] tabular-nums">
            {metrics.total}
          </div>
          <p className="mt-1 text-xs text-[#536059] dark:text-[#A9B9AF]">
            Kasus tercatat pada periode terpilih
          </p>
        </div>

        <div className="p-5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E]">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#536059] dark:text-[#A9B9AF]">
            <span>Perlu Diverifikasi</span>
            <Clock className="w-4 h-4 text-[#9A5B13] dark:text-[#E7B773] shrink-0" />
          </div>
          <div className="mt-3 font-display text-3xl font-bold text-[#202824] dark:text-[#F6F5EF] tabular-nums">
            {metrics.needVerification}
          </div>
          <p className="mt-1 text-xs text-[#536059] dark:text-[#A9B9AF]">
            Menunggu pemeriksaan keabsahan
          </p>
        </div>

        <div className="p-5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E]">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#536059] dark:text-[#A9B9AF]">
            <span>Kasus Risiko Tinggi</span>
            <AlertTriangle className="w-4 h-4 text-[#C66B50] shrink-0" />
          </div>
          <div className="mt-3 font-display text-3xl font-bold text-[#C66B50] dark:text-[#F2A68E] tabular-nums">
            {metrics.highRisk}
          </div>
          <p className="mt-1 text-xs text-[#536059] dark:text-[#A9B9AF]">
            Jalur eskalasi Customer Service
          </p>
        </div>

        <div className="p-5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E]">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#536059] dark:text-[#A9B9AF]">
            <span>Kasus Selesai</span>
            <CheckCircle2 className="w-4 h-4 text-[#1D5B3A] dark:text-[#A8C47E] shrink-0" />
          </div>
          <div className="mt-3 font-display text-3xl font-bold text-[#202824] dark:text-[#F6F5EF] tabular-nums">
            {metrics.completed}
          </div>
          <p className="mt-1 text-xs text-[#536059] dark:text-[#A9B9AF]">
            Selesai via Chatbot atau Evaluasi
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Line Chart: Tren Keluhan */}
        <div className="lg:col-span-7 p-5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E]">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-[#202824] dark:text-[#F6F5EF]">
              Tren Keluhan Terdeteksi
            </h3>
            <p className="text-xs text-[#536059] dark:text-[#A9B9AF]">
              Volume keluhan berdasarkan tanggal unggahan
            </p>
          </div>
          {trendData.length === 0 ? (
            <div className="h-[230px] flex items-center justify-center text-xs text-[#536059] dark:text-[#A9B9AF]">
              Belum ada data keluhan pada periode ini.
            </div>
          ) : (
            <div className="h-[230px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke={chartGridColor} strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: chartAxisColor, fontSize: 11 }}
                    axisLine={{ stroke: chartGridColor }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: chartAxisColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: '8px',
                      color: tooltipText,
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="jumlah"
                    name="Keluhan"
                    stroke={lineColor}
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: lineColor }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Donut Chart: Distribusi Risiko */}
        <div className="lg:col-span-5 p-5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E]">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-[#202824] dark:text-[#F6F5EF]">
              Distribusi Tingkat Risiko
            </h3>
            <p className="text-xs text-[#536059] dark:text-[#A9B9AF]">
              Perbandingan kasus risiko rendah dan tinggi
            </p>
          </div>
          {totalClassified === 0 ? (
            <div className="h-[230px] flex items-center justify-center text-xs text-[#536059] dark:text-[#A9B9AF]">
              Belum ada kasus yang diklasifikasikan pada periode ini.
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="h-[200px] w-full sm:w-1/2 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={riskData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={3}
                    >
                      {riskData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        borderColor: tooltipBorder,
                        borderRadius: '8px',
                        color: tooltipText,
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="font-display text-2xl font-bold text-[#202824] dark:text-[#F6F5EF] tabular-nums">
                    {totalClassified}
                  </span>
                  <span className="text-[11px] text-[#536059] dark:text-[#A9B9AF]">
                    Terklasifikasi
                  </span>
                </div>
              </div>
              <div className="w-full sm:w-1/2 space-y-3">
                {riskData.map((item) => {
                  const pct = totalClassified
                    ? Math.round((item.value / totalClassified) * 100)
                    : 0;
                  return (
                    <div
                      key={item.name}
                      className="flex items-center justify-between text-sm pb-2 border-b border-[#DCE2D9] dark:border-[#34483E] last:border-none last:pb-0"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-[3px] shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-xs font-medium text-[#202824] dark:text-[#F6F5EF]">
                          {item.name}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-medium text-[#536059] dark:text-[#A9B9AF] tabular-nums">
                        {item.value} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bar Chart + 3 Keluhan Terbaru */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 p-5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E]">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-[#202824] dark:text-[#F6F5EF]">
              Kategori Keluhan Teridentifikasi
            </h3>
            <p className="text-xs text-[#536059] dark:text-[#A9B9AF]">
              Sebaran kasus valid berdasarkan jenis permasalahan
            </p>
          </div>
          {categoryData.every((d) => d.jumlah === 0) ? (
            <div className="h-[220px] flex items-center justify-center text-xs text-[#536059] dark:text-[#A9B9AF]">
              Belum ada kategori teridentifikasi pada periode ini.
            </div>
          ) : (
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke={chartGridColor} strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: chartAxisColor, fontSize: 11 }}
                    axisLine={{ stroke: chartGridColor }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: chartAxisColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(val, _name, props: { payload?: { fullName?: string } }) => [
                      `${val ?? 0} kasus`,
                      props.payload?.fullName || 'Kategori',
                    ]}
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: '8px',
                      color: tooltipText,
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="jumlah" fill={barColor} radius={[4, 4, 0, 0]} maxBarSize={38} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* 3 Keluhan Terbaru */}
        <div className="lg:col-span-6 p-5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-display text-base font-bold text-[#202824] dark:text-[#F6F5EF]">
                  3 Keluhan Terbaru
                </h3>
                <p className="text-xs text-[#536059] dark:text-[#A9B9AF]">
                  Klik kasus untuk melihat rincian dan timeline penanganan
                </p>
              </div>
              <button
                type="button"
                onClick={onViewAllCases}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#193F38] dark:text-[#D8E99B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Semua kasus</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentCases.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#536059] dark:text-[#A9B9AF]">
                Tidak ada keluhan pada periode terpilih.
              </div>
            ) : (
              <div className="divide-y divide-[#DCE2D9] dark:divide-[#34483E]">
                {recentCases.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenDetail(item)}
                    className="w-full text-left py-3 first:pt-0 last:pb-0 hover:bg-[#F6F5EF]/70 dark:hover:bg-[#101D19]/60 -mx-2 px-2 rounded-[6px] transition-colors cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#536059] dark:text-[#A9B9AF]">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-medium text-[#193F38] dark:text-[#D8E99B] tabular-nums">
                          {item.id}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.username}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatDateShortID(item.postDate)}
                        </span>
                      </div>
                      <RiskIndicator risk={item.riskLevel} />
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-[#202824] dark:text-[#F6F5EF] line-clamp-1">
                      {item.content}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span className="text-xs text-[#536059] dark:text-[#A9B9AF] truncate">
                        {item.location}
                      </span>
                      <CaseStatusIndicator status={item.status} />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
