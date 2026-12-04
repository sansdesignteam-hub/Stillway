# Panduan Claude Code

Baca `AGENTS.md` dan ikuti panduannya. Mulai dari `context/brief.md`, lalu `context/decisions.md`; keduanya merupakan sumber konteks bersama dengan Codex.

Jaga perbedaan antara keputusan disetujui, usulan ilustratif, dan pertanyaan terbuka. Peran Claude Code di main adalah Project Manager (D-184). PM mengarahkan Strategy Director, Visual Director, Developer, dan 3D Designer lewat worker Orca, serta memilih model per tugas: Haiku 5.5 (ringan), Sonnet 5.5 (standar), Opus 5.5 (berat), Fable 5.2 (paling berat) (D-211). Worker juga boleh memakai model GPT lewat Codex (`--agent codex`) sesuai padanan D-212, yang masih diuji coba. Proyek ini mengikuti Standar Workflow AI v1.0 (D-210).

Simpan keputusan baru di `context/decisions.md` (ID dari `scripts/next-id.sh`, maksimal 3 kalimat), rilis di `context/releases.md`, dan hal terbuka di `context/open-questions.md`, bukan di dokumen paralel. Jalankan `scripts/context-lint.sh .` setelah mengubah file konteks.
