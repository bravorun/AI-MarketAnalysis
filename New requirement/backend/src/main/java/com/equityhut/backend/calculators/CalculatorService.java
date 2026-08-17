package com.equityhut.backend.calculators;

import com.equityhut.backend.calculators.dto.EmiRequest;
import com.equityhut.backend.calculators.dto.EmiResponse;
import com.equityhut.backend.calculators.dto.SipRequest;
import com.equityhut.backend.calculators.dto.SipResponse;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;

/** Pure calculation logic, no I/O — safe to run without authentication (REQUIREMENTS.md §6.7). */
@Service
public class CalculatorService {

	private static final MathContext MC = new MathContext(20);

	public SipResponse calculateSip(SipRequest request) {
		int months = request.years() * 12;
		BigDecimal monthlyRate = request.annualReturnPercent()
				.divide(BigDecimal.valueOf(1200), MC);

		BigDecimal investedAmount = request.monthlyInvestment().multiply(BigDecimal.valueOf(months));

		BigDecimal totalCorpus;
		if (monthlyRate.compareTo(BigDecimal.ZERO) == 0) {
			totalCorpus = investedAmount;
		} else {
			BigDecimal onePlusR = BigDecimal.ONE.add(monthlyRate);
			BigDecimal compounded = onePlusR.pow(months, MC);
			totalCorpus = request.monthlyInvestment()
					.multiply(compounded.subtract(BigDecimal.ONE))
					.divide(monthlyRate, MC)
					.multiply(onePlusR);
		}

		BigDecimal estimatedGain = totalCorpus.subtract(investedAmount);

		return new SipResponse(
				investedAmount.setScale(2, RoundingMode.HALF_UP),
				estimatedGain.setScale(2, RoundingMode.HALF_UP),
				totalCorpus.setScale(2, RoundingMode.HALF_UP)
		);
	}

	public EmiResponse calculateEmi(EmiRequest request) {
		int months = request.tenureYears() * 12;
		BigDecimal monthlyRate = request.annualInterestRate().divide(BigDecimal.valueOf(1200), MC);

		BigDecimal monthlyEmi;
		if (monthlyRate.compareTo(BigDecimal.ZERO) == 0) {
			monthlyEmi = request.loanAmount().divide(BigDecimal.valueOf(months), MC);
		} else {
			BigDecimal onePlusR = BigDecimal.ONE.add(monthlyRate);
			BigDecimal compounded = onePlusR.pow(months, MC);
			monthlyEmi = request.loanAmount()
					.multiply(monthlyRate)
					.multiply(compounded)
					.divide(compounded.subtract(BigDecimal.ONE), MC);
		}

		BigDecimal totalPayment = monthlyEmi.multiply(BigDecimal.valueOf(months));
		BigDecimal totalInterest = totalPayment.subtract(request.loanAmount());

		return new EmiResponse(
				monthlyEmi.setScale(2, RoundingMode.HALF_UP),
				totalInterest.setScale(2, RoundingMode.HALF_UP),
				totalPayment.setScale(2, RoundingMode.HALF_UP)
		);
	}
}
