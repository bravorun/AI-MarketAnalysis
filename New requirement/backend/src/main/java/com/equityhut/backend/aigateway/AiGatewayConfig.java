package com.equityhut.backend.aigateway;

import com.equityhut.backend.aigateway.exception.AiThrottleException;
import com.equityhut.backend.config.AiGatewayProperties;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Lazy;
import org.springframework.retry.backoff.ExponentialBackOffPolicy;
import org.springframework.retry.policy.SimpleRetryPolicy;
import org.springframework.retry.support.RetryTemplate;

import java.util.Map;

@Configuration
public class AiGatewayConfig {

	/**
	 * {@code @Lazy} here (paired with the {@code @Lazy} injection point in
	 * {@link AiGatewayServiceImpl}) so missing/invalid AWS Bedrock credentials only fail the
	 * first actual AI Gateway call (caught and degraded, per ARCHITECTURE.md §5) instead of
	 * preventing the whole application from starting. {@code ChatClient.builder(chatModel)}
	 * itself calls into the model, so deferring the {@code ChatModel} injection alone is not
	 * enough — this whole bean's creation must be deferred.
	 */
	@Bean
	@Lazy
	public ChatClient aiChatClient(ChatModel chatModel) {
		return ChatClient.builder(chatModel).build();
	}

	/** Retries only {@link AiThrottleException} (FR-AI-04) with exponential backoff, up to configured attempts. */
	@Bean
	public RetryTemplate aiRetryTemplate(AiGatewayProperties properties) {
		RetryTemplate template = new RetryTemplate();

		SimpleRetryPolicy retryPolicy = new SimpleRetryPolicy(
				properties.maxRetries() + 1,
				Map.of(AiThrottleException.class, true));
		template.setRetryPolicy(retryPolicy);

		ExponentialBackOffPolicy backOffPolicy = new ExponentialBackOffPolicy();
		backOffPolicy.setInitialInterval(properties.initialBackoffMs());
		backOffPolicy.setMultiplier(2.0);
		template.setBackOffPolicy(backOffPolicy);

		return template;
	}
}
