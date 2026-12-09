import React, { useMemo, useState } from 'react';
import { CreditCard, Printer, Receipt, Search, X } from 'lucide-react';
import { api } from '../lib/api.ts';
import type { Course, FeePayment, FeeRecord, Student, UserRole } from '../types.ts';

interface FeesManagementProps {
  fees: FeeRecord[];
  students: Student[];
  courses: Course[];
  userRole: UserRole;
  onRefresh: () => Promise<void>;
}

export const FeesManagement: React.FC<FeesManagementProps> = ({
  fees,
  students,
  courses,
  userRole,
  onRefresh,
}) => {
  const [subTab, setSubTab] = useState<'ledger' | 'history'>('ledger');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [payingFee, setPayingFee] = useState<FeeRecord | null>(null);
  const [payAmount, setPayAmount] = useState(0);
  const [payMethod, setPayMethod] = useState<'Bank Transfer' | 'Card' | 'Cash' | 'UPI'>('Bank Transfer');
  const [payNote, setPayNote] = useState('');
  const [activeReceipt, setActiveReceipt] = useState<{ payment: FeePayment; fee: FeeRecord } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isAdmin = userRole === 'admin';
  const studentMap = useMemo(() => new Map(students.map((s) => [s.id, s])), [students]);
  const courseMap = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses]);

  const totals = useMemo(() => {
    const total = fees.reduce((sum, f) => sum + f.totalFee, 0);
    const paid = fees.reduce((sum, f) => sum + f.paidAmount, 0);
    const pending = fees.reduce((sum, f) => sum + f.pendingAmount, 0);
    return { total, paid, pending };
  }, [fees]);

  const filteredFees = useMemo(() => {
    const q = search.toLowerCase().trim();
    return fees.filter((f) => {
      const stu = studentMap.get(f.studentId);
      const matchesQ =
        !q ||
        Boolean(stu?.fullName.toLowerCase().includes(q)) ||
        Boolean(stu?.studentCode.toLowerCase().includes(q));
      const matchesStatus = !statusFilter || f.status === statusFilter;
      return matchesQ && matchesStatus;
    });
  }, [fees, studentMap, search, statusFilter]);

  const allPayments = useMemo(() => {
    const list: Array<{ payment: FeePayment; fee: FeeRecord }> = [];
    for (const fee of fees) {
      for (const p of fee.payments) {
        list.push({ payment: p, fee });
      }
    }
    return list.sort((a, b) => b.payment.paymentDate.localeCompare(a.payment.paymentDate));
  }, [fees]);

  function openPaymentModal(fee: FeeRecord) {
    setPayingFee(fee);
    setPayAmount(fee.pendingAmount);
    setPayMethod('Bank Transfer');
    setPayNote('Tuition fee installment');
    setError('');
  }

  async function handleRecordPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!payingFee) return;
    setSaving(true);
    setError('');
    try {
      const res = await api.recordFeePayment(payingFee.id, {
        amount: payAmount,
        method: payMethod,
        referenceNote: payNote,
      });
      await onRefresh();
      setPayingFee(null);
      setActiveReceipt({ payment: res.receipt, fee: res.fee });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to record payment.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Totals Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="text-xs text-slate-500">Total Billed Fees</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            ${totals.total.toLocaleString()}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="text-xs text-slate-500">Total Paid</div>
          <div className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            ${totals.paid.toLocaleString()}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="text-xs text-slate-500">Pending Fees</div>
          <div className="mt-1 font-mono text-2xl font-bold text-amber-700 tabular-nums">
            ${totals.pending.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Filter & View Switcher */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setSubTab('ledger')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              subTab === 'ledger' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Student Fee Ledger
          </button>
          <button
            type="button"
            onClick={() => setSubTab('history')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              subTab === 'history' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Payment History &amp; Receipts
          </button>
        </div>

        {subTab === 'ledger' && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student name or ID..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Partial">Partial</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        )}
      </div>

      {subTab === 'ledger' ? (
        <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4 text-right">Total Fee</th>
                  <th className="py-3 px-4 text-right">Paid</th>
                  <th className="py-3 px-4 text-right">Pending</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredFees.map((fee) => {
                  const stu = studentMap.get(fee.studentId);
                  const course = stu ? courseMap.get(stu.courseId) : undefined;
                  const latestPayment = fee.payments[0];
                  return (
                    <tr key={fee.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{stu?.fullName ?? 'Student'}</div>
                        <div className="font-mono text-xs text-blue-700">{stu?.studentCode ?? ''}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">{course?.code ?? '—'}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                        ${fee.totalFee.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700 font-medium">
                        ${fee.paidAmount.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-amber-700 font-medium">
                        ${fee.pendingAmount.toLocaleString()}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-xs font-semibold ${
                            fee.status === 'Paid'
                              ? 'text-emerald-700'
                              : fee.status === 'Partial'
                                ? 'text-blue-700'
                                : 'text-amber-700'
                          }`}
                        >
                          {fee.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          {isAdmin && fee.pendingAmount > 0 && (
                            <button
                              type="button"
                              onClick={() => openPaymentModal(fee)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md cursor-pointer"
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                              <span>Collect</span>
                            </button>
                          )}
                          {latestPayment && (
                            <button
                              type="button"
                              onClick={() => setActiveReceipt({ payment: latestPayment, fee })}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
                            >
                              <Receipt className="w-3.5 h-3.5" />
                              <span>Receipt</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Receipt No.</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allPayments.map(({ payment, fee }) => {
                  const stu = studentMap.get(payment.studentId);
                  return (
                    <tr key={payment.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-blue-700">
                        {payment.receiptNumber}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900">{stu?.fullName ?? 'Student'}</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-600">{payment.paymentDate}</td>
                      <td className="py-3 px-4 text-xs text-slate-700">{payment.method}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-emerald-700">
                        ${payment.amount.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setActiveReceipt({ payment, fee })}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-md cursor-pointer"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          <span>View Receipt</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Collect Payment Modal */}
      {payingFee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="font-display font-bold text-slate-900">Record Fee Payment</h3>
              <button
                type="button"
                onClick={() => setPayingFee(null)}
                className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleRecordPayment} className="p-6 space-y-4">
              {error && <div className="p-3 rounded-lg bg-red-50 text-xs text-red-700">{error}</div>}
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <div className="font-semibold text-slate-900">
                  {studentMap.get(payingFee.studentId)?.fullName}
                </div>
                <div className="text-slate-600 mt-0.5">
                  Pending Balance:{' '}
                  <strong className="font-mono text-amber-700">${payingFee.pendingAmount.toLocaleString()}</strong>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Payment Amount ($) *</label>
                <input
                  type="number"
                  required
                  step="any"
                  min={0.01}
                  max={payingFee.pendingAmount}
                  value={payAmount}
                  onChange={(e) => setPayAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Payment Method</label>
                <select
                  value={payMethod}
                  onChange={(e) =>
                    setPayMethod(e.target.value as 'Bank Transfer' | 'Card' | 'Cash' | 'UPI')
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Card">Card</option>
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Reference Note</label>
                <input
                  type="text"
                  value={payNote}
                  onChange={(e) => setPayNote(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setPayingFee(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  {saving ? 'Recording...' : 'Confirm Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Official Fee Receipt Modal */}
      {activeReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="no-print px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <span className="text-xs font-semibold text-slate-700">Official Tuition Fee Receipt</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 rounded-md cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Receipt</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveReceipt(null)}
                  className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-start justify-between border-b border-slate-200 pb-4">
                <div>
                  <div className="font-display font-bold text-lg text-blue-900">Student Management System</div>
                  <div className="text-xs text-slate-500">Accounts &amp; Bursar Office · Academic Year {activeReceipt.fee.academicYear}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-xs font-bold text-blue-700">
                    {activeReceipt.payment.receiptNumber}
                  </div>
                  <div className="font-mono text-xs text-slate-500">{activeReceipt.payment.paymentDate}</div>
                </div>
              </div>

              {(() => {
                const stu = studentMap.get(activeReceipt.payment.studentId);
                const crs = stu ? courseMap.get(stu.courseId) : undefined;
                return (
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500">Received From:</span>{' '}
                      <strong className="text-slate-900">{stu?.fullName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Student ID:</span>{' '}
                      <strong className="font-mono text-blue-700">{stu?.studentCode}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Program:</span>{' '}
                      <span className="text-slate-800">{crs?.name}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Payment Method:</span>{' '}
                      <span className="text-slate-800">{activeReceipt.payment.method}</span>
                    </div>
                  </div>
                );
              })()}

              <table className="w-full text-xs border border-slate-200">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3 text-left">Fee Component</th>
                    <th className="py-2 px-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-2 px-3">Annual Tuition Fee</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      ${activeReceipt.fee.tuitionFee.toLocaleString()}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3">Examination &amp; Assessment Fee</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      ${activeReceipt.fee.examFee.toLocaleString()}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3">Library &amp; Digital Resources</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      ${activeReceipt.fee.libraryFee.toLocaleString()}
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="p-4 rounded-lg bg-blue-50 border border-blue-200 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-blue-900 font-medium">Amount Paid (This Receipt)</span>
                  <span className="font-mono font-bold text-blue-900 text-sm tabular-nums">
                    ${activeReceipt.payment.amount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Total Paid to Date</span>
                  <span className="font-mono tabular-nums">${activeReceipt.fee.paidAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Remaining Balance</span>
                  <span className="font-mono font-semibold text-amber-700 tabular-nums">
                    ${activeReceipt.fee.pendingAmount.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="text-[11px] text-slate-500">
                Note: {activeReceipt.payment.referenceNote}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
