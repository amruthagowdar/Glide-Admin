import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../lib/api';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { PlatformSetting } from '../types';
import { Settings as SettingsIcon, Save, ShieldAlert, Sliders, Database, BellRing } from 'lucide-react';
import toast from 'react-hot-toast';

export const Settings: React.FC = () => {
  const queryClient = useQueryClient();

  const [settingsState, setSettingsState] = useState({
    commissionRate: '10',
    payoutSchedule: 'DAILY',
    minWalletThreshold: '5000',
    cancellationPenalty: '150',
    platformName: 'Chalo B2B Transport',
    supportEmail: 'ops@chalo.com',
  });

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [pendingChange, setPendingChange] = useState<{ key: string; value: string } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['platformSettings'],
    queryFn: () => adminApi.getSettings(),
  });

  const updateMutation = useMutation({
    mutationFn: ({ key, value }: { key: string; value: string }) =>
      adminApi.updateSetting(key, { value }),
    onSuccess: () => {
      toast.success('Platform setting updated and audited');
      queryClient.invalidateQueries({ queryKey: ['platformSettings'] });
      setIsConfirmOpen(false);
      setPendingChange(null);
    },
  });

  const handleSave = (key: string, value: string) => {
    setPendingChange({ key, value });
    setIsConfirmOpen(true);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Platform Configuration</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Global operational constraints, automated payout triggers, and escrow rules
          </p>
        </div>
      </div>

      <div className="p-4 bg-amber-50 border-l-4 border-amber-500 rounded-r-lg text-xs text-amber-800 flex items-start gap-2.5">
        <ShieldAlert size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
        <span>
          Modifying global platform parameters requires confirmation. All revisions are logged with
          actor credentials to the immutable platform audit ledger.
        </span>
      </div>

      <div className="space-y-6">
        {/* Marketplace Financials */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-border pb-3">
            <Sliders size={18} className="text-amber-500" />
            <h3 className="section-title">Marketplace Financial Rules</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Default Commission Take Rate (%)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  className="input-field"
                  value={settingsState.commissionRate}
                  onChange={(e) =>
                    setSettingsState({ ...settingsState, commissionRate: e.target.value })
                  }
                />
                <button
                  onClick={() => handleSave('commissionRate', settingsState.commissionRate)}
                  className="btn-secondary"
                >
                  <Save size={14} />
                  Save
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Applies globally across RAC, Emergency, and Outstation dispatches.
              </p>
            </div>

            <div>
              <label className="label">Minimum Vendor Wallet Balance (₹)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  className="input-field"
                  value={settingsState.minWalletThreshold}
                  onChange={(e) =>
                    setSettingsState({ ...settingsState, minWalletThreshold: e.target.value })
                  }
                />
                <button
                  onClick={() =>
                    handleSave('minWalletThreshold', settingsState.minWalletThreshold)
                  }
                  className="btn-secondary"
                >
                  <Save size={14} />
                  Save
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Vendors receive automatic low balance alerts below this value.
              </p>
            </div>
          </div>
        </div>

        {/* Banking and Payouts */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-border pb-3">
            <Database size={18} className="text-blue-500" />
            <h3 className="section-title">Automated Banking Disbursement Schedule</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Driver Payout Frequency</label>
              <div className="flex gap-2">
                <select
                  className="select-field"
                  value={settingsState.payoutSchedule}
                  onChange={(e) =>
                    setSettingsState({ ...settingsState, payoutSchedule: e.target.value })
                  }
                >
                  <option value="IMMEDIATE">Instant on Trip Completion</option>
                  <option value="DAILY">Daily End-of-Day Batch (23:00 IST)</option>
                  <option value="WEEKLY">Weekly (Monday 06:00 IST)</option>
                </select>
                <button
                  onClick={() => handleSave('payoutSchedule', settingsState.payoutSchedule)}
                  className="btn-secondary"
                >
                  <Save size={14} />
                  Save
                </button>
              </div>
            </div>

            <div>
              <label className="label">Cancellation Fee Penalty (₹)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  className="input-field"
                  value={settingsState.cancellationPenalty}
                  onChange={(e) =>
                    setSettingsState({ ...settingsState, cancellationPenalty: e.target.value })
                  }
                />
                <button
                  onClick={() =>
                    handleSave('cancellationPenalty', settingsState.cancellationPenalty)
                  }
                  className="btn-secondary"
                >
                  <Save size={14} />
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Platform Identity */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-border pb-3">
            <BellRing size={18} className="text-emerald-500" />
            <h3 className="section-title">Identity & Support Routing</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Platform Brand Name</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  className="input-field"
                  value={settingsState.platformName}
                  onChange={(e) =>
                    setSettingsState({ ...settingsState, platformName: e.target.value })
                  }
                />
                <button
                  onClick={() => handleSave('platformName', settingsState.platformName)}
                  className="btn-secondary"
                >
                  <Save size={14} />
                  Save
                </button>
              </div>
            </div>

            <div>
              <label className="label">Escalation Support Email</label>
              <div className="flex gap-2">
                <input
                  type="email"
                  className="input-field"
                  value={settingsState.supportEmail}
                  onChange={(e) =>
                    setSettingsState({ ...settingsState, supportEmail: e.target.value })
                  }
                />
                <button
                  onClick={() => handleSave('supportEmail', settingsState.supportEmail)}
                  className="btn-secondary"
                >
                  <Save size={14} />
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => {
          if (pendingChange) {
            updateMutation.mutate(pendingChange);
          }
        }}
        title="Confirm Platform Setting Modification"
        message={`Are you sure you want to update "${pendingChange?.key}" to "${pendingChange?.value}"? This action will immediately affect live platform transactions.`}
        confirmLabel="Confirm Modification"
        variant="warning"
        loading={updateMutation.isPending}
      />
    </div>
  );
};
