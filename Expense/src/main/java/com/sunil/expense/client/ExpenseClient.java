
package com.sunil.expense.client;

import com.sunil.expense.utility.ResponseStructure;
import lombok.RequiredArgsConstructor;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.time.LocalDate;

@RequiredArgsConstructor
@Component
public class ExpenseClient {

    private final RestClient restClient;

    public BigDecimal getTotalExpenses(
            String token,
            String category,
            LocalDate startDate,
            LocalDate endDate
    ) {

        ResponseStructure<BigDecimal> responseStructure =
                restClient.get()
                        .uri(uriBuilder -> uriBuilder
                                .path("/api/v1/expose/summary")
                                .queryParam("category", category)
                                .queryParam("startDate", startDate)
                                .queryParam("endDate", endDate)
                                .build())
                        .header("Authorization", "Bearer " + token)
                        .retrieve()
                        .body(new ParameterizedTypeReference<ResponseStructure<BigDecimal>>() {});

        if (responseStructure == null ||
                responseStructure.getData() == null) {
            throw new IllegalArgumentException(
                    "Unable to retrieve expense summary"
            );
        }

        return responseStructure.getData();
    }
}
