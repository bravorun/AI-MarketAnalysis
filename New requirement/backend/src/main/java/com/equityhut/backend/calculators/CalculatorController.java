package com.equityhut.backend.calculators;

import com.equityhut.backend.calculators.dto.EmiRequest;
import com.equityhut.backend.calculators.dto.EmiResponse;
import com.equityhut.backend.calculators.dto.SipRequest;
import com.equityhut.backend.calculators.dto.SipResponse;
import com.equityhut.backend.common.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/calculators")
public class CalculatorController {

	private final CalculatorService calculatorService;

	public CalculatorController(CalculatorService calculatorService) {
		this.calculatorService = calculatorService;
	}

	@PostMapping("/sip")
	public ApiResponse<SipResponse> sip(@Valid @RequestBody SipRequest request) {
		return ApiResponse.ok(calculatorService.calculateSip(request));
	}

	@PostMapping("/emi")
	public ApiResponse<EmiResponse> emi(@Valid @RequestBody EmiRequest request) {
		return ApiResponse.ok(calculatorService.calculateEmi(request));
	}
}
