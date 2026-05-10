"use client";

import React, { useState } from "react";

export default function ShareControls({ url, title, summary }: { url: string; title: string; summary: string }) {
  const [copied, setCopied] = useState(false);

  function copyLink() {
    if (!navigator?.clipboard) {
      alert(url);
      return;
    }
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function tweet() {
    const text = encodeURIComponent(`${title} — ${summary}`);
    const share = encodeURIComponent(url);
    const href = `https://twitter.com/intent/tweet?text=${text}&url=${share}`;
    window.open(href, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex gap-2">
      <button onClick={copyLink} className="btn-outline">
        {copied ? "Copied" : "Copy link"}
      </button>
      <button onClick={tweet} className="btn-outline">
        Share on Twitter
      </button>
    </div>
  );
}
