package com.neoxam.batch;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * Tests du portage Java de generateSummary/computeTotal
 * (voir specs/rapport-synthese.md et tests/summary.service.test.ts).
 */
class SummaryServiceTest {

    private final SummaryService service = new SummaryService();

    @Test
    void genereUnTexteDeSyntheseAvecTitreLignesEtTotal() {
        List<SummaryLine> lines = List.of(
                new SummaryLine("Ventes", 1200.5),
                new SummaryLine("Services", 340)
        );

        assertEquals(
                "=== RAPPORT TEST ===\nVentes: 1200.50 €\nServices: 340.00 €\nTOTAL: 1540.50 €",
                service.generateSummary(lines, "RAPPORT TEST")
        );
    }

    @Test
    void utiliseUnTitreParDefautQuandAucunNestFourni() {
        List<SummaryLine> lines = List.of(new SummaryLine("Ventes", 100));

        assertEquals(
                "=== RAPPORT DE SYNTHÈSE ===\nVentes: 100.00 €\nTOTAL: 100.00 €",
                service.generateSummary(lines)
        );
    }

    @Test
    void gereUneListeVideAvecUnTotalA0() {
        assertEquals(
                "=== RAPPORT VIDE ===\n\nTOTAL: 0.00 €",
                service.generateSummary(List.of(), "RAPPORT VIDE")
        );
    }

    @Test
    void additionneLesMontantsDeToutesLesLignes() {
        List<SummaryLine> lines = List.of(
                new SummaryLine("A", 10.5),
                new SummaryLine("B", 4.5),
                new SummaryLine("C", 5)
        );

        assertEquals(20, service.computeTotal(lines));
    }
}
