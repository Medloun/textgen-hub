package com.neoxam.batch;

import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

/**
 * Génération d'un rapport de synthèse en texte brut à partir d'une liste
 * de lignes { label, amount } — portage Java du service TypeScript
 * src/services/summary.service.ts (voir specs/rapport-synthese.md).
 *
 * Service indépendant de BatchReportService/ReportLine : pas de dépendance
 * au Bug #5 (dérive d'arrondi), réservé au module de débogage.
 */
public class SummaryService {

    private static final String DEFAULT_TITLE = "RAPPORT DE SYNTHÈSE";

    public double computeTotal(List<SummaryLine> lines) {
        return lines.stream().mapToDouble(SummaryLine::getAmount).sum();
    }

    public String generateSummary(List<SummaryLine> lines, String title) {
        String usedTitle = title != null ? title : DEFAULT_TITLE;
        String body = lines.stream()
                .map(l -> String.format(Locale.ROOT, "%s: %.2f €", l.getLabel(), l.getAmount()))
                .collect(Collectors.joining("\n"));
        return String.format(Locale.ROOT, "=== %s ===\n%s\nTOTAL: %.2f €", usedTitle, body, computeTotal(lines));
    }

    public String generateSummary(List<SummaryLine> lines) {
        return generateSummary(lines, DEFAULT_TITLE);
    }
}
