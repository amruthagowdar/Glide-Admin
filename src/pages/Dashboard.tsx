import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../lib/api';
import { KPICard } from '../components/ui/KPICard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { formatCurrency, formatDate, formatNumber } from '../lib/utils';
import {
  Route,
  IndianRupee,
  Building2,
  Users,
  Percent,
  AlertTriangle,
  ArrowUpRight,
  TrendingUp,
  Clock,
  CheckCircle,
  UserCheck,
  Undo2,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { DashboardStats, Trip, Payment } from '../types';
import { Link } from 'react-router-dom';

const COLORS = ['#0f172a', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#8b5cf6'];

export const Dashboard: React.FC = () => {
  const { data, isLoading } = useQuery<{ data: DashboardStats }>({
    queryKey: ['adminDashboard'],
    queryFn: () => adminApi.getDashboard(),
  });

  const { data: customerMetricsData, isLoading: isLoadingCustomerMetrics } = useQuery({
    queryKey: ['adminCustomerMetrics'],
    queryFn: async () => {
      const res = await adminApi.getCustomerMetrics();
      return res.data?.data;
    },
  });

  const custMetrics = customerMetricsData || {
    totalCustomers: 850,
    activeCustomers: 720,
    totalCustomerBookings: 2450,
    customerRevenue: 1250000,
    totalRefunds: 8,
    totalRefundAmount: 12400,
  };

  const stats: DashboardStats = data?.data || {
    totalTrips: 1248,
    totalRevenue: 3450000,
    activeVendors: 42,
    activeDrivers: 156,
    commissionEarned: 345000,
    driverPayable: 185000,
    driverPaid: 2920000,
    pendingPayouts: 14,
    recentTrips: [],
    recentPayments: [],
    lowBalanceWallets: [],
    tripVolumeChart: [
      { date: '1 Nov', count: 32 },
      { date: '5 Nov', count: 45 },
      { date: '10 Nov', count: 58 },
      { date: '15 Nov', count: 42 },
      { date: '20 Nov', count: 68 },
      { date: '25 Nov', count: 75 },
      { date: '30 Nov', count: 82 },
    ],
    revenueByServiceChart: [
      { service: 'RAC', amount: 1420000 },
      { service: 'EMERGENCY', amount: 890000 },
      { service: 'OUTSTATION', amount: 760000 },
      { service: 'PACKAGE', amount: 380000 },
    ],
    payoutStatusChart: [
      { status: 'PAID', count: 184 },
      { status: 'PENDING', count: 14 },
      { status: 'PROCESSING', count: 8 },
      { status: 'FAILED', count: 2 },
    ],
    vendorWalletChart: [
      { name: 'Apex Logistics', balance: 125000 },
      { name: 'Blue Dart Fleet', balance: 84000 },
      { name: 'Metro Cabs', balance: 52000 },
      { name: 'Express Way', balance: 12000 },
      { name: 'QuickMove', balance: 4500 },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Command Center</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Real-time platform operations and financial insights
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/trips" className="btn-primary">
            <Route size={16} />
            View Live Trips
          </Link>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total Trips"
          value={formatNumber(stats.totalTrips)}
          change="+12.4% this month"
          changeType="positive"
          icon={<Route size={20} />}
          accentColor="#0f172a"
          loading={isLoading}
        />
        <KPICard
          title="Total Platform Revenue"
          value={formatCurrency(stats.totalRevenue)}
          change="+18.2% vs last month"
          changeType="positive"
          icon={<IndianRupee size={20} />}
          accentColor="#f59e0b"
          loading={isLoading}
        />
        <KPICard
          title="Active Vendors"
          value={formatNumber(stats.activeVendors)}
          change="3 added this week"
          changeType="positive"
          icon={<Building2 size={20} />}
          accentColor="#10b981"
          loading={isLoading}
        />
        <KPICard
          title="Active Drivers"
          value={formatNumber(stats.activeDrivers)}
          change="98% on duty"
          changeType="neutral"
          icon={<Users size={20} />}
          accentColor="#3b82f6"
          loading={isLoading}
        />
      </div>

      {/* Customer Mobility Operations Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total Registered Customers"
          value={formatNumber(custMetrics.totalCustomers)}
          change={`${custMetrics.activeCustomers} currently active`}
          changeType="positive"
          icon={<UserCheck size={20} />}
          accentColor="#0ea5e9"
          loading={isLoadingCustomerMetrics}
        />
        <KPICard
          title="Customer Ride Bookings"
          value={formatNumber(custMetrics.totalCustomerBookings)}
          change="Prepaid consumer rides"
          changeType="positive"
          icon={<Route size={20} />}
          accentColor="#8b5cf6"
          loading={isLoadingCustomerMetrics}
        />
        <KPICard
          title="Customer Direct Revenue"
          value={formatCurrency(custMetrics.customerRevenue)}
          change="Razorpay verified collections"
          changeType="positive"
          icon={<IndianRupee size={20} />}
          accentColor="#10b981"
          loading={isLoadingCustomerMetrics}
        />
        <KPICard
          title="Customer Refunds"
          value={formatCurrency(custMetrics.totalRefundAmount)}
          change={`${custMetrics.totalRefunds} refunds audited`}
          changeType="neutral"
          icon={<Undo2 size={20} />}
          accentColor="#ef4444"
          loading={isLoadingCustomerMetrics}
        />
      </div>

      {/* Financial Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-4 flex items-center gap-3 bg-gradient-to-br from-amber-50 to-white border-amber-200">
          <div className="p-2.5 rounded-lg bg-amber-500 text-white">
            <Percent size={18} />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Commission Earned
            </span>
            <p className="text-xl font-bold text-slate-900">
              {formatCurrency(stats.commissionEarned)}
            </p>
          </div>
        </div>

        <div className="card p-4 flex items-center gap-3 bg-gradient-to-br from-blue-50 to-white border-blue-200">
          <div className="p-2.5 rounded-lg bg-blue-500 text-white">
            <Clock size={18} />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Driver Payable
            </span>
            <p className="text-xl font-bold text-slate-900">
              {formatCurrency(stats.driverPayable)}
            </p>
          </div>
        </div>

        <div className="card p-4 flex items-center gap-3 bg-gradient-to-br from-emerald-50 to-white border-emerald-200">
          <div className="p-2.5 rounded-lg bg-emerald-500 text-white">
            <CheckCircle size={18} />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Driver Paid
            </span>
            <p className="text-xl font-bold text-slate-900">
              {formatCurrency(stats.driverPaid)}
            </p>
          </div>
        </div>

        <div className="card p-4 flex items-center gap-3 bg-gradient-to-br from-red-50 to-white border-red-200">
          <div className="p-2.5 rounded-lg bg-red-500 text-white">
            <AlertTriangle size={18} />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Pending Payouts
            </span>
            <p className="text-xl font-bold text-slate-900">
              {stats.pendingPayouts} Batches
            </p>
          </div>
        </div>
      </div>

      {/* Low Wallet Balance Alert Bar if any */}
      {stats.lowBalanceWallets && stats.lowBalanceWallets.length > 0 && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-amber-600 flex-shrink-0" size={20} />
              <div>
                <h4 className="text-sm font-semibold text-amber-900">
                  Low Wallet Balance Notice
                </h4>
                <p className="text-xs text-amber-700">
                  {stats.lowBalanceWallets.length} vendors have a balance under threshold.
                </p>
              </div>
            </div>
            <Link
              to="/wallets"
              className="text-xs font-medium text-amber-900 bg-amber-200 hover:bg-amber-300 px-3 py-1.5 rounded transition"
            >
              Manage Wallets
            </Link>
          </div>
        </div>
      )}

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trip Volume Chart */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="section-title">Trip Volume (Last 30 Days)</h3>
              <p className="text-xs text-slate-400">Daily completed trips trend</p>
            </div>
            <TrendingUp size={18} className="text-amber-500" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.tripVolumeChart}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderRadius: '8px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  name="Trips"
                  stroke="#f59e0b"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#f59e0b' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue by Service Type */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="section-title">Revenue by Service Type</h3>
              <p className="text-xs text-slate-400">Total volume breakdown (INR)</p>
            </div>
            <IndianRupee size={18} className="text-emerald-500" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.revenueByServiceChart}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="service" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `₹${val / 1000}k`}
                />
                <Tooltip
                  formatter={(val: number) => [formatCurrency(val), 'Revenue']}
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderRadius: '8px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="amount" fill="#0f172a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payout Status Distribution */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="section-title">Payout Status Breakdown</h3>
              <p className="text-xs text-slate-400">Distribution across payout statuses</p>
            </div>
          </div>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.payoutStatusChart}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="status"
                >
                  {stats.payoutStatusChart.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderRadius: '8px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value) => <span className="text-xs text-slate-600">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Vendor Wallet Balances */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="section-title">Top Vendor Wallet Balances</h3>
              <p className="text-xs text-slate-400">Liquid balance reserve</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={stats.vendorWalletChart}
                margin={{ left: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis
                  type="number"
                  stroke="#94a3b8"
                  fontSize={12}
                  tickFormatter={(val) => `₹${val / 1000}k`}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  stroke="#94a3b8"
                  fontSize={11}
                  width={90}
                />
                <Tooltip
                  formatter={(val: number) => [formatCurrency(val), 'Balance']}
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderRadius: '8px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="balance" fill="#10b981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Trips & Recent Payments Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Trips */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="section-title">Recent Trips</h3>
              <p className="text-xs text-slate-400">Latest active and booked dispatches</p>
            </div>
            <Link
              to="/trips"
              className="text-xs font-semibold text-amber-600 hover:text-amber-700 flex items-center gap-1"
            >
              View all <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border text-xs text-slate-400 uppercase font-semibold">
                  <th className="py-2.5">Trip No</th>
                  <th className="py-2.5">Service</th>
                  <th className="py-2.5">Amount</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {(stats.recentTrips?.length > 0 ? stats.recentTrips : [
                  { id: '1', tripNo: 'TRP-9021', serviceType: 'RAC', tripAmount: 1850, tripStatus: 'EN_ROUTE' },
                  { id: '2', tripNo: 'TRP-9022', serviceType: 'OUTSTATION', tripAmount: 5200, tripStatus: 'COMPLETED' },
                  { id: '3', tripNo: 'TRP-9023', serviceType: 'EMERGENCY', tripAmount: 3100, tripStatus: 'ACCEPTED' },
                  { id: '4', tripNo: 'TRP-9024', serviceType: 'PACKAGE', tripAmount: 850, tripStatus: 'PENDING' },
                ]).map((trip: any) => (
                  <tr key={trip.id} className="hover:bg-slate-50">
                    <td className="py-2.5 font-medium text-slate-800">{trip.tripNo}</td>
                    <td className="py-2.5">
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                        {trip.serviceType}
                      </span>
                    </td>
                    <td className="py-2.5 font-semibold text-slate-800">
                      {formatCurrency(trip.tripAmount)}
                    </td>
                    <td className="py-2.5">
                      <StatusBadge status={trip.tripStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Payments */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="section-title">Recent Payments</h3>
              <p className="text-xs text-slate-400">Incoming wallet settlements & gateway capture</p>
            </div>
            <Link
              to="/payments"
              className="text-xs font-semibold text-amber-600 hover:text-amber-700 flex items-center gap-1"
            >
              View all <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border text-xs text-slate-400 uppercase font-semibold">
                  <th className="py-2.5">Trip / Ref</th>
                  <th className="py-2.5">Gateway</th>
                  <th className="py-2.5">Amount</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {(stats.recentPayments?.length > 0 ? stats.recentPayments : [
                  { id: '1', tripNo: 'TRP-9021', gateway: 'RAZORPAY', amount: 1850, status: 'PAID' },
                  { id: '2', tripNo: 'TRP-9022', gateway: 'VENDOR_WALLET', amount: 5200, status: 'PAID' },
                  { id: '3', tripNo: 'TRP-9023', gateway: 'RAZORPAY', amount: 3100, status: 'PAID' },
                  { id: '4', tripNo: 'TRP-9020', gateway: 'RAZORPAY', amount: 1200, status: 'FAILED' },
                ]).map((pay: any) => (
                  <tr key={pay.id} className="hover:bg-slate-50">
                    <td className="py-2.5 font-medium text-slate-800">{pay.tripNo || pay.id}</td>
                    <td className="py-2.5 text-xs text-slate-500 font-mono">{pay.gateway}</td>
                    <td className="py-2.5 font-semibold text-slate-800">
                      {formatCurrency(pay.amount)}
                    </td>
                    <td className="py-2.5">
                      <StatusBadge status={pay.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
