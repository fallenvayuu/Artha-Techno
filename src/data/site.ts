export type ServiceId =
  | "laptop"
  | "desktop"
  | "printer"
  | "cctv"
  | "ac-repair"
  | "ac";

export interface ServiceItem {
  id: ServiceId;
  title: string;
  description: string;
}

export interface StepItem {
  label: string;
  title: string;
  description: string;
}

export interface NavLinkItem {
  href: string;
  label: string;
}

export const WHATSAPP_URL =
  "https://wa.me/6285743301537?text=Halo%20CV%20Artha%20Techno%2C%20saya%20ingin%20konsultasi";

export const PHONE_DISPLAY = "+62 857-4330-1537";
export const PHONE_HREF = "https://wa.me/6285743301537";

export const MAPS_URL = "https://maps.app.goo.gl/rynaMfK8xAdrAb19A";

export const ADDRESS =
  "Jl. Dr. Wahidin Sudirohusodo Gang Manohara, Purutrejo, Kec. Purworejo, Kota Pasuruan, Jawa Timur 67117";

export const OPERATING_SCHEDULE = {
  openDays: "Senin – Sabtu: 08.00 – 16.00",
  closedDay: "Minggu: Libur",
};

export const NAV_LINKS: NavLinkItem[] = [
  { href: "#workshop", label: "Workshop" },
  { href: "#layanan", label: "Layanan" },
  { href: "#cara-order", label: "Cara Order" },
  { href: "#kontak", label: "Kontak" },
];

export const SERVICES: ServiceItem[] = [
  {
    id: "laptop",
    title: "Service Laptop",
    description:
      "Perbaikan laptop yang lambat, mati total, layar bermasalah, atau perlu instal ulang dan pembersihan.",
  },
  {
    id: "desktop",
    title: "Service Komputer",
    description:
      "Perawatan dan perbaikan PC rakitan maupun merek, dari masalah sistem hingga penggantian komponen.",
  },
  {
    id: "printer",
    title: "Service Printer",
    description:
      "Atasi printer yang tidak mencetak, hasil bergaris, kertas macet, atau error pada pengaturan.",
  },
  {
    id: "cctv",
    title: "Pemasangan CCTV",
    description:
      "Pemasangan kamera pengawas untuk rumah, toko, dan kantor, termasuk penataan kabel dan pengaturan perekam.",
  },
  {
    id: "ac-repair",
    title: "Perbaikan AC",
    description:
      "Perbaikan AC tidak dingin, bocor air, kendala kelistrikan dan terminal kabel, serta pengecekan dan isi ulang freon.",
  },
  {
    id: "ac",
    title: "Pemasangan AC",
    description:
      "Pemasangan unit AC baru dengan penempatan yang tepat agar ruangan sejuk dan instalasi tetap rapi.",
  },
];

export const STEPS: StepItem[] = [
  {
    label: "Langkah 1",
    title: "Hubungi kami",
    description:
      "Kirim pesan WhatsApp dan jelaskan perangkat atau instalasi yang Anda butuhkan.",
  },
  {
    label: "Langkah 2",
    title: "Konsultasi dan jadwal",
    description:
      "Kami bahas kebutuhan Anda, lalu menentukan waktu pengerjaan yang cocok.",
  },
  {
    label: "Langkah 3",
    title: "Pengerjaan",
    description:
      "Perangkat diperbaiki atau instalasi dipasang, lalu diserahkan dalam kondisi siap pakai.",
  },
];
