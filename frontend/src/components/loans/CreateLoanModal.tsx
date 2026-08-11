"use client";

import { FormEvent, useState } from "react";
import { Loan, LoanStatus, LoanType } from "@/types/loan";
import { createLoan } from "@/lib/api";

interface CreateLoanModalProps {
  onClose: () => void;
  onCreated: (loanId: string) => void;
}

const LOAN_TYPES: LoanType[] = ["Personal Loan", "Home Loan", "Auto Loan", "Business Loan", "Education Loan"];
const STATUSES: LoanStatus[] = ["Approved", "Pending", "Rejected"];

interface FormState {
  id: string;
  customerName: string;
  loanType: LoanType;
  amount: string;
  interestRate: string;
  status: LoanStatus;
  applicationDate: string;
}

const initialFormState: FormState = {
  id: "",
  customerName: "",
  loanType: "Personal Loan",
  amount: "",
  interestRate: "",
  status: "Pending",
  applicationDate: "",
};

type FieldErrors = Partial<Record<keyof FormState, string>>;

/**
 * Simple modal form for creating a loan. Rendered only from the Loans page
 * (never from LoanExplorer, which is shared with the Dashboard).
 */
export default function CreateLoanModal({ onClose, onCreated }: CreateLoanModalProps) {
  const [form, setForm] = useState<FormState>(initialFormState);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function validate(): boolean {
    const errors: FieldErrors = {};

    if (!form.id.trim()) errors.id = "Loan ID is required.";
    if (!form.customerName.trim()) errors.customerName = "Customer name is required.";
    if (!form.applicationDate) errors.applicationDate = "Application date is required.";

    const amountValue = Number(form.amount);
    if (!form.amount || Number.isNaN(amountValue) || amountValue <= 0) {
      errors.amount = "Amount must be a positive number.";
    }

    const interestValue = Number(form.interestRate);
    if (form.interestRate === "" || Number.isNaN(interestValue) || interestValue < 0) {
      errors.interestRate = "Interest rate must be zero or greater.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    if (!validate()) return;

    const loan: Loan = {
      id: form.id.trim(),
      customerName: form.customerName.trim(),
      loanType: form.loanType,
      amount: Number(form.amount),
      interestRate: Number(form.interestRate),
      status: form.status,
      applicationDate: form.applicationDate,
    };

    setSubmitting(true);
    try {
      const created = await createLoan(loan);
      onCreated(created.id);
    } catch (err) {
      // Keep the form values so the user can correct and resubmit.
      setSubmitError(err instanceof Error ? err.message : "Unable to create the loan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl bg-white p-6 shadow-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">Add Loan</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {submitError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">
              {submitError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-500">Loan ID</label>
              <input
                type="text"
                value={form.id}
                onChange={(e) => updateField("id", e.target.value)}
                placeholder="LN-1013"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              {fieldErrors.id && <p className="mt-1 text-xs text-rose-600">{fieldErrors.id}</p>}
            </div>

            <div>
              <label className="text-xs font-medium text-slate-500">Customer Name</label>
              <input
                type="text"
                value={form.customerName}
                onChange={(e) => updateField("customerName", e.target.value)}
                placeholder="Customer name"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              {fieldErrors.customerName && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.customerName}</p>
              )}
            </div>

            <div>
              <label className="text-xs font-medium text-slate-500">Loan Type</label>
              <select
                value={form.loanType}
                onChange={(e) => updateField("loanType", e.target.value as LoanType)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {LOAN_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-500">Status</label>
              <select
                value={form.status}
                onChange={(e) => updateField("status", e.target.value as LoanStatus)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-500">Amount (INR)</label>
              <input
                type="number"
                value={form.amount}
                onChange={(e) => updateField("amount", e.target.value)}
                placeholder="500000"
                min="0"
                step="1"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              {fieldErrors.amount && <p className="mt-1 text-xs text-rose-600">{fieldErrors.amount}</p>}
            </div>

            <div>
              <label className="text-xs font-medium text-slate-500">Interest Rate (%)</label>
              <input
                type="number"
                value={form.interestRate}
                onChange={(e) => updateField("interestRate", e.target.value)}
                placeholder="9.5"
                min="0"
                step="0.01"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              {fieldErrors.interestRate && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.interestRate}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-slate-500">Application Date</label>
              <input
                type="date"
                value={form.applicationDate}
                onChange={(e) => updateField("applicationDate", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              {fieldErrors.applicationDate && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.applicationDate}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Creating..." : "Create Loan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
