
package com.example.budget.client;

import com.example.budget.utility.ResponseStructure;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.time.LocalDate;

@Component
public class ExpenseClient {

    private final RestClient restClient;

    public ExpenseClient(
            RestClient.Builder builder,
            @Value("${services.expense.base-url}") String baseUrl) {

        this.restClient = builder
                .baseUrl(baseUrl)
                .build();
    }

    public BigDecimal getTotalExpenses(
            String category,
            LocalDate startDate,
            LocalDate endDate,
            String token) {

        ResponseStructure<BigDecimal> response = restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/api/v1/expenses/summary")
                        .queryParam("category", category)
                        .queryParam("startDate", startDate)
                        .queryParam("endDate", endDate)
                        .build())
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                .retrieve()
                .body(new ParameterizedTypeReference<ResponseStructure<BigDecimal>>() {});
        if (response == null || response.getData() == null) {
            throw new IllegalStateException(
                    "Expense Service returned an empty spending summary"
            );
        }

        return response.getData();
    }
}
