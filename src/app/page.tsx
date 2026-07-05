"use client";

import React, { useState, useEffect } from "react";
import { NoodleLog } from "./types";

// Fungsi helper untuk mendapatkan tanggal lokal berformat YYYY-MM-DD
const getLocalDateString = (date: Date) => {
  const offset = date.getTimezoneOffset();
  const adjustedDate = new Date(date.getTime() - offset * 60 * 1000);
  return adjustedDate.toISOString().split("T")[0];
};

export default function Home() {
  // --- STATE MANAGEMENT ---
  // Menyimpan daftar catatan makan mie dan sakit perut
  const [logs, setLogs] = useState<NoodleLog[]>([]);
  // Menyimpan tanggal yang sedang dipilih di kalender (default hari ini)
  const [selectedDate, setSelectedDate] = useState<string>("");
  // Menyimpan bulan dan tahun aktif untuk navigasi kalender
  const [currentMonth, setCurrentMonth] = useState<number>(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState<number>(new Date().getFullYear());
  // State untuk efek suara lucu (menggunakan AudioContext bawaan browser agar tidak butuh file eksternal)
  const [audioCtx, setAudioCtx] = useState<AudioContext | null>(null);

  // Set selectedDate di useEffect sisi klien untuk menghindari hidrasi tidak cocok
  useEffect(() => {
    setSelectedDate(getLocalDateString(new Date()));
  }, []);

  // --- LOCAL STORAGE PERSISTENCE ---
  // Memuat data dari local storage saat pertama kali web dibuka
  useEffect(() => {
    const savedLogs = localStorage.getItem("noodle_logs");
    if (savedLogs) {
      try {
        setLogs(JSON.parse(savedLogs));
      } catch (e) {
        console.error("Gagal memuat log dari localStorage:", e);
      }
    }
  }, []);

  // Menyimpan data ke local storage setiap kali state 'logs' berubah
  useEffect(() => {
    if (logs.length > 0) {
      localStorage.setItem("noodle_logs", JSON.stringify(logs));
    }
  }, [logs]);

  // --- AUDIO SYNTHESIZER FOR KAWAII EFFECTS ---
  // Membuat efek suara imut ketika user menekan tombol (menggunakan gelombang sine)
  const playCuteSound = (frequency: number = 800, duration: number = 0.1) => {
    try {
      let ctx = audioCtx;
      if (!ctx) {
        ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        setAudioCtx(ctx);
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      // Efek pitch bergeser ke atas agar terdengar gemes
      osc.frequency.exponentialRampToValueAtTime(frequency * 1.5, ctx.currentTime + duration);
      
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.log("Audio not supported or interaction required");
    }
  };

  // --- LOGGING LOGIC ---
  // Handler untuk mencatat tipe mie yang dikonsumsi
  const handleNoodleLog = (type: "pedas" | "tidak_pedas" | null) => {
    playCuteSound(type ? (type === "pedas" ? 600 : 800) : 400, 0.15);
    
    setLogs((prevLogs) => {
      const existingLogIndex = prevLogs.findIndex((log) => log.date === selectedDate);
      
      if (existingLogIndex >= 0) {
        // Jika data tanggal ini sudah ada, update tipenya saja
        const updatedLogs = [...prevLogs];
        updatedLogs[existingLogIndex] = {
          ...updatedLogs[existingLogIndex],
          type
        };
        return updatedLogs;
      } else {
        // Jika data tanggal ini belum ada, buat log baru
        return [...prevLogs, { date: selectedDate, type, hasPain: false }];
      }
    });
  };

  // Handler untuk toggle status sakit perut sebelah kanan
  const handlePainToggle = () => {
    playCuteSound(500, 0.2);
    setLogs((prevLogs) => {
      const existingLogIndex = prevLogs.findIndex((log) => log.date === selectedDate);
      
      if (existingLogIndex >= 0) {
        const updatedLogs = [...prevLogs];
        updatedLogs[existingLogIndex] = {
          ...updatedLogs[existingLogIndex],
          hasPain: !updatedLogs[existingLogIndex].hasPain
        };
        return updatedLogs;
      } else {
        return [...prevLogs, { date: selectedDate, type: null, hasPain: true }];
      }
    });
  };

  // --- STATISTIK & ANALISIS ---
  // Mencari log aktif berdasarkan bulan yang sedang dilihat di kalender
  const currentMonthLogs = logs.filter((log) => {
    const logDate = new Date(log.date);
    return logDate.getMonth() === currentMonth && logDate.getFullYear() === currentYear;
  });

  const totalNoodles = currentMonthLogs.filter((log) => log.type !== null).length;
  const totalSpicy = currentMonthLogs.filter((log) => log.type === "pedas").length;
  const totalNonSpicy = currentMonthLogs.filter((log) => log.type === "tidak_pedas").length;
  const totalPainDays = currentMonthLogs.filter((log) => log.hasPain).length;

  // Analisis korelasi sederhana: Berapa hari makan mie yang diiringi sakit perut?
  const noodleDaysWithPain = currentMonthLogs.filter((log) => log.type !== null && log.hasPain).length;
  const correlationPercentage = totalNoodles > 0 
    ? Math.round((noodleDaysWithPain / totalNoodles) * 100) 
    : 0;

  // --- TINGKATAN ALARM BAHAYA (HEALTH METER) ---
  const getHealthStatus = () => {
    if (totalNoodles <= 3) {
      return {
        level: "safe",
        color: "bg-emerald-100 border-emerald-300 text-emerald-700",
        message: "Yeay! Konsumsi mi kamu masih terkendali. Perutmu tersenyum! 🌸🥰",
        badge: "Aman ✅"
      };
    } else if (totalNoodles <= 6) {
      return {
        level: "warning",
        color: "bg-amber-100 border-amber-300 text-amber-700",
        message: "Hati-hati! Kamu sudah makan mi cukup sering bulan ini. Kurangi yuk biar perut gak ngambek! 🥺🩹",
        badge: "Peringatan ⚠️"
      };
    } else {
      return {
        level: "danger",
        color: "bg-rose-100 border-rose-300 text-rose-700 animate-pulse-gentle",
        message: "BAHAYA! Kamu terlalu sering makan mi. Sakit perut kanan bawah/samping sering dipicu oleh radang pencernaan akibat makanan instan & pedas. Mohon stop & perbanyak sayur serta air putih! 🚨🏥",
        badge: "Bahaya Akut! 🚨"
      };
    }
  };

  const healthStatus = getHealthStatus();

  // --- ALGORITMA KALENDER ---
  // Mendapatkan nama-nama hari
  const daysOfWeek = ["Ming", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const monthsOfYear = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  // Mendapatkan jumlah hari dalam bulan terpilih
  const getDaysInMonth = (month: number, year: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // Mendapatkan hari pertama dalam seminggu untuk bulan terpilih (0 = Minggu, 1 = Senin, dst)
  const getFirstDayOfMonth = (month: number, year: number) => {
    return new Date(year, month, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentMonth, currentYear);
  const firstDay = getFirstDayOfMonth(currentMonth, currentYear);

  // Navigasi bulan
  const prevMonth = () => {
    playCuteSound(900, 0.1);
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const nextMonth = () => {
    playCuteSound(1000, 0.1);
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  // Mencari log mie untuk tanggal tertentu di kalender
  const getLogForDay = (day: number) => {
    const formattedDay = day < 10 ? `0${day}` : day;
    const formattedMonth = (currentMonth + 1) < 10 ? `0${currentMonth + 1}` : currentMonth + 1;
    const dateStr = `${currentYear}-${formattedMonth}-${formattedDay}`;
    return logs.find((log) => log.date === dateStr);
  };

  // Memilih tanggal dari kotak kalender
  const handleSelectDay = (day: number) => {
    const formattedDay = day < 10 ? `0${day}` : day;
    const formattedMonth = (currentMonth + 1) < 10 ? `0${currentMonth + 1}` : currentMonth + 1;
    const dateStr = `${currentYear}-${formattedMonth}-${formattedDay}`;
    setSelectedDate(dateStr);
    playCuteSound(700, 0.08);
  };

  // --- AMBIL DETAIL LOG AKTIF UNTUK HARI YANG DIPILIH ---
  const activeLog = logs.find((log) => log.date === selectedDate);

  return (
    <div className="flex flex-col flex-1 items-center justify-start min-h-screen px-4 py-8 md:px-8">
      {/* Container Utama (Cute Glassmorphism Card) */}
      <div className="w-full max-w-4xl bg-white/70 backdrop-blur-md rounded-3xl border-4 border-pink-200 shadow-2xl p-6 md:p-8 flex flex-col gap-8 transition-all hover:shadow-pink-100/50">
        
        {/* --- HEADER --- */}
        <header className="flex flex-col items-center text-center gap-2">
          <div className="relative">
            {/* Animasi Mie Bergoyang Imut */}
            <div className="text-6xl animate-float select-none">🍜</div>
            <div className="absolute -top-1 -right-2 text-2xl animate-pulse">💖</div>
            <div className="absolute -bottom-1 -left-2 text-2xl">🎀</div>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-pink-500 tracking-tight mt-2 font-mono">
          Tracker Makan Mie Instan 
          </h1>
          <p className="text-sm md:text-base text-pink-700/80 font-medium">
            Catat konsumsi mie instanmu demi kesehatan lambung & usus sebelah kananmu! ✨🩺
          </p>
        </header>

        {/* --- DANGER ALERT / STATUS METRIC BAR --- */}
        <section className={`p-4 rounded-2xl border-2 flex flex-col md:flex-row items-center gap-4 ${healthStatus.color} transition-all duration-500`}>
          <div className="text-4xl select-none">
            {healthStatus.level === "safe" && "🌸"}
            {healthStatus.level === "warning" && "🥺"}
            {healthStatus.level === "danger" && "🚨"}
          </div>
          <div className="flex-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className="font-bold uppercase tracking-wider text-xs px-2.5 py-0.5 rounded-full bg-white/65 shadow-sm">
                Status: {healthStatus.badge}
              </span>
            </div>
            <p className="text-sm font-semibold mt-1.5 leading-relaxed">
              {healthStatus.message}
            </p>
          </div>
        </section>

        {/* --- KOTAK STATISTIK BULANAN --- */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-pink-100/60 border border-pink-200 rounded-2xl p-4 text-center hover:scale-105 transition-transform">
            <p className="text-xs font-bold text-pink-600 uppercase">Makan Mie</p>
            <p className="text-3xl font-extrabold text-pink-500 mt-1">{totalNoodles}x</p>
            <p className="text-[10px] text-pink-600/70 mt-1">Bulan Ini</p>
          </div>
          <div className="bg-orange-100/60 border border-orange-200 rounded-2xl p-4 text-center hover:scale-105 transition-transform">
            <p className="text-xs font-bold text-orange-600 uppercase">Mie Pedas 🌶️</p>
            <p className="text-3xl font-extrabold text-orange-500 mt-1">{totalSpicy}x</p>
            <p className="text-[10px] text-orange-600/70 mt-1">Sakit perut rawan disini</p>
          </div>
          <div className="bg-yellow-100/50 border border-yellow-200 rounded-2xl p-4 text-center hover:scale-105 transition-transform">
            <p className="text-xs font-bold text-yellow-700 uppercase">Tidak Pedas 🍜</p>
            <p className="text-3xl font-extrabold text-yellow-600 mt-1">{totalNonSpicy}x</p>
            <p className="text-[10px] text-yellow-600/70 mt-1">Tetap batasi frekuensinya</p>
          </div>
          <div className="bg-red-100/60 border border-red-200 rounded-2xl p-4 text-center hover:scale-105 transition-transform">
            <p className="text-xs font-bold text-red-600 uppercase">Sakit Perut Kanan</p>
            <p className="text-3xl font-extrabold text-red-500 mt-1">{totalPainDays} Hari</p>
            <p className="text-[10px] text-red-600/70 mt-1">
              Korelasi: <span className="font-bold">{correlationPercentage}%</span>
            </p>
          </div>
        </section>

        {/* --- MAIN SECTION: CALENDAR & LOGGER PANEL --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* --- PANEL KALENDER (8 COLS) --- */}
          <section className="lg:col-span-7 bg-white/90 border-2 border-pink-100 rounded-3xl p-5 shadow-inner">
            {/* Header Kalender */}
            <div className="flex items-center justify-between mb-4">
              <button 
                onClick={prevMonth}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-pink-100 hover:bg-pink-200 text-pink-600 transition-colors cursor-pointer select-none text-xl font-bold"
              >
                ‹
              </button>
              <h2 className="text-lg font-bold text-pink-600">
                {monthsOfYear[currentMonth]} {currentYear}
              </h2>
              <button 
                onClick={nextMonth}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-pink-100 hover:bg-pink-200 text-pink-600 transition-colors cursor-pointer select-none text-xl font-bold"
              >
                ›
              </button>
            </div>

            {/* Nama Hari */}
            <div className="grid grid-cols-7 gap-1 text-center mb-2">
              {daysOfWeek.map((day, i) => (
                <div key={i} className="text-xs font-extrabold text-pink-400 py-1 uppercase">
                  {day}
                </div>
              ))}
            </div>

            {/* Grid Angka Hari */}
            <div className="grid grid-cols-7 gap-1">
              {/* Padding Hari Kosong Sebelum Tanggal 1 */}
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} className="aspect-square bg-pink-50/20 rounded-lg"></div>
              ))}

              {/* Tanggal Aktif */}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const formattedDay = day < 10 ? `0${day}` : day;
                const formattedMonth = (currentMonth + 1) < 10 ? `0${currentMonth + 1}` : currentMonth + 1;
                const currentDayStr = `${currentYear}-${formattedMonth}-${formattedDay}`;
                
                const isSelected = selectedDate === currentDayStr;
                const dayLog = getLogForDay(day);

                return (
                  <button
                    key={`day-${day}`}
                    onClick={() => handleSelectDay(day)}
                    className={`aspect-square rounded-xl p-1 flex flex-col justify-between items-center transition-all cursor-pointer border relative text-sm font-bold
                      ${isSelected 
                        ? "bg-pink-400 border-pink-500 text-white scale-105 shadow-md shadow-pink-200" 
                        : "bg-pink-50/50 hover:bg-pink-100/70 border-pink-100 text-pink-700"
                      }
                    `}
                  >
                    {/* Angka Tanggal */}
                    <span className="self-start text-[11px] leading-none">{day}</span>
                    
                    {/* Indikator Noodle / Pain Icon di Kalender */}
                    <div className="flex gap-0.5 justify-center items-center h-4 w-full">
                      {dayLog?.type === "pedas" && <span className="text-[11px]">🌶️</span>}
                      {dayLog?.type === "tidak_pedas" && <span className="text-[11px]">🍜</span>}
                      {dayLog?.hasPain && <span className="text-[11px] animate-pulse">🩹</span>}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Legend / Keterangan Simbol */}
            <div className="flex gap-4 justify-center items-center mt-4 pt-3 border-t border-pink-50 text-[10px] text-pink-600/70 font-semibold">
              <div className="flex items-center gap-1">🌶️ Mie Pedas</div>
              <div className="flex items-center gap-1">🍜 Mie Tidak Pedas</div>
              <div className="flex items-center gap-1">🩹 Sakit Perut Kanan</div>
            </div>
          </section>

          {/* --- LOGGER CONTROL PANEL (5 COLS) --- */}
          <section className="lg:col-span-5 bg-pink-50/50 border-2 border-pink-100 rounded-3xl p-5 flex flex-col gap-5 justify-between">
            <div>
              <div className="text-center pb-2 border-b border-pink-100">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-pink-400">
                  Tanggal Terpilih
                </span>
                <p className="text-md font-extrabold text-pink-700 mt-0.5">
                  {selectedDate ? new Date(selectedDate).toLocaleDateString("id-ID", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric"
                  }) : "-"}
                </p>
              </div>

              {/* Status Hari Ini */}
              <div className="my-4 p-3 bg-white/80 rounded-2xl border border-pink-100 text-xs text-center flex flex-col gap-1 justify-center min-h-[60px]">
                {activeLog?.type || activeLog?.hasPain ? (
                  <div>
                    <p className="font-bold text-pink-700">Catatan Tanggal Ini:</p>
                    <div className="flex flex-wrap gap-1.5 justify-center mt-1">
                      {activeLog?.type === "pedas" && (
                        <span className="px-2 py-0.5 rounded-full bg-orange-100 text-orange-600 font-bold">
                          🌶️ Mie Pedas
                        </span>
                      )}
                      {activeLog?.type === "tidak_pedas" && (
                        <span className="px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 font-bold">
                          🍜 Mie Tidak Pedas
                        </span>
                      )}
                      {activeLog?.hasPain && (
                        <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-600 font-bold animate-pulse">
                          🩹 Sakit Perut Kanan bawah
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-pink-600/50 italic">Belum ada catatan untuk tanggal ini 🌸</p>
                )}
              </div>

              {/* TOMBOL LOGGING INSTAN (BUTTON-ONLY INPUT) */}
              <div className="flex flex-col gap-3">
                <p className="text-[11px] font-bold text-pink-500/80 uppercase tracking-wide">
                  Pilih Aksi Makan Mie:
                </p>
                
                <button
                  onClick={() => handleNoodleLog("pedas")}
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-orange-400 to-red-400 hover:from-orange-500 hover:to-red-500 text-white font-extrabold rounded-2xl shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span className="text-lg">🌶️</span> Makan Mie Pedas
                </button>

                <button
                  onClick={() => handleNoodleLog("tidak_pedas")}
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-yellow-300 to-amber-400 hover:from-yellow-400 hover:to-amber-500 text-pink-900 font-extrabold rounded-2xl shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span className="text-lg">🍜</span> Makan Mie Tidak Pedas
                </button>

                {activeLog?.type && (
                  <button
                    onClick={() => handleNoodleLog(null)}
                    className="w-full py-2 px-4 bg-white hover:bg-pink-100 border-2 border-pink-200 text-pink-600 font-extrabold rounded-xl transition-all active:scale-95 cursor-pointer text-xs flex items-center justify-center gap-1"
                  >
                    ❌ Hapus Log Mie Hari Ini
                  </button>
                )}
              </div>

              {/* PELACAKAN SAKIT PERUT SEBELAH KANAN */}
              <div className="mt-6 pt-5 border-t border-pink-100 flex flex-col gap-3">
                <p className="text-[11px] font-bold text-pink-500/80 uppercase tracking-wide">
                  Pelacak Kesehatan:
                </p>

                <button
                  onClick={handlePainToggle}
                  className={`w-full py-3 px-4 border-2 rounded-2xl font-extrabold transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2
                    ${activeLog?.hasPain 
                      ? "bg-rose-100 border-rose-300 text-rose-700 animate-pulse-gentle" 
                      : "bg-white hover:bg-pink-50 border-pink-200 text-pink-600"
                    }
                  `}
                >
                  <span className="text-lg">{activeLog?.hasPain ? "😢" : "🩹"}</span>
                  {activeLog?.hasPain ? "Aduh, Perut Kanan Sakit!" : "Apakah Perut Kanan Sakit?"}
                </button>
              </div>
            </div>

            {/* Pesan Edukasi Dokter */}
            <div className="text-[10px] text-pink-700/60 leading-relaxed font-semibold bg-white/50 p-3 rounded-xl border border-pink-100">
              💡 **Info Medis:** Rasa sakit di perut kanan setelah makan mie (terutama mie pedas) bisa mengindikasikan masalah lambung, usus dua belas jari, empedu, atau radang usus buntu. Segera hubungi dokter jika sakit bertambah hebat!
            </div>
          </section>

        </div>

       

      </div>
    </div>
  );
}
