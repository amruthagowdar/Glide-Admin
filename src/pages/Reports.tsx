import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../lib/api';
import { DataTable, Column } from '../components/ui/DataTable';
import { formatCurrency, formatDate, downloadCSV } from '../lib/utils';
import { BarChart3, Download, Calendar, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

export const Reports: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'trips' | 'financial' | 'vendors' | 'drivers'>('trips');
  const [startDate, setStartDate] = useState('2026-11-01');
  const [endDate, setEndDate] = useState('2026-11-30');

  // Queries
  const { data: tripReportsData, isLoading: tripsLoading } = useQuery({
    queryKey: ['tripReport', startDate, endDate],
    queryFn: () => adminApi.getTripReport({ startDate, endDate }),
    enabled: activeTab === 'trips',
  });

  const { data: financialData, isLoading: finLoading } = useQuery({
    queryKey: ['financialReport', startDate, endDate],
    queryFn: () => adminApi.getFinancialReport({ startDate, endDate }),
    enabled: activeTab === 'financial',
  });

  const { data: vendorData, isLoading: vendorLoading } = useQuery({
    queryKey: ['vendorReport', startDate, endDate],
    queryFn: () => adminApi.getVendorReport({ startDate, endDate }),
    enabled: activeTab === 'vendors',
  });

  const { data: driverData, isLoading: driverLoading } = useQuery({
    queryKey: ['driverReport', startDate, endDate],
    queryFn: () => adminApi.getDriverReport({ startDate, endDate }),
    enabled: activeTab === 'drivers',
  });

  // Sample data fallback
  const tripReports = tripReportsData?.data?.data || [
    { period: '2026-11-22', totalTrips: 45, racTrips: 22, emergencyTrips: 8, outstationTrips: 11, packageTrips: 4, grossFare: 98500 },
    { period: '2026-11-21', totalTrips: 52, racTrips: 28, emergencyTrips: 5, outstationTrips: 14, packageTrips: 5, grossFare: 114200 },
    { period: '2026-11-20', totalTrips: 38, racTrips: 19, emergencyTrips: 6, outstationTrips: 9, packageTrips: 4, grossFare: 84000 },
    { period: '2026-11-19', totalTrips: 41, racTrips: 20, emergencyTrips: 7, outstationTrips: 10, packageTrips: 4, grossFare: 91500 },
  ];

  const financialReports = financialData?.data?.data || [
    { period: 'Week 47 (Nov 2026)', grossVolume: 420000, commissionEarned: 42000, driverPayables: 378000, payoutsSettled: 350000, pendingPayouts: 28000 },
    { period: 'Week 46 (Nov 2026)', grossVolume: 395000, commissionEarned: 39500, driverPayables: 355500, payoutsSettled: 355500, pendingPayouts: 0 },
    { period: 'Week 45 (Nov 2026)', grossVolume: 380000, commissionEarned: 38000, driverPayables: 342000, payoutsSettled: 342000, pendingPayouts: 0 },
  ];

  const vendorReports = vendorData?.data?.data || [
    { vendorName: 'Apex Logistics & Transport', vendorCode: 'APEX', totalTrips: 432, totalVolume: 1250000, commissionContributed: 125000, walletBalance: 125000 },
    { vendorName: 'Blue Dart Fleet Partners', vendorCode: 'BLUED', totalTrips: 650, totalVolume: 1840000, commissionContributed: 184000, walletBalance: 84000 },
    { vendorName: 'Metro City Cabs', vendorCode: 'METRO', totalTrips: 128, totalVolume: 340000, commissionContributed: 34000, walletBalance: 4200 },
  ];

  const driverReports = driverData?.data?.data || [
    { driverName: 'Rajesh Kumar Verma', phone: '+91 98765 12345', company: 'Apex Logistics', tripsDone: 142, totalEarned: 84500, paidOut: 81710, payable: 2790 },
    { driverName: 'Sunil Sharma', phone: '+91 98111 88990', company: 'Blue Dart Fleet', tripsDone: 88, totalEarned: 52400, paidOut: 47720, payable: 4680 },
    { driverName: 'Mohammed Rafi', phone: '+91 97456 33221', company: 'Metro Cabs', tripsDone: 34, totalEarned: 19800, paidOut: 19800, payable: 0 },
  ];

  const handleExport = () => {
    let dataset: any[] = [];
    let name = 'report';
    if (activeTab === 'trips') {
      dataset = tripReports;
      name = 'trip-dispatch-report';
    } else if (activeTab === 'financial') {
      dataset = financialReports;
      name = 'financial-revenue-report';
    } else if (activeTab === 'vendors') {
      dataset = vendorReports;
      name = 'vendor-partner-report';
    } else {
      dataset = driverReports;
      name = 'driver-earnings-report';
    }

    downloadCSV(dataset, name);
    toast.success('CSV Report exported');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Operational Reports & Analytics</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Audit consolidated logs across trip volumes, revenue, vendor performance, and driver settlements
          </p>
        </div>
        <button onClick={handleExport} className="btn-secondary">
          <Download size={16} />
          Export CSV Data
        </button>
      </div>

      {/* Date Filter & Tab Controls */}
      <div className="card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 border-b md:border-b-0 pb-3 md:pb-0">
          {(
            [
              { key: 'trips', label: 'Trip Reports' },
              { key: 'financial', label: 'Financial Summary' },
              { key: 'vendors', label: 'Vendor Performance' },
              { key: 'drivers', label: 'Driver Earnings' },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`px-3 py-1.5 rounded-md text-sm font-semibold transition ${
                activeTab === t.key
                  ? 'bg-primary text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Calendar size={14} />
            <span>Range:</span>
          </div>
          <input
            type="date"
            className="input-field py-1 text-xs w-36"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <span className="text-slate-400">to</span>
          <input
            type="date"
            className="input-field py-1 text-xs w-36"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      {/* Dynamic Content based on active tab */}
      {activeTab === 'trips' && (
        <DataTable
          columns={[
            { key: 'period', header: 'Date', sortable: true },
            { key: 'totalTrips', header: 'Total Trips', sortable: true },
            { key: 'racTrips', header: 'RAC Cabs' },
            { key: 'emergencyTrips', header: 'Emergency' },
            { key: 'outstationTrips', header: 'Outstation' },
            { key: 'packageTrips', header: 'Package' },
            {
              key: 'grossFare',
              header: 'Gross Volume',
              sortable: true,
              render: (r: any) => (
                <span className="font-bold text-slate-900">{formatCurrency(r.grossFare)}</span>
              ),
            },
          ]}
          data={tripReports}
          loading={tripsLoading}
        />
      )}

      {activeTab === 'financial' && (
        <DataTable
          columns={[
            { key: 'period', header: 'Period', sortable: true },
            {
              key: 'grossVolume',
              header: 'Gross Volume',
              sortable: true,
              render: (r: any) => (
                <span className="font-bold text-slate-900">{formatCurrency(r.grossVolume)}</span>
              ),
            },
            {
              key: 'commissionEarned',
              header: 'Platform Commission (10%)',
              render: (r: any) => (
                <span className="font-semibold text-amber-600">{formatCurrency(r.commissionEarned)}</span>
              ),
            },
            {
              key: 'driverPayables',
              header: 'Driver Accruals',
              render: (r: any) => (
                <span className="text-slate-700">{formatCurrency(r.driverPayables)}</span>
              ),
            },
            {
              key: 'payoutsSettled',
              header: 'Settled Payouts',
              render: (r: any) => (
                <span className="font-semibold text-emerald-600">{formatCurrency(r.payoutsSettled)}</span>
              ),
            },
            {
              key: 'pendingPayouts',
              header: 'Pending Payouts',
              render: (r: any) => (
                <span className={`font-semibold ${r.pendingPayouts > 0 ? 'text-red-500' : 'text-slate-400'}`}>
                  {formatCurrency(r.pendingPayouts)}
                </span>
              ),
            },
          ]}
          data={financialReports}
          loading={finLoading}
        />
      )}

      {activeTab === 'vendors' && (
        <DataTable
          columns={[
            {
              key: 'vendorName',
              header: 'Vendor Name',
              sortable: true,
              render: (v: any) => (
                <div>
                  <span className="font-semibold text-slate-900">{v.vendorName}</span>
                  <span className="font-mono text-xs text-slate-400 block">{v.vendorCode}</span>
                </div>
              ),
            },
            { key: 'totalTrips', header: 'Trips Dispatched', sortable: true },
            {
              key: 'totalVolume',
              header: 'Gross Booking GMV',
              sortable: true,
              render: (v: any) => (
                <span className="font-bold text-slate-900">{formatCurrency(v.totalVolume)}</span>
              ),
            },
            {
              key: 'commissionContributed',
              header: 'Commission Paid',
              render: (v: any) => (
                <span className="font-semibold text-amber-600">{formatCurrency(v.commissionContributed)}</span>
              ),
            },
            {
              key: 'walletBalance',
              header: 'Escrow Reserve',
              render: (v: any) => (
                <span className="font-bold text-emerald-600">{formatCurrency(v.walletBalance)}</span>
              ),
            },
          ]}
          data={vendorReports}
          loading={vendorLoading}
        />
      )}

      {activeTab === 'drivers' && (
        <DataTable
          columns={[
            {
              key: 'driverName',
              header: 'Driver & Company',
              sortable: true,
              render: (d: any) => (
                <div>
                  <span className="font-semibold text-slate-900">{d.driverName}</span>
                  <span className="text-xs text-slate-400 block">{d.company}</span>
                </div>
              ),
            },
            { key: 'tripsDone', header: 'Completed', sortable: true },
            {
              key: 'totalEarned',
              header: 'Gross Earnings',
              sortable: true,
              render: (d: any) => (
                <span className="font-bold text-slate-900">{formatCurrency(d.totalEarned)}</span>
              ),
            },
            {
              key: 'paidOut',
              header: 'Disbursed to Bank',
              render: (d: any) => (
                <span className="font-semibold text-emerald-600">{formatCurrency(d.paidOut)}</span>
              ),
            },
            {
              key: 'payable',
              header: 'Pending Accrual',
              render: (d: any) => (
                <span className={`font-semibold ${d.payable > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                  {formatCurrency(d.payable)}
                </span>
              ),
            },
          ]}
          data={driverReports}
          loading={driverLoading}
        />
      )}
    </div>
  );
};
