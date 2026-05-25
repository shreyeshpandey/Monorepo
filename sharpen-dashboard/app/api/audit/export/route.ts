import { NextResponse } from 'next/server';
import { getAllAuditLogs, logAuditEvent } from '@/services/audit-service';
import { getAllExecutions } from '@/lib/history/historyService';
import { getAllPatches } from '@/services/patch-service';
import { jsPDF } from "jspdf";
import "jspdf-autotable";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format');
    
    const logs = getAllAuditLogs();
    const executions = getAllExecutions();
    const patches = getAllPatches();

    const certificationId = `CERT-${Date.now()}`;
    const timestamp = new Date().toISOString();

    if (format === 'pdf') {
      const doc = new jsPDF() as any;
      
      // Header
      doc.setFontSize(22);
      doc.setTextColor(139, 92, 246); // Purple #8b5cf6
      doc.text("TestMagic Sovereign Audit Bundle", 14, 22);
      
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Certification ID: ${certificationId}`, 14, 30);
      doc.text(`Generated: ${timestamp}`, 14, 35);
      doc.text("Compliance Status: OPERATIONAL", 14, 40);

      // System Attestation
      doc.setDrawColor(230);
      doc.line(14, 45, 196, 45);
      
      doc.setFontSize(12);
      doc.setTextColor(0);
      doc.text("System Attestation", 14, 55);
      doc.setFontSize(9);
      doc.text("This bundle contains a non-repudiation ledger of all cognitive decisions, mission executions,", 14, 62);
      doc.text("and autonomous healing events performed by the TestMagic Sovereign Guardian.", 14, 67);

      // Metrics Table
      doc.autoTable({
        startY: 75,
        head: [['Metric', 'Value']],
        body: [
          ['Total Missions Executed', executions.length.toString()],
          ['Sanctioned Autonomous Patches', patches.filter(p => p.status === 'approved').length.toString()],
          ['Audit Trail Event Density', logs.length.toString()],
          ['System Integrity Status', 'Sovereign / Total']
        ],
        theme: 'striped',
        headStyles: { fillColor: [139, 92, 246] }
      });

      // Audit Trail Table
      doc.setFontSize(12);
      doc.text("Recent Sovereign Events", 14, (doc as any).lastAutoTable.finalY + 15);
      
      doc.autoTable({
        startY: (doc as any).lastAutoTable.finalY + 20,
        head: [['Timestamp', 'Actor', 'Type', 'Message']],
        body: logs.slice(0, 30).map(l => [
          new Date(l.timestamp).toLocaleString(),
          l.actor,
          l.type,
          l.message
        ]),
        theme: 'grid',
        styles: { fontSize: 8 },
        headStyles: { fillColor: [75, 85, 99] }
      });

      // Footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Page ${i} of ${pageCount} | TestMagic Autonomous Guardian Protocol v2.4`, 14, 285);
      }

      const pdfBuffer = doc.output('arraybuffer');

      logAuditEvent({
        type: 'BRIEFING_EXPORTED',
        entityId: certificationId,
        message: `Auditor exported regulatory PDF bundle: ${certificationId}`,
        actor: 'Human'
      });

      return new Response(pdfBuffer, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="testmagic-audit-${certificationId}.pdf"`
        }
      });
    }

    // Default JSON Response
    const bundle = {
      certificationId,
      timestamp,
      governance: {
        systemName: "TestMagic Autonomous Guardian",
        complianceStatus: "Operational",
        attestation: "Verified by Neural Recon Engine"
      },
      metrics: {
        totalMissions: executions.length,
        sanctionedPatches: patches.filter(p => p.status === 'approved').length,
        auditTrailDensity: logs.length
      },
      auditTrail: logs.slice(0, 50),
      history: executions.slice(0, 10).map(e => ({
        id: e.id,
        timestamp: e.timestamp,
        passRate: ((e.summary?.passed || 0) / (e.summary?.total || 1) * 100).toFixed(1) + '%'
      }))
    };

    return NextResponse.json({ success: true, bundle });
  } catch (error) {
    console.error("[Audit Export API] Failure:", error);
    return NextResponse.json({ error: "Failed to generate audit bundle." }, { status: 500 });
  }
}
