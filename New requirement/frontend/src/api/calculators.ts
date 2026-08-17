import { api } from './client';
import type { EmiResult, SipResult } from './types';

interface Envelope<T> {
  data: T;
}

export async function calculateSip(monthlyInvestment: number, annualReturnPercent: number, years: number): Promise<SipResult> {
  const res = await api.post<Envelope<SipResult>>('/calculators/sip', { monthlyInvestment, annualReturnPercent, years });
  return res.data.data;
}

export async function calculateEmi(loanAmount: number, annualInterestRate: number, tenureYears: number): Promise<EmiResult> {
  const res = await api.post<Envelope<EmiResult>>('/calculators/emi', { loanAmount, annualInterestRate, tenureYears });
  return res.data.data;
}
