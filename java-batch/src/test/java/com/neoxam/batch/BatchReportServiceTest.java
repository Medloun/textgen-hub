package com.neoxam.batch;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Suite de tests volontairement incomplète (comme tests/invoice.service.test.ts
 * côté TypeScript) : seule la mise en forme est couverte à l'origine.
 * aggregateTotal() n'est couvert par aucun test — à corriger dans le lab de
 * débogage dédié.
 */
class BatchReportServiceTest {

    private final BatchReportService service = new BatchReportService();

    @Test
    void renderPlainTextContientLeTitreEtLesLignes() {
        List<ReportLine> lines = List.of(
                new ReportLine("Ventes", 1200.50),
                new ReportLine("Services", 340.00)
        );

        String result = service.renderPlainText("RAPPORT JOURNALIER", lines);

        assertTrue(result.contains("RAPPORT JOURNALIER"));
        assertTrue(result.contains("Ventes"));
        assertTrue(result.contains("Services"));
    }

    /**
     * Reproduction du Bug #5 (dérive d'arrondi) : chaque ligne du rapport est
     * affichée arrondie à 2 décimales (%.2f dans renderPlainText), mais
     * aggregateTotal() cumule les montants BRUTS (jusqu'à 3 décimales, comme
     * le produirait un calcul de taux/prorata amont) avant de n'arrondir que
     * le total final. Le total affiché diverge alors de quelques centimes
     * par rapport à la somme que l'on obtient en additionnant les lignes
     * telles qu'affichées — le symptôme rapporté ("écart de quelques
     * centimes sur un rapport de beaucoup de lignes").
     *
     * Génération déterministe (générateur congruentiel linéaire à seed fixe)
     * pour une reproduction reproductible sans dépendre de valeurs figées.
     */
    @Test
    void aggregateTotalDeriveDeQuelquesCentimesSurBeaucoupDeLignes() {
        long seed = 7;
        int n = 500;
        List<ReportLine> lines = new ArrayList<>();
        // Référence indépendante : BigDecimal sur chaque montant, pas de
        // multiplication flottante par 100 (qui souffrirait du même biais
        // que celui qu'on cherche à détecter).
        BigDecimal sumOfRoundedLines = BigDecimal.ZERO;

        for (int i = 0; i < n; i++) {
            seed = (seed * 9301 + 49297) % 233280;
            double rand = seed / 233280.0;
            double amount = Math.round(rand * 100000) / 1000.0; // 3 décimales, 0 à 100.000
            lines.add(new ReportLine("Ligne " + i, amount));
            sumOfRoundedLines = sumOfRoundedLines.add(
                    BigDecimal.valueOf(amount).setScale(2, RoundingMode.HALF_UP));
        }
        double expectedTotal = sumOfRoundedLines.setScale(2, RoundingMode.HALF_UP).doubleValue();

        double actualTotal = BigDecimal.valueOf(service.aggregateTotal(lines))
                .setScale(2, RoundingMode.HALF_UP)
                .doubleValue();

        // Échoue tant que le Bug #5 n'est pas corrigé : le total calculé
        // diverge de la somme des lignes telles qu'affichées dans le rapport.
        assertEquals(expectedTotal, actualTotal, 0.0,
                "Le total du rapport doit correspondre à la somme des lignes affichées (arrondies à 2 décimales)");
    }
}
