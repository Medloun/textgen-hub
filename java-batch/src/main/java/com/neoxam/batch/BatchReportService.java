package com.neoxam.batch;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/**
 * Service de traitement par lot des rapports — module Java de TextGen Hub.
 *
 * Bug #5 (volet Java) corrigé : aggregateTotal() arrondit désormais chaque
 * montant à 2 décimales (BigDecimal, RoundingMode.HALF_UP) avant de les
 * sommer, exactement comme renderPlainText affiche chaque ligne. Le total
 * correspond donc toujours à la somme des lignes telles qu'affichées dans
 * le rapport, et l'arithmétique décimale exacte de BigDecimal élimine par
 * ailleurs toute dérive liée à la représentation binaire des doubles.
 */
public class BatchReportService {

    public double aggregateTotal(List<ReportLine> lines) {
        BigDecimal total = BigDecimal.ZERO;
        for (ReportLine line : lines) {
            total = total.add(roundToCents(line.getAmount()));
        }
        return total.doubleValue();
    }

    private static BigDecimal roundToCents(double amount) {
        return BigDecimal.valueOf(amount).setScale(2, RoundingMode.HALF_UP);
    }

    public String renderPlainText(String reportTitle, List<ReportLine> lines) {
        StringBuilder sb = new StringBuilder();
        sb.append("=== ").append(reportTitle).append(" ===\n");
        for (ReportLine line : lines) {
            sb.append(String.format("%s: %.2f %s%n", line.getLabel(), line.getAmount(), "\u20AC"));
        }
        sb.append(String.format("TOTAL: %.2f %s", aggregateTotal(lines), "\u20AC"));
        return sb.toString();
    }
}
