"use client";
import React from "react";

export default function PrintControls() {
  function printPdf() {
    window.print();
  }

  return (
    <div className="flex gap-2">
      <button className="btn-outline" onClick={printPdf}>Download PDF / Print</button>
    </div>
  );
}
