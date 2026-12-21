"use client";

import React from "react";
import { Award, Download } from "lucide-react";
import { jsPDF } from "jspdf";
import { DEMO_CERTIFICATES } from "@/lib/demo-data";

export default function CertificatesPage() {
  const downloadPdf = (cert: (typeof DEMO_CERTIFICATES)[0]) => {
    const doc = new jsPDF({ orientation: "landscape" });
    doc.setFillColor(23, 23, 23);
    doc.rect(0, 0, 297, 210, "F");
    doc.setDrawColor(255, 201, 40);
    doc.setLineWidth(2);
    doc.rect(12, 12, 273, 186);

    doc.setTextColor(255, 201, 40);
    doc.setFontSize(28);
    doc.text("GAMEVERSE OFFICIAL CERTIFICATE", 148.5, 50, { align: "center" });

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.text("This certifies that", 148.5, 78, { align: "center" });

    doc.setFontSize(24);
    doc.text(cert.player_name, 148.5, 98, { align: "center" });

    doc.setFontSize(14);
    doc.setTextColor(168, 168, 168);
    doc.text(`achieved ${cert.achievement_title} in ${cert.tournament_name}`, 148.5, 118, {
      align: "center",
    });

    doc.setFontSize(11);
    doc.text(`Certificate ID: ${cert.certificate_code}`, 148.5, 155, { align: "center" });
    doc.text(`Issued: ${new Date(cert.issued_at).toLocaleDateString()}`, 148.5, 165, {
      align: "center",
    });

    doc.save(`${cert.certificate_code}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">My Certificates</h1>
        <p className="text-sm text-[#A8A8A8]">
          Official tournament achievement certificates issued by GameVerse.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {DEMO_CERTIFICATES.map((cert) => (
          <div
            key={cert.id}
            className="bg-[#222222] border border-[#FFC928]/40 rounded-3xl p-6 space-y-4 shadow-card"
          >
            <div className="flex items-start justify-between">
              <div className="w-11 h-11 rounded-2xl bg-[#FFC928]/15 text-[#FFC928] flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-mono text-[#A8A8A8]">{cert.certificate_code}</span>
            </div>

            <div>
              <h3 className="text-lg font-bold text-white">{cert.achievement_title}</h3>
              <p className="text-sm text-[#FFC928] font-semibold">{cert.tournament_name}</p>
              <p className="text-xs text-[#A8A8A8] mt-1">
                Issued {new Date(cert.issued_at).toLocaleDateString()}
              </p>
            </div>

            <button
              onClick={() => downloadPdf(cert)}
              className="w-full bg-[#FFC928] hover:bg-[#F4B91B] text-[#191919] font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download PDF
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
