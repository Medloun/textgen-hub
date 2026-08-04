package com.neoxam.batch;

/**
 * Une ligne de rapport de synthèse { label, amount }.
 *
 * Type volontairement indépendant de ReportLine : ReportLine est utilisé par
 * BatchReportService, qui porte le Bug #5 (dérive d'arrondi en double,
 * réservé au module de débogage). SummaryLine évite tout couplage à cette
 * classe défectueuse, à l'image de SummaryLine côté TypeScript
 * (src/services/summary.service.ts) qui est indépendant de ReportLine.ts.
 */
public class SummaryLine {

    private final String label;
    private final double amount;

    public SummaryLine(String label, double amount) {
        this.label = label;
        this.amount = amount;
    }

    public String getLabel() {
        return label;
    }

    public double getAmount() {
        return amount;
    }
}
