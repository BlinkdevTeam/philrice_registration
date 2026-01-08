"use client";

import React, { useState, useCallback } from "react";
import PrintIDCard from "./PrintIDCard";
import { WalkinForm } from "../types/walkin";

type ParticipantListProps = {
  filteredParticipants: WalkinForm[];
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  handleSearch: () => Promise<void> | void;
  selected: WalkinForm | null;
  setSelected: (p: WalkinForm | null) => void;
  handlePrint: () => void;
  printRef: React.RefObject<HTMLDivElement | null>;
};

export default function ParticipantList({
  filteredParticipants,
  searchTerm,
  setSearchTerm,
  handleSearch,
  selected,
  setSelected,
  handlePrint,
  printRef,
}: ParticipantListProps) {
  const [loading, setLoading] = useState<boolean>(false);

  /* --------------------------------
     Search with loading indicator
  --------------------------------- */
  const handleSearchWithLoading = useCallback(async () => {
    setLoading(true);
    try {
      await handleSearch();
    } finally {
      setLoading(false);
    }
  }, [handleSearch]);

  /* --------------------------------
     Time-in handler (QR safe)
  --------------------------------- */
  const handleTimeIn = useCallback(async (qrdata: string) => {
    try {
      const response = await fetch("/api/time-in", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ qrcode: qrdata }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      const result: { message?: string } = await response.json();
      alert(result.message ?? "Time-in successful.");
    } catch (error) {
      console.error("Time-in failed:", error);
      alert("Time-in failed. Please try again.");
    }
  }, []);

  return (
    <main className="flex flex-1 overflow-hidden">
      {/* ---------------- LEFT: TABLE ---------------- */}
      <section className="w-2/3 p-6 overflow-auto">
        <div className="flex justify-between items-center mb-4 gap-2">
          <h1 className="text-xl text-[#F58A1F]">Participant List</h1>

          <div className="flex gap-6">
            <input
              type="text"
              placeholder="Search name or email"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSearchWithLoading();
                }
              }}
              className="border border-gray-300 rounded-full px-3 py-2 text-sm w-[320px]"
            />

            <button
              type="button"
              onClick={handleSearchWithLoading}
              disabled={loading}
              className={`px-4 py-2 rounded-full text-sm text-white ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-[#006872] hover:bg-[#00565c]"
              }`}
            >
              {loading ? "Searching..." : "Search Now"}
            </button>
          </div>
        </div>

        <div className="overflow-auto bg-white rounded shadow">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
              <tr>
                <th className="p-3 text-left">Full Name</th>
                <th className="p-3 text-left">Email</th>
                <th className="p-3 text-left">Sex</th>
                <th className="p-3 text-center">Action</th>
                <th className="p-3 text-center">Time In</th>
              </tr>
            </thead>

            <tbody>
              {filteredParticipants.length > 0 ? (
                filteredParticipants.map((p) => (
                  <tr
                    key={p.qrdata ?? p.email}
                    className="border-b hover:bg-blue-50 transition"
                  >
                    <td className="p-3">
                      {p.firstName} {p.lastName}
                    </td>
                    <td className="p-3">{p.email}</td>
                    <td className="p-3">{p.sex}</td>

                    {/* VIEW ID */}
                    <td className="p-3 text-center">
                      <button
                        type="button"
                        onClick={() => setSelected(p)}
                        className="text-[#F58A1F] hover:underline"
                      >
                        View ID
                      </button>
                    </td>

                    {/* TIME IN */}
                    <td className="p-3 text-center">
                      <button
                        type="button"
                        disabled={!p.qrdata}
                        onClick={() => {
                          if (!p.qrdata) {
                            alert(
                              "QR data not available for this participant."
                            );
                            return;
                          }
                          handleTimeIn(p.qrdata);
                        }}
                        className={`hover:underline ${
                          p.qrdata
                            ? "text-[#F58A1F]"
                            : "text-gray-400 cursor-not-allowed"
                        }`}
                      >
                        Time In
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="p-6 text-center text-gray-500 italic"
                  >
                    No participants found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------------- RIGHT: PRINT PREVIEW ---------------- */}
      {selected && (
        <section className="w-1/3 bg-white flex flex-col items-center justify-center shadow-inner py-8">
          <div ref={printRef} className="print-area">
            <PrintIDCard participant={selected} />
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="mt-6 bg-[#006872] text-white px-6 py-2 rounded hover:bg-[#00565c]"
          >
            Print ID
          </button>
        </section>
      )}
    </main>
  );
}
