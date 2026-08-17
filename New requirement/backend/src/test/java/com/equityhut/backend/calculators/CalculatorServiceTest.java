package com.equityhut.backend.calculators;

import com.equityhut.backend.calculators.dto.EmiRequest;
import com.equityhut.backend.calculators.dto.SipRequest;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;

class CalculatorServiceTest {

	private final CalculatorService service = new CalculatorService();

	@Test
	void sipInvestedAmountIsMonthlyInvestmentTimesMonths() {
		var request = new SipRequest(BigDecimal.valueOf(10_000), BigDecimal.valueOf(12), 10);
		var response = service.calculateSip(request);

		assertThat(response.investedAmount()).isEqualByComparingTo("1200000.00");
		assertThat(response.totalCorpus()).isGreaterThan(response.investedAmount());
		assertThat(response.estimatedGain()).isEqualByComparingTo(response.totalCorpus().subtract(response.investedAmount()));
	}

	@Test
	void sipWithZeroReturnJustReturnsInvestedAmount() {
		var request = new SipRequest(BigDecimal.valueOf(5_000), BigDecimal.ZERO, 5);
		var response = service.calculateSip(request);

		assertThat(response.totalCorpus()).isEqualByComparingTo(response.investedAmount());
		assertThat(response.estimatedGain()).isEqualByComparingTo(BigDecimal.ZERO);
	}

	@Test
	void emiTotalPaymentIsConsistentWithMonthlyEmiAndInterest() {
		var request = new EmiRequest(BigDecimal.valueOf(2_500_000), BigDecimal.valueOf(8.5), 20);
		var response = service.calculateEmi(request);

		BigDecimal approxTotal = response.monthlyEmi().multiply(BigDecimal.valueOf(240));
		assertThat(response.totalPayment()).isCloseTo(approxTotal, org.assertj.core.data.Percentage.withPercentage(0.01));
		assertThat(response.totalInterest()).isEqualByComparingTo(response.totalPayment().subtract(request.loanAmount()));
		assertThat(response.totalPayment()).isGreaterThan(request.loanAmount());
	}
}
